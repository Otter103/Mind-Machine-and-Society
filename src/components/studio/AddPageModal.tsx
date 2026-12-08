import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { Book, PageTemplateType, UnitSubSection } from '../../types/book';

interface AddPageModalProps {
  isOpen: boolean;
  book: Book;
  defaultContainerType?: 'unit' | 'back-matter';
  defaultContainerId?: string;
  onClose: () => void;
  onConfirm: (params: {
    containerType: 'unit' | 'back-matter';
    containerId: string;
    subSection: UnitSubSection;
    templateType: PageTemplateType;
    title: string;
  }) => void;
}

const TEMPLATE_OPTIONS: { value: PageTemplateType; label: string; desc: string }[] = [
  {
    value: 'reading',
    label: 'Reading Passage & Opinion Table',
    desc: 'Pre-reading dual opinion brackets, academic passage, summary task',
  },
  {
    value: 'describe-it',
    label: 'Describe It (3-Mode Technical Activity)',
    desc: 'Physical Object / Technical Process / Lab Experiment with fixed graphic boxes',
  },
  {
    value: 'listening-script',
    label: 'Listening Script (Cloze + Audio TTS)',
    desc: 'Multi-speaker dialogue with @@cloze@@ blanks and phonetic TTS overrides',
  },
  {
    value: 'vocab-activity',
    label: 'Vocabulary Practice',
    desc: 'Structured academic engineering terminology drill',
  },
  {
    value: 'speaking-task',
    label: 'Speaking / Talking Point',
    desc: 'Pair-work technical discussion prompts',
  },
  {
    value: 'review-quiz',
    label: 'Unit Review Quiz',
    desc: 'Printable assessment and comprehension check',
  },
];

export const AddPageModal: React.FC<AddPageModalProps> = ({
  isOpen,
  book,
  defaultContainerType = 'unit',
  defaultContainerId,
  onClose,
  onConfirm,
}) => {
  const [containerType, setContainerType] = useState<'unit' | 'back-matter'>(defaultContainerType);
  const [containerId, setContainerId] = useState<string>(
    defaultContainerId ||
      (defaultContainerType === 'unit' ? book.units[0]?.id || '' : book.backMatter[0]?.id || ''),
  );
  const [subSection, setSubSection] = useState<UnitSubSection>('A');
  const [templateType, setTemplateType] = useState<PageTemplateType>('reading');
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleContainerTypeSwitch = (nextType: 'unit' | 'back-matter') => {
    setContainerType(nextType);
    if (nextType === 'unit') {
      setContainerId(book.units[0]?.id || '');
    } else {
      setContainerId(book.backMatter[0]?.id || '');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('Please enter a page title.');
      return;
    }
    if (!containerId) {
      setError('Please choose a destination unit or back-matter section.');
      return;
    }
    setError('');
    onConfirm({
      containerType,
      containerId,
      subSection,
      templateType,
      title: trimmed,
    });
    setTitle('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Add Textbook Page"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-lg border border-slate-200 shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Add New Textbook Page</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Add Page modal"
            className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="new-page-title" className="block text-xs font-semibold text-slate-700">
              Page Title
            </label>
            <input
              id="new-page-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g., Reading 2: Autonomous Robotics"
              className="w-full text-xs border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {error && <p className="text-xs text-red-600">{error}</p>}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleContainerTypeSwitch('unit')}
              className={`py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                containerType === 'unit'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Main Unit (1–6)
            </button>
            <button
              type="button"
              onClick={() => handleContainerTypeSwitch('back-matter')}
              className={`py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                containerType === 'back-matter'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Back Matter
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className={containerType === 'unit' ? 'col-span-2' : 'col-span-3'}>
              <label htmlFor="new-page-dest" className="block text-xs font-semibold text-slate-700 mb-1">
                Destination
              </label>
              <select
                id="new-page-dest"
                value={containerId}
                onChange={(e) => setContainerId(e.target.value)}
                className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-2 bg-white"
              >
                {containerType === 'unit'
                  ? book.units.map((u) => (
                      <option key={u.id} value={u.id}>
                        Unit {u.unitNumber}: {u.title}
                      </option>
                    ))
                  : book.backMatter.map((bm) => (
                      <option key={bm.id} value={bm.id}>
                        {bm.title}
                      </option>
                    ))}
              </select>
            </div>

            {containerType === 'unit' && (
              <div>
                <label htmlFor="new-page-sub" className="block text-xs font-semibold text-slate-700 mb-1">
                  Split
                </label>
                <select
                  id="new-page-sub"
                  value={subSection}
                  onChange={(e) => setSubSection(e.target.value as UnitSubSection)}
                  className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-2 bg-white"
                >
                  <option value="A">Unit A</option>
                  <option value="B">Unit B</option>
                </select>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="new-page-template" className="block text-xs font-semibold text-slate-700">
              Page Template
            </label>
            <select
              id="new-page-template"
              value={templateType}
              onChange={(e) => setTemplateType(e.target.value as PageTemplateType)}
              className="w-full text-xs border border-slate-300 rounded-md px-2.5 py-2 bg-white"
            >
              {TEMPLATE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500">
              {TEMPLATE_OPTIONS.find((t) => t.value === templateType)?.desc}
            </p>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded-md hover:bg-blue-800 cursor-pointer"
          >
            Create Page
          </button>
        </div>
      </form>
    </div>
  );
};
