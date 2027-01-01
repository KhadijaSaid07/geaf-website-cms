import React, { useEffect, useId, useState } from 'react';
import { FileText, Image as ImageIcon, UploadCloud, X } from 'lucide-react';

export default function FileUploadField({
  label = 'Upload File',
  accept = 'image/*',
  file,
  onChange,
  helperText = 'PNG, JPG, WEBP up to 8 MB',
}) {
  const inputId = useId();
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (file && file.type?.startsWith('image/')) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    }
    setPreviewUrl('');
  }, [file]);

  const formatSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-700">{label}</label>
      <input
        id={inputId}
        type="file"
        accept={accept}
        onChange={(e) => onChange(e.target.files?.[0] || null)}
        className="hidden"
      />

      {!file ? (
        <label
          htmlFor={inputId}
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-forest-200 bg-forest-50/40 px-4 py-5 text-center"
        >
          <div className="rounded-xl bg-forest-100 p-2.5 text-forest-800">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="mt-2 text-xs font-bold text-forest-950">Click to choose a file</p>
          <p className="mt-0.5 text-[11px] text-slate-500">{helperText}</p>
        </label>
      ) : (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-forest-200 bg-forest-50/60 p-3">
          <div className="flex min-w-0 items-center gap-3">
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Preview"
                className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-forest-200"
              />
            ) : (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-forest-100 text-forest-800">
                {accept.includes('image') ? <ImageIcon className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-forest-950">{file.name}</p>
              <p className="text-[11px] text-slate-500">{formatSize(file.size)}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <label
              htmlFor={inputId}
              className="cursor-pointer rounded-lg border border-forest-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-forest-900"
            >
              Change
            </label>
            <button
              type="button"
              onClick={() => onChange(null)}
              aria-label="Remove selected file"
              className="rounded-lg border border-red-200 bg-white p-1 text-red-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
