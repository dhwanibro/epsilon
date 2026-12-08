// Pull calories + macros out of whatever you paste (usually a ChatGPT answer).
// Handles: "Calories: 1,800 kcal, Protein 120 g…", "1,739 kcal / 84g Protein / 296g Carbs…",
// tables ("Calories Protein Carbs Fat" then "850 71g 57g 38g"), markdown tables with a Total row,
// and shorthand ("1800 120p 200c 50f"). When there are per-meal lines and a total, the total wins.

const LABELS = {
  kcal: /\b(k?cal(?:orie)?s?|energy)\b/,
  protein: /\b(protein|prot)\b/,
  carbs: /\b(carb(?:ohydrate)?s?)\b/,
  fat: /\b(fats?)\b/,
};
const NUM = String.raw`(\d+(?:\.\d+)?)(\s*k\b)?`;
const toNum = (n, k) => Math.round(Number(n) * (k ? 1000 : 1) * 10) / 10;

function clean(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/(\d),(\d{3})/g, '$1$2')          // 1,739 → 1739
    .replace(/[–—~≈]/g, '-')
    .replace(/(\d+(?:\.\d+)?)\s*-\s*\d+(?:\.\d+)?k?/g, '$1') // ranges "1770 - 2k" → first number
    .replace(/\*\*/g, '');
}

/** Table: a header line naming ≥3 of the fields, then a row (prefer "total") of numbers. */
function fromTable(lines) {
  for (let i = 0; i < lines.length; i++) {
    const cells = lines[i].split(/\s*\|\s*|\t|\s{2,}|\s+/).filter(Boolean);
    const order = [];
    for (const c of cells) for (const [k, re] of Object.entries(LABELS)) if (re.test(c) && !order.includes(k)) order.push(k);
    if (order.length < 3) continue;
    const rows = lines.slice(i + 1).filter((l) => (l.match(/\d+(?:\.\d+)?/g) || []).length >= order.length - 1 && !/^[\s|:-]+$/.test(l));
    if (!rows.length) continue;
    const row = rows.find((l) => /\btotal|\bday\b|\bsum\b/.test(l)) || (rows.length === 1 ? rows[0] : rows[rows.length - 1]);
    const nums = (row.match(/\d+(?:\.\d+)?/g) || []).map(Number);
    const take = nums.slice(-order.length); // align from the right (first column may be a meal name / number)
    const out = {};
    order.forEach((k, j) => { if (take[j] !== undefined) out[k] = take[j]; });
    if (Object.keys(out).length >= 3) return out;
  }
  return null;
}

function fromPairs(text) {
  // If there's a "total" section, only read from there
  const t = text.lastIndexOf('total');
  const scope = t >= 0 && /\d/.test(text.slice(t)) ? text.slice(t) : text;
  const out = {};
  for (const [k, re] of Object.entries(LABELS)) {
    const lab = re.source.replace(/^\\b|\\b$/g, '').replace(/\((?!\?)/g, '(?:'); // no capture groups in the label
    // label then number:  "protein: 120 g", "calories ≈ 1800"
    const a = new RegExp(String.raw`\b${lab}\b[^\d\n]{0,12}${NUM}`).exec(scope);
    // number then label:  "120 g protein", "1739 kcal", "84g\nprotein"
    const b = new RegExp(String.raw`${NUM}\s*(?:g|grams|gm|kcal|cal)?\s*(?:of\s+)?\n?\s*\b${lab}\b`).exec(scope);
    const m = [a, b].filter(Boolean).sort((x, y) => x.index - y.index)[0];
    if (m) out[k] = toNum(m[1], m[2]);
  }
  // shorthand: 120p 200c 50f
  const sh = (ch) => new RegExp(String.raw`(\d+(?:\.\d+)?)\s*${ch}\b`).exec(scope);
  if (out.protein == null && sh('p')) out.protein = Number(sh('p')[1]);
  if (out.carbs == null && sh('c')) out.carbs = Number(sh('c')[1]);
  if (out.fat == null && sh('f')) out.fat = Number(sh('f')[1]);
  if (out.kcal == null) {
    const lone = /^\s*(\d{3,4})\b(?!\s*(?:g|p|c|f)\b)/.exec(scope); // "1800 120p 200c 50f"
    if (lone) out.kcal = Number(lone[1]);
  }
  return out;
}

/** @returns {{kcal, protein, carbs, fat, computedKcal:boolean} | null} */
export function parseMacros(text) {
  const s = clean(text);
  if (!/\d/.test(s)) return null;
  const lines = s.split('\n').map((l) => l.trim()).filter(Boolean);
  let r = fromTable(lines) || {};
  const pairs = fromPairs(s);
  for (const k of ['kcal', 'protein', 'carbs', 'fat']) if (r[k] == null && pairs[k] != null) r[k] = pairs[k];
  // sanity: calories should be the big number
  if (r.kcal != null && r.kcal < 60 && (r.protein || r.carbs)) r.kcal = null;
  const has = ['protein', 'carbs', 'fat'].filter((k) => r[k] != null);
  let computedKcal = false;
  if (r.kcal == null && has.length === 3) { r.kcal = Math.round(r.protein * 4 + r.carbs * 4 + r.fat * 9); computedKcal = true; }
  if (r.kcal == null && !has.length) return null;
  return { kcal: r.kcal != null ? Math.round(r.kcal) : null, protein: r.protein ?? null, carbs: r.carbs ?? null, fat: r.fat ?? null, computedKcal };
}
