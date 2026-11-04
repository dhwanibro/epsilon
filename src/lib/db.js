// Tiny data layer. Same API for Supabase (real, persistent, per-user via RLS)
// and a localStorage backend used only in demo mode / local testing.
import { supabase, DEMO } from './supabase';

// ---------------------------------------------------------------- Supabase
const remote = {
  async list(table, q = {}) {
    const build = () => {
      let req = supabase.from(table).select(q.select || '*');
      for (const [k, v] of Object.entries(q.eq || {})) req = req.eq(k, v);
      for (const [k, v] of Object.entries(q.in || {})) req = req.in(k, v);
      for (const [k, v] of Object.entries(q.gte || {})) req = req.gte(k, v);
      for (const [k, v] of Object.entries(q.lte || {})) req = req.lte(k, v);
      for (const [col, asc] of q.order || []) req = req.order(col, { ascending: asc });
      if (!(q.order || []).some(([c]) => c === 'id')) req = req.order('id', { ascending: true }); // stable paging
      return req;
    };
    if (q.limit) {
      const { data, error } = await build().limit(q.limit);
      if (error) throw error;
      return data;
    }
    // Supabase caps responses at 1000 rows — page through everything.
    const PAGE = 1000;
    let all = [];
    for (let from = 0; ; from += PAGE) {
      const { data, error } = await build().range(from, from + PAGE - 1);
      if (error) throw error;
      all = all.concat(data);
      if (data.length < PAGE) break;
    }
    return all;
  },
  async insert(table, rows) {
    const { data, error } = await supabase.from(table).insert(rows, { defaultToNull: false }).select();
    if (error) throw error;
    return data;
  },
  async update(table, id, patch) {
    const { data, error } = await supabase.from(table).update(patch).eq('id', id).select();
    if (error) throw error;
    return data?.[0];
  },
  async remove(table, id) {
    const { error } = await supabase.from(table).delete().eq('id', id);
    if (error) throw error;
  },
  async upsert(table, rows, onConflict, ignoreDuplicates = false) {
    const { data, error } = await supabase
      .from(table)
      .upsert(rows, { onConflict, ignoreDuplicates, defaultToNull: false })
      .select();
    if (error) throw error;
    return data;
  },
};

// ---------------------------------------------------------------- localStorage (demo)
const KEY = 'peak-demo-db';
const load = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
};
const save = (s) => localStorage.setItem(KEY, JSON.stringify(s));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));
const DEMO_USER = 'demo-user';

const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const local = {
  async list(table, q = {}) {
    let rows = load()[table] || [];
    for (const [k, v] of Object.entries(q.eq || {})) rows = rows.filter((r) => r[k] === v || (v === false && r[k] == null)); // column default false
    for (const [k, v] of Object.entries(q.in || {})) rows = rows.filter((r) => v.includes(r[k]));
    for (const [k, v] of Object.entries(q.gte || {})) rows = rows.filter((r) => r[k] >= v);
    for (const [k, v] of Object.entries(q.lte || {})) rows = rows.filter((r) => r[k] <= v);
    const order = q.order || [];
    if (order.length) {
      rows = [...rows].sort((a, b) => {
        for (const [col, asc] of order) {
          const c = cmp(a[col], b[col]);
          if (c) return asc ? c : -c;
        }
        return 0;
      });
    }
    if (q.limit) rows = rows.slice(0, q.limit);
    return structuredClone(rows);
  },
  async insert(table, rows) {
    const s = load();
    const arr = (Array.isArray(rows) ? rows : [rows]).map((r) => ({
      id: uid(), user_id: DEMO_USER, created_at: new Date().toISOString(), ...r,
    }));
    s[table] = [...(s[table] || []), ...arr];
    save(s);
    return structuredClone(arr);
  },
  async update(table, id, patch) {
    const s = load();
    const row = (s[table] || []).find((r) => r.id === id);
    if (row) Object.assign(row, patch);
    save(s);
    return structuredClone(row);
  },
  async remove(table, id) {
    const s = load();
    s[table] = (s[table] || []).filter((r) => r.id !== id);
    if (table === 'workouts') s.lift_sets = (s.lift_sets || []).filter((r) => r.workout_id !== id); // cascade
    save(s);
  },
  async upsert(table, rows, onConflict, ignoreDuplicates = false) {
    const s = load();
    const cols = onConflict.split(',').map((c) => c.trim());
    const out = [];
    s[table] = s[table] || [];
    for (const r of Array.isArray(rows) ? rows : [rows]) {
      const full = { user_id: DEMO_USER, ...r };
      const hit = s[table].find((x) => cols.every((c) => x[c] === full[c]));
      if (hit) {
        if (!ignoreDuplicates) { Object.assign(hit, full); out.push(hit); }
      } else {
        const n = { id: uid(), created_at: new Date().toISOString(), ...full };
        s[table].push(n);
        out.push(n);
      }
    }
    save(s);
    return structuredClone(out);
  },
};

export const db = DEMO ? local : remote;
export const DEMO_USER_ID = DEMO_USER;
