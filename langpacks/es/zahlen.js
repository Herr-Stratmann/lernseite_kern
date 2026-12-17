// Spanische Zahlwörter 0–999 999 als unabhängige Referenz (Prüfskript vergleicht den Zahlengenerator einer Seite damit).
const U = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const T10 = { 10: 'diez', 11: 'once', 12: 'doce', 13: 'trece', 14: 'catorce', 15: 'quince', 16: 'dieciséis', 17: 'diecisiete', 18: 'dieciocho', 19: 'diecinueve', 20: 'veinte', 21: 'veintiuno', 22: 'veintidós', 23: 'veintitrés', 24: 'veinticuatro', 25: 'veinticinco', 26: 'veintiséis', 27: 'veintisiete', 28: 'veintiocho', 29: 'veintinueve' };
const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const HUND = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];

export function numberWords(n) {
  if (n < 10) return U[n];
  if (n < 30) return T10[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? ' y ' + U[n % 10] : '');
  if (n === 100) return 'cien';
  if (n < 1000) return HUND[Math.floor(n / 100)] + (n % 100 ? ' ' + numberWords(n % 100) : '');
  const k = Math.floor(n / 1000);
  return (k === 1 ? 'mil' : numberWords(k) + ' mil') + (n % 1000 ? ' ' + numberWords(n % 1000) : '');
}
