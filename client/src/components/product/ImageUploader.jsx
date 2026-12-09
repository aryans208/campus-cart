import { useEffect, useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { ALLOWED_TYPES, MAX_IMAGES, MAX_IMAGE_MB } from '../../constants';
import { thumb } from '../../utils/format';

// Controlled component. `existing` are saved images, `files` are new File objects with local previews.
export default function ImageUploader({ existing, files, onExistingChange, onFilesChange, onError, error, disabled }) {
  const inputRef = useRef(null);
  const total = existing.length + files.length;

  // Free the temporary blob URLs when previews go away
  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.preview)), []); // eslint-disable-line react-hooks/exhaustive-deps

  const addFiles = (list) => {
    const accepted = [];
    for (const file of Array.from(list)) {
      if (!ALLOWED_TYPES.includes(file.type)) { onError(`"${file.name}" is not a JPG, PNG or WEBP image`); continue; }
      if (file.size > MAX_IMAGE_MB * 1024 * 1024) { onError(`"${file.name}" is larger than ${MAX_IMAGE_MB} MB`); continue; }
      if (total + accepted.length >= MAX_IMAGES) { onError(`You can upload up to ${MAX_IMAGES} images`); break; }
      accepted.push({ file, preview: URL.createObjectURL(file) });
    }
    if (accepted.length) {
      onError('');
      onFilesChange([...files, ...accepted]);
    }
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeNew = (i) => {
    URL.revokeObjectURL(files[i].preview);
    onFilesChange(files.filter((_, idx) => idx !== i));
  };

  const tile = 'group relative aspect-square animate-fade-in overflow-hidden rounded-2xl border border-ink-100 bg-ink-50';
  const xBtn = 'absolute right-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-ink-950/70 text-white backdrop-blur transition hover:bg-ink-950';
  const coverIndex = existing.length ? 0 : files.length ? 'new-0' : null;

  return (
    <div>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-sm font-semibold text-ink-800">Photos <span className="font-normal text-ink-400">({total} of {MAX_IMAGES})</span></span>
        <span className="text-xs text-muted">JPG, PNG or WEBP, up to {MAX_IMAGE_MB} MB each. The first photo is the cover.</span>
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {existing.map((img, i) => (
          <div key={img.url} className={tile}>
            <img src={thumb(img.url, 300)} alt="" className="h-full w-full object-cover" />
            {coverIndex === i && <span className="absolute bottom-1.5 left-1.5 rounded-md bg-pin px-1.5 py-0.5 text-[10px] font-bold text-amber-950">Cover</span>}
            <button type="button" className={xBtn} aria-label="Remove image" disabled={disabled} onClick={() => onExistingChange(existing.filter((e) => e.url !== img.url), img)}><X className="h-4 w-4" /></button>
          </div>
        ))}
        {files.map((f, i) => (
          <div key={f.preview} className={tile}>
            <img src={f.preview} alt={`Preview of ${f.file.name}`} className="h-full w-full object-cover" />
            {coverIndex === `new-${i}` && <span className="absolute bottom-1.5 left-1.5 rounded-md bg-pin px-1.5 py-0.5 text-[10px] font-bold text-amber-950">Cover</span>}
            <button type="button" className={xBtn} aria-label="Remove image" disabled={disabled} onClick={() => removeNew(i)}><X className="h-4 w-4" /></button>
          </div>
        ))}
        {total < MAX_IMAGES && (
          <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()} className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-ink-200 bg-white text-ink-400 transition hover:border-brand-500 hover:bg-mint hover:text-brand-700">
            <ImagePlus className="h-6 w-6" />
            <span className="text-xs font-semibold">Add photo</span>
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept={ALLOWED_TYPES.join(',')} multiple hidden onChange={(e) => addFiles(e.target.files)} data-testid="image-input" />
      {error && <p className="mt-2 text-xs font-semibold text-rose-600" role="alert">{error}</p>}
    </div>
  );
}
