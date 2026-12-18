import React, { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import BottleSVG from '../../components/BottleSVG.jsx';

export default function ImageUploadField({
  label,
  imageUrl,
  imageMediaId,
  previewUrl,
  fallbackVariant = null,
  brandName = 'CLAVO',
  purpose = 'general',
  api,
  onChange,
  onToast,
}) {
  const fileRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const displaySrc = previewUrl || (imageMediaId ? `/api/media/${imageMediaId}` : imageUrl) || '';

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file, purpose);
      onChange({ imageMediaId: res.id, imageUrl: '', previewUrl: res.url });
      onToast('Image uploaded!');
    } catch (err) {
      onToast(err.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-stone-700">{label}</label>
      <div className="flex items-start gap-3">
        <div className="w-20 h-20 rounded-xl bg-clavo-sand border border-stone-200 overflow-hidden flex items-center justify-center shrink-0">
          {displaySrc ? (
            <img src={displaySrc} alt={label} className="w-full h-full object-cover" />
          ) : fallbackVariant ? (
            <BottleSVG variant={fallbackVariant} brandName={brandName} />
          ) : (
            <span className="text-[10px] text-stone-400 font-medium px-1 text-center">No image</span>
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-2">
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={handleFileChange}
          />
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-clavo-dark text-white text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
            </button>

            {displaySrc && (
              <button
                type="button"
                onClick={() => onChange({ imageMediaId: null, imageUrl: '', previewUrl: '' })}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-300 text-stone-600 text-xs font-semibold hover:bg-stone-100 transition"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <input
            type="url"
            value={imageUrl || ''}
            onChange={(e) =>
              onChange({
                imageMediaId: null,
                imageUrl: e.target.value,
                previewUrl: e.target.value,
              })
            }
            placeholder="Or paste image URL (https://...)"
            className="w-full px-2.5 py-1.5 rounded-lg border border-stone-200 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-clavo-burgundy/30"
          />
        </div>
      </div>
    </div>
  );
}
