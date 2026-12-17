import React, { useRef } from 'react';
import {
  Cloud,
  CloudOff,
  Download,
  LogOut,
  Printer,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import type { EditionMode } from '../../types/book';

interface TopHeaderProps {
  bookTitle: string;
  edition: EditionMode;
  onEditionChange: (edition: EditionMode) => void;
  onOpenStyles: () => void;
  onExportJson: () => void;
  onExportDocx: () => void | Promise<void>;
  onImportJsonFile: (file: File) => void;
  onPrintPdf: () => void;
  user: User | null;
  syncState: 'local' | 'saving' | 'synced' | 'error';
  onSignIn: () => void;
  onSignOut: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  bookTitle,
  edition,
  onEditionChange,
  onOpenStyles,
  onExportJson,
  onExportDocx,
  onImportJsonFile,
  onPrintPdf,
  user,
  syncState,
  onSignIn,
  onSignOut,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportJsonFile(file);
      e.target.value = '';
    }
  };

  return (
    <header className="min-h-12 shrink-0 bg-white border-b border-slate-200 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2">
      {/* Left: Single-line Book Title */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm font-bold tracking-tight text-slate-900 truncate whitespace-nowrap max-w-[200px] xl:max-w-none">
          {bookTitle}
        </span>
      </div>

      {/* Center: Global Edition Toggle */}
      <div
        className="flex items-center p-0.5 bg-slate-100 border border-slate-200 rounded-lg shrink-0"
        role="group"
        aria-label="Edition Mode"
      >
        <button
          type="button"
          onClick={() => onEditionChange('student')}
          aria-pressed={edition === 'student'}
          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            edition === 'student'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Student Edition
        </button>
        <button
          type="button"
          onClick={() => onEditionChange('teacher')}
          aria-pressed={edition === 'teacher'}
          className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            edition === 'teacher'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Teacher Edition
        </button>
      </div>

      {/* Right: Studio Actions */}
      <div className="flex items-center gap-1.5 flex-wrap shrink-0">
        <button
          type="button"
          onClick={onOpenStyles}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Template Styles
        </button>

        <button
          type="button"
          onClick={onExportJson}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            Export JSON<span className="hidden xl:inline"> Backup</span>
          </span>
        </button>

        <button
          type="button"
          onClick={onExportDocx}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            Export<span className="hidden xl:inline"> DOCX</span>
          </span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          Import JSON
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          onChange={handleFileChange}
          className="hidden"
          aria-label="Import JSON textbook file"
        />

        {user ? (
          <button
            type="button"
            onClick={onSignOut}
            title={`Signed in as ${user.email || 'Author'} (${syncState}). Click to sign out.`}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Cloud className="w-3.5 h-3.5 text-blue-700 shrink-0" aria-hidden="true" />
            <span>{syncState === 'saving' ? 'Syncing…' : 'Synced'}</span>
            <LogOut className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onSignIn}
            title="Sign in with Google to sync your textbook to Firestore"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CloudOff className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <span>Cloud Sync</span>
          </button>
        )}

        <button
          type="button"
          onClick={onPrintPdf}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 rounded-md hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            Print<span className="hidden sm:inline"> / Export PDF</span>
          </span>
        </button>
      </div>
    </header>
  );
};
