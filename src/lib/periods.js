// Period logging that matches how it actually happens: starts get corrected, ends are added later.
import { db } from './db';
import { diffDays } from './dates';

/** Log a start. If a start is already logged within a week of this date, move it instead of adding a duplicate. */
export async function logPeriodStart(periods, date) {
  const near = periods.find((p) => Math.abs(diffDays(p.start_date, date)) <= 7);
  if (near) {
    if (near.start_date === date) return { moved: false, same: true };
    const patch = { start_date: date };
    if (near.end_date && near.end_date < date) patch.end_date = null;
    await db.update('periods', near.id, patch);
    return { moved: true, from: near.start_date };
  }
  await db.insert('periods', { start_date: date });
  return { moved: false };
}

/** The period a given day belongs to (started up to 10 days before it). */
export const periodFor = (periods, date) =>
  [...periods].filter((p) => p.start_date <= date && diffDays(date, p.start_date) <= 10).sort((a, b) => (a.start_date < b.start_date ? 1 : -1))[0] || null;

export async function logPeriodEnd(periods, date) {
  const p = periodFor(periods, date);
  if (!p) throw new Error('No period start in the 10 days before this date — log the start first.');
  await db.update('periods', p.id, { end_date: date });
  return p;
}
