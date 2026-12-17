import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { Columns2, Eye, PanelLeft, PencilLine } from 'lucide-react';
import { createPageTemplate, createSampleBook, createUnitBlueprintPages } from './data/sampleBook';
import type {
  Book,
  BookPage,
  BookStyles,
  EditionMode,
  PageBlueprint,
  PageSize,
  Unit,
  UnitSubSection,
  VocabItem,
} from './types/book';
import {
  DEFAULT_PAGE_POLISH,
  headerTintPercentToHex,
  validateBookJson,
} from './utils/bookValidation';
import {
  cloneBlocksWithFreshIds,
  cloneUnitPagesForTargetUnit,
  ensurePageHasBlocks,
} from './utils/blockMigration';
import { buildFacingSpreads, findSpreadIndexForPage } from './utils/spreads';
import {
  loadBookFromFirestore,
  saveBookToFirestore,
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
} from './services/firebase';
import { MediaStoreProvider, useMediaStore } from './services/mediaStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { TopHeader } from './components/studio/TopHeader';
import { NavigationTree } from './components/studio/NavigationTree';
import { BookStylesDrawer } from './components/studio/BookStylesDrawer';
import { SpreadPreviewPanel } from './components/studio/SpreadPreviewPanel';
import { AddPageModal, type PageStartSource } from './components/studio/AddPageModal';
import { CenterEditorPanel } from './components/editor/CenterEditorPanel';
import { PrintSheet } from './components/print/PrintSheet';
import { buildExportDocument } from './export/buildExportDocument';
import { exportDocumentToDocx } from './export/exporters/docxExport';

const LOCAL_STORAGE_KEY = 'mms-textbook-studio-book-v2';

function loadInitialBook(): Book {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const validated = validateBookJson(parsed);
      if (validated.ok && validated.book) {
        return validated.book;
      }
    }
  } catch {
    // Fall back to pre-populated sample textbook
  }
  return createSampleBook();
}

function extractReferencedAssetIds(book: Book): Set<string> {
  const ids = new Set<string>();
  const json = JSON.stringify(book);
  const matches = json.match(/img-[a-z0-9-]+/gi);
  if (matches) {
    for (const id of matches) ids.add(id);
  }
  return ids;
}

