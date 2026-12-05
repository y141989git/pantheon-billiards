const centimetres = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 1});
const metres = new Intl.NumberFormat('ru-RU', {maximumFractionDigits: 2});

// Measurements across the table are shown in cm through 1 m and in m above it.
export function formatTableDistance(lengthM) {
  if (!Number.isFinite(lengthM) || lengthM < 0) return '—';
  return lengthM <= 1 ? centimetres.format(lengthM * 100) + ' см' : metres.format(lengthM) + ' м';
}
