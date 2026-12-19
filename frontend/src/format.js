export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i += 1;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[i]}`;
}

const toDate = (sql) => new Date(sql.replace(' ', 'T'));

export function formatDate(sql) {
  return toDate(sql).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatTime(sql) {
  return toDate(sql).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}
