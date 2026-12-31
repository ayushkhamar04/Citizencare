import { useEffect, useMemo, useRef, useState } from 'react';
import { UploadCloud, X, Sparkles } from 'lucide-react';

export default function ImageUpload({ files, onChange, max = 5 }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files]
  );

  useEffect(() => {
    return () => {
      previews.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [previews]);

  const addFiles = (fileList) => {
    const remaining = max - files.length;
    if (remaining <= 0) return;
    const incoming = Array.from(fileList).slice(0, remaining);
    onChange([...files, ...incoming]);
    if (inputRef.current) inputRef.current.value = '';
  };

  const removeAt = (index) => {
    onChange(files.filter((_, i) => i !== index));
  };

  const isFull = files.length >= max;

  return (
    <div className="space-y-4">
      <div
        onClick={() => !isFull && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          if (!isFull) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (!isFull) addFiles(e.dataTransfer.files);
        }}
        className={`group relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-7 text-center transition-all ${
          isFull
            ? 'cursor-not-allowed border-slate-200 bg-slate-100/70 opacity-75 dark:border-slate-800 dark:bg-brandDark-800/40'
            : dragOver
            ? 'cursor-pointer border-teal-600 bg-teal-50'
            : 'cursor-pointer border-slate-300 bg-slate-50 hover:border-teal-500 hover:bg-teal-50/40'
        }`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-gov-700 shadow-sm dark:border-slate-700 dark:bg-brandDark-900 dark:text-gov-300">
          <UploadCloud className="h-5 w-5" />
        </div>

        <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
          {isFull ? (
            <span>Maximum of {max} photos reached</span>
          ) : (
            <>
              Drop photo evidence here or{' '}
              <span className="text-teal-700 underline underline-offset-2">browse files</span>
            </>
          )}
        </p>

        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
          PNG, JPG, or WEBP up to 8MB &middot; {files.length} / {max} attached &middot; Photo #1 is used for AI categorization
        </p>

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          disabled={isFull}
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {previews.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {previews.map((item, i) => (
            <div
              key={`${item.file.name}-${i}`}
              className="group relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-700 dark:bg-brandDark-800"
            >
              <img src={item.url} alt={`Upload ${i + 1}`} className="h-full w-full object-cover" />
              {i === 0 && (
                <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-md bg-navy-900/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                  <Sparkles className="h-3 w-3 text-teal-300" /> AI Primary
                </span>
              )}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeAt(i);
                }}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-navy-900/85 text-white shadow-sm hover:bg-red-600 transition-colors"
                aria-label={`Remove image ${i + 1}`}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
