export function parseCoords(input) {
  if (typeof input !== 'string') throw new Error('Неверный формат координат');

  let s = input.trim().replace(/[\u2012-\u2015\u2212]/g, '-');
  if (s.startsWith('[') && s.endsWith(']')) s = s.slice(1, -1).trim();

  const m = s.match(/^(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)$/);
  if (!m) throw new Error('Формат: 51.50851, -0.12572');

  const latitude = parseFloat(m[1]);
  const longitude = parseFloat(m[2]);
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    throw new Error('Координаты вне допустимого диапазона');
  }
  return { latitude, longitude };
}