function StudioWorkspace() {
  const { assets: mediaAssets, importMediaMap } = useMediaStore();
  const [book, setBook] = useState<Book>(() => loadInitialBook());
  const [edition, setEdition] = useState<EditionMode>('student');
  const [selectedPageId, setSelectedPageId] = useState<string | null>(() => {
    const initial = loadInitialBook();
    return initial.units[0]?.pages[0]?.id ?? initial.backMatter[1]?.pages[0]?.id ?? null;
  });
  const [selectedUnitMetaId, setSelectedUnitMetaId] = useState<string | null>(null);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  const [activeSpreadIndex, setActiveSpreadIndex] = useState<number>(0);
  const [stylesDrawerOpen, setStylesDrawerOpen] = useState(false);
  const [addModalState, setAddModalState] = useState<{
    open: boolean;
    defaultContainerType?: 'unit' | 'back-matter';
    defaultContainerId?: string;
  }>({ open: false });

  const [overflowMap, setOverflowMap] = useState<Record<string, number>>({});
  const [notice, setNotice] = useState<{ kind: 'info' | 'error'; text: string } | null>(null);

  // Responsive panel visibility: keep Print Preview ALWAYS visible even in narrow AI Studio preview frames
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440,
  );
  const [showTree, setShowTree] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1120 : true,
  );
  const [workspaceMode, setWorkspaceMode] = useState<'split' | 'editor' | 'preview'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 680 ? 'preview' : 'split',
  );

  useEffect(() => {
    const onResize = () => {
      const w = window.innerWidth;
      setViewportWidth(w);
      if (w < 1120) {
        setShowTree(false);
      } else {
        setShowTree(true);
      }
      if (w < 680) {
        setWorkspaceMode((prev) => (prev === 'split' ? 'preview' : prev));
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isCompactViewport = viewportWidth < 1120;
  const showEditor = workspaceMode === 'split' || workspaceMode === 'editor';
  const showPreview = workspaceMode === 'split' || workspaceMode === 'preview';

  // Firebase Auth & Cloud Sync state
  const [user, setUser] = useState<User | null>(null);
  const [syncState, setSyncState] = useState<'local' | 'saving' | 'synced' | 'error'>('local');
  const hasRemoteDocRef = useRef<boolean>(false);
  const saveTimerRef = useRef<number | null>(null);
  const skipNextRemoteSaveRef = useRef<boolean>(false);

  const showNotice = useCallback((kind: 'info' | 'error', text: string) => {
    setNotice({ kind, text });
    window.setTimeout(() => {
      setNotice((curr) => (curr?.text === text ? null : curr));
    }, 3500);
  }, []);

  // 1. Sync Global Design Tokens to :root CSS Custom Properties (zero inline styles)
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--body-font', book.styles.bodyFont);
    root.style.setProperty('--base-font-size', `${book.styles.baseFontSizePt}pt`);
    root.style.setProperty('--line-height', String(book.styles.lineHeight));
    root.style.setProperty('--border-black', '#000000');
    root.style.setProperty('--tint-gray', headerTintPercentToHex(book.styles.headerTintPct));
    root.style.setProperty('--table-cell-padding', `${book.styles.tableCellPaddingPx}px`);
    root.style.setProperty('--cloze-min-width', `${book.styles.clozeMinWidthPx}px`);
    root.style.setProperty('--cloze-stroke-width', `${book.styles.clozeStrokePx}px`);
    root.style.setProperty('--page-inside-margin', `${book.insideMarginMm}mm`);
    root.style.setProperty('--page-outside-margin', `${book.outsideMarginMm}mm`);
    root.style.setProperty('--vocab-gloss-height', `${book.styles.vocabGlossHeightMm}mm`);
    root.style.setProperty(
      '--vocab-gloss-border',
      book.styles.vocabGlossGuide === 'dotted' ? '0.5pt dotted #888888' : 'none',
    );
    root.style.setProperty('--section-heading-size', `${book.styles.sectionHeadingPt}pt`);
    root.style.setProperty('--activity-heading-size', `${book.styles.activityHeadingPt}pt`);
    root.style.setProperty('--activity-subheading-size', `${book.styles.activitySubheadingPt}pt`);
    root.style.setProperty(
      '--activity-subsubheading-size',
      `${book.styles.activitySubsubheadingPt}pt`,
    );
    root.style.setProperty('--instruction-font-size', `${book.styles.instructionFontPt}pt`);
    root.style.setProperty('--writing-row-height', `${book.styles.writingRowHeightMm}mm`);
  }, [book.styles, book.insideMarginMm, book.outsideMarginMm]);

  // 2. Persist immediately to localStorage (Data Safety First)
 useEffect(() => {
  try {
    const referencedIds = extractReferencedAssetIds(book);
    const embeddedMedia: Record<string, string> = {};

    for (const id of referencedIds) {
      if (mediaAssets[id]?.dataUrl) {
        embeddedMedia[id] = mediaAssets[id].dataUrl;
      }
    }

    const payload =
      Object.keys(embeddedMedia).length > 0
        ? { ...book, embeddedMedia }
        : book;

    window.localStorage.setItem(
      LOCAL_STORAGE_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}, [book, mediaAssets]);

  // 3. Firebase Auth listener + initial cloud fetch when signed in
  useEffect(() => {
    const unsubscribe = subscribeAuthState(async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        hasRemoteDocRef.current = false;
        setSyncState('local');
        return;
      }

      try {
        const remoteBook = await loadBookFromFirestore(nextUser.uid, book.id);
        if (remoteBook) {
          hasRemoteDocRef.current = true;
          skipNextRemoteSaveRef.current = true;
          setBook(remoteBook);
          setSyncState('synced');
        } else {
          hasRemoteDocRef.current = false;
          setSyncState('saving');
          await saveBookToFirestore(nextUser.uid, book, false);
          hasRemoteDocRef.current = true;
          setSyncState('synced');
        }
      } catch {
        setSyncState('error');
        showNotice('error', 'Cloud sync unavailable; continuing with local browser backup.');
      }
    });
    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 4. Debounced Firestore persistence (>= 1.5s) when signed in
  useEffect(() => {
    if (!user) return;
    if (skipNextRemoteSaveRef.current) {
      skipNextRemoteSaveRef.current = false;
      return;
    }

    setSyncState('saving');
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(async () => {
      try {
        await saveBookToFirestore(user.uid, book, hasRemoteDocRef.current);
        hasRemoteDocRef.current = true;
        setSyncState('synced');
      } catch {
        setSyncState('error');
      }
    }, 1500);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, [book, user]);

  // Impose facing-page spreads starting at p.11 (Recto opener matching Affinity Unit 1 pp. 11–25)
  const { imposedPages, spreads } = useMemo(() => buildFacingSpreads(book, 11), [book]);

  // Generate dynamic per-page polish CSS rules without ANY inline style="" attributes
  const pagePolishCss = useMemo(() => {
    const rules: string[] = [];
    const pageDimensions =
      book.pageSize === 'A4' ? '@page { size: A4 portrait; margin: 0; }' : '@page { size: 176mm 250mm; margin: 0; }';
    rules.push(pageDimensions);

    const allPages: BookPage[] = [
      ...book.units.flatMap((u) => u.pages),
      ...book.backMatter.flatMap((bm) => bm.pages),
    ];

    for (const p of allPages) {
      const safeId = p.id.replace(/[^a-zA-Z0-9_-]/g, '');
      rules.push(
        `[data-page-id="${safeId}"] { --page-font-delta: ${p.polish.fontSizePt}pt; --page-line-delta: ${p.polish.lineHeight}; --page-section-gap: ${p.polish.sectionGapMm}mm; --page-cloze-pad: ${p.polish.clozePaddingPx}px; }`,
      );
    }
    return rules.join('\n');
  }, [book.units, book.backMatter, book.pageSize]);

  const styleVersionKey = useMemo(
    () =>
      JSON.stringify({
        styles: book.styles,
        size: book.pageSize,
        im: book.insideMarginMm,
        om: book.outsideMarginMm,
        polish: imposedPages.map((p) => (p.page ? `${p.page.id}:${JSON.stringify(p.page.polish)}` : '')),
      }),
    [book.styles, book.pageSize, book.insideMarginMm, book.outsideMarginMm, imposedPages],
  );

  // Locate active page + parent unit audio metadata
  const activeImposed = useMemo(
    () => imposedPages.find((imp) => imp.kind === 'page' && imp.page?.id === selectedPageId) || null,
    [imposedPages, selectedPageId],
  );
  const activePage = activeImposed?.page ?? null;
  const activeUnitForMeta = useMemo(
    () => (selectedUnitMetaId ? book.units.find((u) => u.id === selectedUnitMetaId) ?? null : null),
    [book.units, selectedUnitMetaId],
  );

  const unitAudioMetadata = useMemo(() => {
    if (activeImposed?.location?.containerType === 'unit') {
      return book.units.find((u) => u.id === activeImposed.location?.containerId)?.audioMetadata;
    }
    return book.units[0]?.audioMetadata;
  }, [activeImposed, book.units]);

  const unitVocabById = useMemo(() => {
    const map: Record<string, VocabItem[]> = {};
    for (const u of book.units) {
      map[u.id] = u.vocabBank;
    }
    return map;
  }, [book.units]);

  const handleSelectPage = useCallback(
    (pageId: string) => {
      setSelectedUnitMetaId(null);
      setSelectedPageId(pageId);
      setActiveBlockId(null);
      const idx = findSpreadIndexForPage(spreads, pageId);
      setActiveSpreadIndex(idx);
    },
    [spreads],
  );

  const handleSelectBlock = useCallback(
    (pageId: string, blockId: string) => {
      setSelectedUnitMetaId(null);
      if (selectedPageId !== pageId) {
        setSelectedPageId(pageId);
        const idx = findSpreadIndexForPage(spreads, pageId);
        setActiveSpreadIndex(idx);
      }
      setActiveBlockId(blockId);
    },
    [selectedPageId, spreads],
  );

  const handleOverflowChange = useCallback((pageId: string, mm: number) => {
    setOverflowMap((prev) => {
      if ((prev[pageId] ?? 0) === mm) return prev;
      return { ...prev, [pageId]: mm };
    });
  }, []);

  const handleUpdatePage = useCallback((nextPage: BookPage) => {
    setBook((prev) => ({
      ...prev,
      units: prev.units.map((u) => ({
        ...u,
        pages: u.pages.map((p) => (p.id === nextPage.id ? nextPage : p)),
      })),
      backMatter: prev.backMatter.map((bm) => ({
        ...bm,
        pages: bm.pages.map((p) => (p.id === nextPage.id ? nextPage : p)),
      })),
    }));
  }, []);

  const handleUpdateUnit = useCallback((nextUnit: Unit) => {
    setBook((prev) => ({
      ...prev,
      units: prev.units.map((u) => (u.id === nextUnit.id ? nextUnit : u)),
    }));
  }, []);

  const handleApplyUnitBlueprint = useCallback(
    (unitId: string) => {
      const target = book.units.find((u) => u.id === unitId);
      if (!target) return;

      const unit1 = book.units[0];
      const scaffoldPages =
        unit1 && unit1.id !== target.id && unit1.pages.length > 0
          ? cloneUnitPagesForTargetUnit(
              unit1.pages,
              unit1.unitNumber,
              target.unitNumber,
              target.title,
            )
          : createUnitBlueprintPages(target.unitNumber, target.title).map(ensurePageHasBlocks);

      setBook((prev) => ({
        ...prev,
        units: prev.units.map((u) =>
          u.id === unitId ? { ...u, pages: scaffoldPages } : u,
        ),
      }));
      setSelectedUnitMetaId(null);
      setSelectedPageId(scaffoldPages[0]?.id ?? null);
      setActiveBlockId(null);
      showNotice(
        'info',
        `Copied ${scaffoldPages.length}-page block blueprint into Unit ${target.unitNumber}: ${target.title}.`,
      );
    },
    [book.units, showNotice],
  );

  const handleAddPage = useCallback(
    (params: {
      containerType: 'unit' | 'back-matter';
      containerId: string;
      subSection: UnitSubSection;
      source: PageStartSource;
      title: string;
    }) => {
      let label = 'Back Matter';
      if (params.containerType === 'unit') {
        const u = book.units.find((unit) => unit.id === params.containerId);
        label = u ? `Unit ${u.unitNumber}${params.subSection} · ${u.title}` : 'Unit';
      } else {
        const bm = book.backMatter.find((s) => s.id === params.containerId);
        label = bm ? `Back Matter · ${bm.title}` : 'Back Matter';
      }

      const uniqueId = `page-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const source = params.source;
      let newPage: BookPage;

      if (source.kind === 'blank') {
        newPage = {
          id: uniqueId,
          title: params.title,
          templateType: 'block-page',
          subSection: params.subSection,
          runningHeader: label,
          polish: { ...DEFAULT_PAGE_POLISH },
          blocks: [],
        };
      } else if (source.kind === 'blueprint') {
        const bpId = source.blueprintId;
        const bp = (book.blueprints ?? []).find((b) => b.id === bpId);
        newPage = {
          id: uniqueId,
          title: params.title,
          templateType: 'block-page',
          subSection: params.subSection,
          runningHeader: label,
          polish: { ...DEFAULT_PAGE_POLISH },
          blocks: bp ? cloneBlocksWithFreshIds(bp.blocks) : [],
        };
      } else {
        newPage = ensurePageHasBlocks(
          createPageTemplate(source.templateType, label, params.title, params.subSection),
        );
      }

      setBook((prev) => {
        if (params.containerType === 'unit') {
          return {
            ...prev,
            units: prev.units.map((u) =>
              u.id === params.containerId ? { ...u, pages: [...u.pages, newPage] } : u,
            ),
          };
        }
        return {
          ...prev,
          backMatter: prev.backMatter.map((bm) =>
            bm.id === params.containerId ? { ...bm, pages: [...bm.pages, newPage] } : bm,
          ),
        };
      });

      setSelectedUnitMetaId(null);
      setSelectedPageId(newPage.id);
      setActiveBlockId(null);
      showNotice('info', `Added "${newPage.title}" to book structure.`);
    },
    [book.units, book.backMatter, book.blueprints, showNotice],
  );

  const handleSaveBlueprint = useCallback(
    (name: string, description: string, page: BookPage) => {
      const normalized = ensurePageHasBlocks(page);
      const nextBlueprint: PageBlueprint = {
        id: `bp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: name.trim().slice(0, 80),
        description: description.trim().slice(0, 160),
        subSection: page.subSection,
        blocks: cloneBlocksWithFreshIds(normalized.blocks ?? []),
      };
      setBook((prev) => ({
        ...prev,
        blueprints: [...(prev.blueprints ?? []), nextBlueprint].slice(-30),
      }));
      showNotice('info', `Saved "${nextBlueprint.name}" as a reusable page blueprint.`);
    },
    [showNotice],
  );

  const handleDeleteBlueprint = useCallback(
    (blueprintId: string) => {
      setBook((prev) => ({
        ...prev,
        blueprints: (prev.blueprints ?? []).filter((bp) => bp.id !== blueprintId),
      }));
      showNotice('info', 'Removed saved page blueprint.');
    },
    [showNotice],
  );

  // Keep active spread synced when adding a new page
  useEffect(() => {
    if (selectedPageId) {
      const idx = findSpreadIndexForPage(spreads, selectedPageId);
      setActiveSpreadIndex(idx);
    }
  }, [selectedPageId, spreads]);

  const handleReorderPage = useCallback(
    (
      containerType: 'unit' | 'back-matter',
      containerId: string,
      fromIndex: number,
      toIndex: number,
    ) => {
      setBook((prev) => {
        const reorder = (arr: BookPage[]) => {
          if (fromIndex < 0 || toIndex < 0 || fromIndex >= arr.length || toIndex >= arr.length) {
            return arr;
          }
          const copy = [...arr];
          const [moved] = copy.splice(fromIndex, 1);
          copy.splice(toIndex, 0, moved);
          return copy;
        };

        if (containerType === 'unit') {
          return {
            ...prev,
            units: prev.units.map((u) =>
              u.id === containerId ? { ...u, pages: reorder(u.pages) } : u,
            ),
          };
        }
        return {
          ...prev,
          backMatter: prev.backMatter.map((bm) =>
            bm.id === containerId ? { ...bm, pages: reorder(bm.pages) } : bm,
          ),
        };
      });
    },
    [],
  );

  const handleDeletePage = useCallback(
    (containerType: 'unit' | 'back-matter', containerId: string, pageId: string) => {
      setBook((prev) => {
        if (containerType === 'unit') {
          return {
            ...prev,
            units: prev.units.map((u) =>
              u.id === containerId ? { ...u, pages: u.pages.filter((p) => p.id !== pageId) } : u,
            ),
          };
        }
        return {
          ...prev,
          backMatter: prev.backMatter.map((bm) =>
            bm.id === containerId ? { ...bm, pages: bm.pages.filter((p) => p.id !== pageId) } : bm,
          ),
        };
      });

      if (selectedPageId === pageId) {
        setSelectedPageId(null);
      }
      showNotice('info', 'Page removed from book.');
    },
    [selectedPageId, showNotice],
  );

  const handleExportJson = useCallback(() => {
    const referencedIds = extractReferencedAssetIds(book);
    const embeddedMedia: Record<string, string> = {};
    for (const id of referencedIds) {
      if (mediaAssets[id]?.dataUrl) {
        embeddedMedia[id] = mediaAssets[id].dataUrl;
      }
    }
    const payload =
      Object.keys(embeddedMedia).length > 0 ? { ...book, embeddedMedia } : book;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const stamp = new Date().toISOString().slice(0, 10);
    link.download = `mind-machine-society-backup-${stamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    const mediaCount = Object.keys(embeddedMedia).length;
    showNotice(
      'info',
      mediaCount > 0
        ? `Exported complete JSON backup with ${mediaCount} stored image${mediaCount === 1 ? '' : 's'}.`
        : 'Exported complete JSON textbook backup.',
    );
  }, [book, mediaAssets, showNotice]);

  const handleExportDocx = useCallback(async () => {
    try {
      const exportDoc = buildExportDocument(book);
      const docxBuffer = await exportDocumentToDocx(exportDoc, {
        clozeMode: edition,
      });
      const blob = new Blob([docxBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const stamp = new Date().toISOString().slice(0, 10);
      link.download = `mind-machine-society-${stamp}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showNotice('info', 'DOCX file exported successfully.');
    } catch (error) {
      const errorMsg =
        error instanceof Error ? error.message : 'Failed to export DOCX file. Please try again.';
      showNotice('error', errorMsg);
    }
  }, [book, edition, showNotice]);

  const handleImportJsonFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          const validated = validateBookJson(parsed);
          if (!validated.ok || !validated.book) {
            showNotice('error', validated.error || 'Invalid textbook JSON file.');
            return;
          }
          if (parsed && typeof parsed === 'object' && parsed.embeddedMedia && typeof parsed.embeddedMedia === 'object') {
            const rawMedia = parsed.embeddedMedia as Record<string, unknown>;
            const normalizedMedia: Record<string, { dataUrl: string; name?: string }> = {};
            for (const [id, entry] of Object.entries(rawMedia)) {
              if (typeof entry === 'string') {
                normalizedMedia[id] = { dataUrl: entry };
              } else if (
                entry &&
                typeof entry === 'object' &&
                typeof (entry as { dataUrl?: unknown }).dataUrl === 'string'
              ) {
                normalizedMedia[id] = {
                  dataUrl: (entry as { dataUrl: string }).dataUrl,
                  name: (entry as { name?: string }).name,
                };
              }
            }
            if (Object.keys(normalizedMedia).length > 0) {
              await importMediaMap(normalizedMedia);
            }
          }
          setBook(validated.book);
          const firstPage =
            validated.book.units.flatMap((u) => u.pages)[0] ??
            validated.book.backMatter.flatMap((bm) => bm.pages)[0] ??
            null;
          setSelectedUnitMetaId(null);
          setSelectedPageId(firstPage?.id ?? null);
          showNotice('info', `Imported "${validated.book.title}" successfully.`);
        } catch {
          showNotice('error', 'Could not parse JSON file. Please select a valid backup.');
        }
      };
      reader.readAsText(file);
    },
    [importMediaMap, showNotice],
  );

  const handleSignIn = useCallback(async () => {
    try {
      await signInWithGoogle();
      showNotice('info', 'Signed in with Google. Cloud sync enabled.');
    } catch {
      showNotice('error', 'Google sign-in was cancelled or blocked by popup settings.');
    }
  }, [showNotice]);

  const handleSignOut = useCallback(async () => {
    await signOutUser();
    showNotice('info', 'Signed out. Continuing with local browser storage.');
  }, [showNotice]);

  const handleStylesChange = useCallback((styles: BookStyles) => {
    setBook((prev) => ({ ...prev, styles }));
  }, []);

  const handleLayoutChange = useCallback(
    (patch: { pageSize?: PageSize; insideMarginMm?: number; outsideMarginMm?: number }) => {
      setBook((prev) => ({ ...prev, ...patch }));
    },
    [],
  );

  return (
    <>
      {/* Scoped per-page polish CSS variables (keeps ZERO inline styles on page templates) */}
      <style id="tb-page-polish-rules">{pagePolishCss}</style>

      {/* Main 3-Panel Authoring Studio (hidden in @media print) */}
      <div className="studio-app-shell h-screen w-screen flex flex-col overflow-hidden bg-[#F3F4F6]">
        <TopHeader
          bookTitle={book.title}
          edition={edition}
          onEditionChange={setEdition}
          onOpenStyles={() => setStylesDrawerOpen(true)}
          onExportJson={handleExportJson}
          onExportDocx={handleExportDocx}
          onImportJsonFile={handleImportJsonFile}
          onPrintPdf={() => window.print()}
          user={user}
          syncState={syncState}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />

        {notice && (
          <div
            role="status"
            className={`px-4 py-1.5 text-xs font-medium border-b flex items-center justify-between ${
              notice.kind === 'error'
                ? 'bg-red-50 text-red-800 border-red-200'
                : 'bg-blue-50 text-blue-900 border-blue-200'
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-[11px] font-semibold underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Workspace Panel Bar: ensures Book Structure, Editor, and Print Preview are always one click away at any width */}
        <div className="h-9 shrink-0 bg-slate-50 border-b border-slate-200 px-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setShowTree((prev) => !prev)}
              aria-pressed={showTree}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showTree
                  ? 'bg-white text-slate-900 border-slate-300 shadow-2xs'
                  : 'bg-transparent text-slate-600 border-transparent hover:bg-slate-200/70'
              }`}
            >
              <PanelLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Book Structure</span>
            </button>

            {activePage && (
              <span className="hidden sm:inline text-xs text-slate-500 truncate">
                <span aria-hidden="true">/ </span>
                <strong className="font-medium text-slate-800">{activePage.title}</strong>
                {activeImposed && (
                  <span className="font-mono-tabular text-slate-400">
                    {' '}
                    · p.{activeImposed.pageNumber}
                  </span>
                )}
              </span>
            )}
          </div>

          <div
            className="inline-flex items-center p-0.5 bg-slate-200/70 rounded-md border border-slate-200 shrink-0"
            role="group"
            aria-label="Workspace Layout"
          >
            <button
              type="button"
              onClick={() => setWorkspaceMode('editor')}
              aria-pressed={workspaceMode === 'editor'}
              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                workspaceMode === 'editor'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PencilLine className="w-3 h-3 shrink-0" aria-hidden="true" />
              Editor
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceMode('split')}
              aria-pressed={workspaceMode === 'split'}
              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                workspaceMode === 'split'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Columns2 className="w-3 h-3 shrink-0" aria-hidden="true" />
              Split
            </button>
            <button
              type="button"
              onClick={() => setWorkspaceMode('preview')}
              aria-pressed={workspaceMode === 'preview'}
              className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded transition-colors whitespace-nowrap cursor-pointer ${
                workspaceMode === 'preview'
                  ? 'bg-slate-900 text-white shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Eye className="w-3 h-3 shrink-0" aria-hidden="true" />
              Page Preview
            </button>
          </div>
        </div>

        <div className="relative flex-1 min-h-0 flex flex-row overflow-hidden">
          {showTree && !isCompactViewport && (
            <NavigationTree
              book={book}
              selectedPageId={selectedPageId}
              selectedUnitMetaId={selectedUnitMetaId}
              imposedPages={imposedPages}
              overflowMap={overflowMap}
              onSelectPage={handleSelectPage}
              onSelectUnitMeta={(unitId) => setSelectedUnitMetaId(unitId)}
              onOpenAddPage={(defaultContainerType, defaultContainerId) =>
                setAddModalState({ open: true, defaultContainerType, defaultContainerId })
              }
              onReorderPage={handleReorderPage}
              onDeletePage={handleDeletePage}
              onApplyUnitBlueprint={handleApplyUnitBlueprint}
            />
          )}

          {/* Slide-over Book Structure Drawer on narrow/tablet viewports so it never crushes Print Preview */}
          {showTree && isCompactViewport && (
            <div className="absolute inset-0 z-30 flex">
              <div className="relative z-10 h-full shadow-2xl">
                <NavigationTree
                  book={book}
                  selectedPageId={selectedPageId}
                  selectedUnitMetaId={selectedUnitMetaId}
                  imposedPages={imposedPages}
                  overflowMap={overflowMap}
                  onSelectPage={(pageId) => {
                    handleSelectPage(pageId);
                    setShowTree(false);
                  }}
                  onSelectUnitMeta={(unitId) => {
                    setSelectedUnitMetaId(unitId);
                    setShowTree(false);
                  }}
                  onOpenAddPage={(defaultContainerType, defaultContainerId) => {
                    setShowTree(false);
                    setAddModalState({ open: true, defaultContainerType, defaultContainerId });
                  }}
                  onReorderPage={handleReorderPage}
                  onDeletePage={handleDeletePage}
                  onApplyUnitBlueprint={(unitId) => {
                    handleApplyUnitBlueprint(unitId);
                    setShowTree(false);
                  }}
                />
              </div>
              <button
                type="button"
                aria-label="Close Book Structure Drawer"
                onClick={() => setShowTree(false)}
                className="flex-1 bg-slate-900/25 cursor-pointer"
              />
            </div>
          )}

          {showEditor && (
            <CenterEditorPanel
              activePage={activePage}
              activePageNumber={activeImposed?.pageNumber ?? null}
              activeBlockId={activeBlockId}
              activeUnitForMeta={activeUnitForMeta}
              unitAudioMetadata={unitAudioMetadata}
              overflowMm={activePage ? overflowMap[activePage.id] ?? 0 : 0}
              fullWidth={!showPreview}
              onSelectBlock={setActiveBlockId}
              onUpdatePage={handleUpdatePage}
              onUpdateUnit={handleUpdateUnit}
              onSaveBlueprint={handleSaveBlueprint}
            />
          )}

          {showPreview && (
            <SpreadPreviewPanel
              spreads={spreads}
              activeSpreadIndex={activeSpreadIndex}
              selectedPageId={selectedPageId}
              activeBlockId={activeBlockId}
              pageSize={book.pageSize}
              edition={edition}
              styleVersionKey={styleVersionKey}
              vocabGlossHeightMm={book.styles.vocabGlossHeightMm}
              unitVocabById={unitVocabById}
              onChangeSpreadIndex={setActiveSpreadIndex}
              onChangePageSize={(pageSize) => setBook((prev) => ({ ...prev, pageSize }))}
              onSelectPage={handleSelectPage}
              onSelectBlock={handleSelectBlock}
              onOverflowChange={handleOverflowChange}
            />
          )}
        </div>

        <BookStylesDrawer
          isOpen={stylesDrawerOpen}
          onClose={() => setStylesDrawerOpen(false)}
          styles={book.styles}
          pageSize={book.pageSize}
          insideMarginMm={book.insideMarginMm}
          outsideMarginMm={book.outsideMarginMm}
          onStylesChange={handleStylesChange}
          onLayoutChange={handleLayoutChange}
        />

        <AddPageModal
          key={`${addModalState.open}-${addModalState.defaultContainerType}-${addModalState.defaultContainerId}`}
          isOpen={addModalState.open}
          book={book}
          defaultContainerType={addModalState.defaultContainerType}
          defaultContainerId={addModalState.defaultContainerId}
          onClose={() => setAddModalState({ open: false })}
          onDeleteBlueprint={handleDeleteBlueprint}
          onConfirm={handleAddPage}
        />
      </div>

      {/* Clean Print-to-PDF Export Container (visible strictly in @media print) */}
      <div className="tb-print-export-root" aria-hidden="true">
        {imposedPages.map((imp) => (
          <PrintSheet
            key={`print-${imp.pageNumber}-${imp.page?.id ?? 'blank'}`}
            imposed={imp}
            pageSize={book.pageSize}
            edition={edition}
            isActive={false}
            measureOverflow={false}
            vocabGlossHeightMm={book.styles.vocabGlossHeightMm}
            unitVocabBank={
              imp.location?.containerType === 'unit'
                ? unitVocabById[imp.location.containerId]
                : undefined
            }
          />
        ))}
      </div>
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MediaStoreProvider>
        <StudioWorkspace />
      </MediaStoreProvider>
    </ErrorBoundary>
  );
}
