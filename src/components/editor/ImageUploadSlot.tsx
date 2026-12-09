import React, { useRef, useState } from 'react';
import { Image as ImageIcon, RotateCcw, Upload } from 'lucide-react';
import { useMediaStore } from '../../services/mediaStore';

interface ImageUploadSlotProps {
  label: string;
  assetId?: string;
  onChangeAssetId: (nextId: string | undefined) => void;
  compact?: boolean;
}

export const ImageUploadSlot: React.FC<ImageUploadSlotProps> = ({
  label,
  assetId,
  onChangeAssetId,
  compact = false,
}) => {
  const { uploadImage, getAssetUrl, assets } = useMediaStore();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const previewUrl = getAssetUrl(assetId);
  const assetMeta = assetId ? assets[assetId] : undefined;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const stored = await uploadImage(file);
      onChangeAssetId(stored.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not store image.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`border border-slate-200 rounded-md bg-white ${
        compact ? 'p-2 space-y-1.5' : 'p-2.5 space-y-2'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-slate-700 truncate">{label}</span>
        {previewUrl && (
          <button
            type="button"
            onClick={() => onChangeAssetId(undefined)}
            title="Restore default template artwork"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 hover:text-red-600 cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <div
          className={`${
            compact ? 'w-11 h-11' : 'w-14 h-12'
          } shrink-0 rounded border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden`}
        >
          {previewUrl ? (
            <img
              src={previewUrl}
              alt={label}
              className="w-full h-full object-contain grayscale"
            />
          ) : (
            <ImageIcon className="w-4 h-4 text-slate-300" aria-hidden="true" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded cursor-pointer disabled:opacity-50"
            >
              <Upload className="w-3 h-3" aria-hidden="true" />
              {busy ? 'Saving…' : previewUrl ? 'Replace Image' : 'Upload Image'}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif"
              onChange={handleFileChange}
              aria-label={`Upload image for ${label}`}
              className="hidden"
            />
          </div>
          <p className="text-[10px] text-slate-400 truncate">
            {assetMeta ? `Stored: ${assetMeta.name}` : 'Using default B&W vector artwork'}
          </p>
        </div>
      </div>

      {error && <p className="text-[11px] text-red-600">{error}</p>}
    </div>
  );
};
