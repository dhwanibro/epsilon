// Parse the activities.csv from Strava's "Download your data" export.
// (Strava's API now needs a paid subscription and forbids AI use of its data,
//  so we import your own export instead.)
import { toStr } from '../lib/dates.js';

export function parseCsv(text) {
  const rows = [];
  let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cur += '"'; i++; } else q = false;
      } else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cur); cur = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cur); rows.push(row); row = []; cur = '';
    } else cur += c;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0]);
}

const TYPE = {
  run: 'run', 'trail run': 'run', 'virtual run': 'run', treadmill: 'run',
  squash: 'squash', racquetball: 'squash', tennis: 'other', badminton: 'other', pickleball: 'other',
  walk: 'walk', hike: 'walk',
  ride: 'ride', 'virtual ride': 'ride', 'e-bike ride': 'ride',
};

export function stravaActivities(text, { skipWeightTraining = true } = {}) {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error('That file looks empty.');
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const first = (name) => head.indexOf(name);
  const lastIdx = (name) => head.lastIndexOf(name);
  const col = {
    id: first('activity id'), date: first('activity date'), name: first('activity name'),
    type: first('activity type'), elapsed: first('elapsed time'), moving: first('moving time'),
    distKm: first('distance'), distM: lastIdx('distance'), kcal: first('calories'),
    hr: first('average heart rate'), desc: first('activity description'),
  };
  if (col.id < 0 || col.date < 0 || col.type < 0) {
    throw new Error('This doesn\'t look like Strava\'s activities.csv (missing Activity ID / Date / Type columns).');
  }
  const out = [];
  let skipped = 0;
  for (const r of rows.slice(1)) {
    const typeRaw = (r[col.type] || '').trim();
    const t = typeRaw.toLowerCase();
    if (skipWeightTraining && (t === 'weight training' || t === 'workout' || t === 'crossfit')) { skipped++; continue; }
    const kind = TYPE[t] || 'other';
    const when = new Date(`${r[col.date]} UTC`);
    if (isNaN(when)) { skipped++; continue; }
    const secs = Number(r[col.moving] || r[col.elapsed]) || Number(r[col.elapsed]) || 0;
    // second "Distance" column is metres; the first is in the account's display unit
    let km = null;
    if (col.distM > col.distKm && r[col.distM]) km = Number(r[col.distM]) / 1000;
    else if (r[col.distKm]) km = Number(String(r[col.distKm]).replace(/,/g, ''));
    out.push({
      date: toStr(when), // converts the UTC timestamp to your local date
      kind,
      title: (r[col.name] || typeRaw || 'Activity').trim(),
      duration_min: secs ? Math.round(secs / 6) / 10 : null,
      distance_km: km && km > 0 ? Math.round(km * 100) / 100 : null,
      kcal: col.kcal >= 0 && r[col.kcal] ? Math.round(Number(r[col.kcal])) || null : null,
      avg_hr: col.hr >= 0 && r[col.hr] ? Math.round(Number(r[col.hr])) || null : null,
      notes: col.desc >= 0 ? (r[col.desc] || '').trim() || null : null,
      source: 'strava_csv',
      external_id: `strava:${r[col.id]}`,
      finished: true,
    });
  }
  return { activities: out, skipped };
}

export const pace = (min, km) => {
  if (!min || !km) return null;
  const p = min / km;
  const m = Math.floor(p), s = Math.round((p - m) * 60);
  return `${m}:${String(s === 60 ? 0 : s).padStart(2, '0')}/km`;
};
