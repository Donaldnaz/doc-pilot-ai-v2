export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatTime(iso) {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

export function formatRelative(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} d ago`;
  return formatDate(iso);
}

export const FILE_TYPES = {
  pdf: { label: 'PDF', color: '#16C7DC' },
  docx: { label: 'DOCX', color: '#5B9BFF' },
  doc: { label: 'DOC', color: '#5B9BFF' },
  xlsx: { label: 'XLSX', color: '#4FD187' },
  pptx: { label: 'PPTX', color: '#F2A05B' },
  txt: { label: 'TXT', color: '#94A7BD' },
};

export function fileExtension(name) {
  return (name.split('.').pop() || '').toLowerCase();
}

export function fileTypeInfo(name) {
  return FILE_TYPES[fileExtension(name)] || { label: 'FILE', color: '#94A7BD' };
}

export function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  return `${parts[0][0]}${parts[1]?.[0] || ''}`.toUpperCase();
}

export function generateId(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now()
    .toString(36)
    .slice(-4)}`;
}
