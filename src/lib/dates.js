// All dates are local calendar dates as 'YYYY-MM-DD' strings.
// Never use toISOString() for dates — it converts to UTC and shifts the day in IST.
const pad = (n) => String(n).padStart(2, '0');

export const toStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const today = () => toStr(new Date());
export const addDays = (s, n) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return toStr(d);
};
export const diffDays = (a, b) => Math.round((parse(a) - parse(b)) / 86400000); // a - b
export const startOfWeek = (s) => {
  const d = parse(s);
  const dow = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - dow);
  return toStr(d);
};
export const monthStart = (s) => s.slice(0, 8) + '01';
export const addMonths = (s, n) => {
  const d = parse(monthStart(s));
  d.setMonth(d.getMonth() + n);
  return toStr(d);
};
export const daysInMonth = (s) => {
  const d = parse(monthStart(s));
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
};
export const fmt = (s, opts = { weekday: 'short', day: 'numeric', month: 'short' }) =>
  parse(s).toLocaleDateString('en-IN', opts);
export const fmtMonth = (s) => parse(s).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
export const relDay = (s) => {
  const d = diffDays(today(), s);
  if (d === 0) return 'Today';
  if (d === 1) return 'Yesterday';
  if (d === -1) return 'Tomorrow';
  if (d > 1 && d < 7) return `${d} days ago`;
  return fmt(s);
};
