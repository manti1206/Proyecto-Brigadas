import React from 'react';
import { Upload, X } from 'lucide-react';
import { readFileAsDataURL } from '../../utils/formatters.js';

const ACCENT_STYLES = {
  amber: {
    container: 'border-slate-300 bg-slate-50 hover:bg-slate-100',
    icon: 'text-amber-500',
    text: 'text-slate-500',
  },
  emerald: {
    container: 'border-slate-300 bg-slate-50 hover:bg-slate-100',
    icon: 'text-emerald-500',
    text: 'text-slate-500',
  },
  purple: {
    container: 'border-purple-300 bg-white hover:bg-purple-50',
    icon: 'text-purple-500',
    text: 'text-purple-500',
  },
};

export default function ImageUploadBox({
  id,
  label,
  value,
  onChange,
  accent = 'amber',
  placeholder = 'Subir imagen',
  previewClassName = 'h-32 mx-auto object-contain rounded border',
}) {
  const styles = ACCENT_STYLES[accent] || ACCENT_STYLES.amber;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataURL(file);
    onChange(dataUrl);
    e.target.value = '';
  };

  return (
    <div className={`border-2 border-dashed rounded-lg p-4 text-center transition relative ${styles.container}`}>
      {label && <label className="block text-xs font-bold text-slate-700 uppercase mb-2">{label}</label>}
      <input type="file" id={id} accept="image/*" className="hidden" onChange={handleFileChange} />
      {!value ? (
        <label htmlFor={id} className={`cursor-pointer flex flex-col items-center justify-center gap-2 ${styles.text}`}>
          <Upload size={24} className={styles.icon} />
          <span className="text-xs font-bold">{placeholder}</span>
        </label>
      ) : (
        <div className="relative inline-block">
          <img src={value} alt="Vista previa" className={previewClassName} />
          <button
            type="button"
            onClick={() => onChange(null)}
            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
