export const MESES_NOMBRES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export function formatNumber(value, decimals = 2) {
  return Number(value || 0).toLocaleString('es-VE', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function parseDateValue(value) {
  if (!value) return null;
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  const str = String(value).trim();
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(str) ? `${str}T00:00:00` : str;
  const date = new Date(normalized);
  return isNaN(date.getTime()) ? null : date;
}

export function formatDate(value, options) {
  const date = parseDateValue(value);
  if (!date) return '—';
  return date.toLocaleDateString('es-VE', options);
}

export function formatDateTime(value, options) {
  const date = parseDateValue(value);
  if (!date) return '—';
  return date.toLocaleString('es-VE', options);
}

export function formatTime(value, options = { hour: '2-digit', minute: '2-digit' }) {
  const date = parseDateValue(value);
  if (!date) return '—';
  return date.toLocaleTimeString('es-VE', options);
}

export function safeFormatJson(value) {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'object') {
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  }
  try {
    return JSON.stringify(JSON.parse(value), null, 2);
  } catch {
    return String(value);
  }
}

export function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado'));
    reader.readAsDataURL(file);
  });
}

export function createEmptyMaterialDetail() {
  return { id: Date.now() + Math.random(), piezas: '1', bruto: '', ley: '', fino: '', concepto: '' };
}
