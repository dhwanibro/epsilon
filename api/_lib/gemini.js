// Server-only helpers. The Gemini key never reaches the browser.
const BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

export function env(name) {
  return process.env[name] || process.env[`VITE_${name}`] || '';
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const s = Buffer.concat(chunks).toString('utf8');
  return s ? JSON.parse(s) : {};
}

export function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(obj));
}

/** Only signed-in users of *your* Supabase project may spend your free AI quota. */
export async function requireUser(req) {
  const url = env('SUPABASE_URL');
  const anon = env('SUPABASE_ANON_KEY');
  if (!url || !anon) {
    if (process.env.ALLOW_DEMO_AI === 'true') return { id: 'demo' };
    throw Object.assign(new Error('Server is missing SUPABASE_URL / SUPABASE_ANON_KEY'), { status: 500 });
  }
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) throw Object.assign(new Error('Not signed in'), { status: 401 });
  const r = await fetch(`${url}/auth/v1/user`, { headers: { apikey: anon, Authorization: auth } });
  if (!r.ok) throw Object.assign(new Error('Session expired — sign in again'), { status: 401 });
  return r.json();
}

/**
 * Ask Google which models this API key can actually use, and rank them.
 * Google renames/retires models every few months, so we never hard-depend on one name.
 */
let modelCache = null; // { at, list }
async function availableModels(key) {
  if (modelCache && Date.now() - modelCache.at < 6 * 3600e3) return modelCache.list;
  const r = await fetch(`${BASE}?pageSize=200`, { headers: { 'x-goog-api-key': key } });
  if (!r.ok) {
    const t = await r.text();
    if (r.status === 400 || r.status === 401 || r.status === 403) {
      throw Object.assign(new Error(`Gemini rejected the API key (${r.status}). Make a new key at aistudio.google.com/apikey and update GEMINI_API_KEY.`), { status: 502 });
    }
    throw Object.assign(new Error(`Couldn't list Gemini models (${r.status}): ${t.slice(0, 200)}`), { status: 502 });
  }
  const data = await r.json();
  const version = (n) => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || '0');
  const list = (data.models || [])
    .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map((m) => m.name.replace(/^models\//, ''))
    .filter((n) => /^gemini-/.test(n) && /flash/.test(n))
    .filter((n) => !/(image|tts|audio|live|embedding|vision|thinking-exp|exp-\d)/.test(n))
    .sort((a, b) => {
      const score = (n) =>
        version(n) * 10
        - (/lite/.test(n) ? 3 : 0)          // full flash is more accurate for food
        - (/preview|exp/.test(n) ? 2 : 0)   // prefer stable
        - (/-\d{3}$|-\d{2}-\d{4}$/.test(n) ? 0.5 : 0); // prefer the alias over dated snapshots
      return score(b) - score(a);
    });
  modelCache = { at: Date.now(), list };
  return list;
}

/** Call Gemini and get JSON back. Uses GEMINI_MODEL if set and valid, else the best available flash model. */
export async function geminiJson({ system, prompt, schema, temperature = 0.2 }) {
  const key = env('GEMINI_API_KEY');
  if (!key) throw Object.assign(new Error('AI not set up: add GEMINI_API_KEY (free from aistudio.google.com)'), { status: 503 });

  const call = (model) => fetch(`${BASE}/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { temperature, responseMimeType: 'application/json', responseSchema: schema },
    }),
  });

  const preferred = env('GEMINI_MODEL');
  let candidates = preferred ? [preferred] : [];
  let listed = false;
  const tried = [];
  let lastErr;

  for (let i = 0; i < candidates.length || !listed; i++) {
    if (i >= candidates.length) {
      // ran out (or nothing configured): ask Google what exists
      listed = true;
      const avail = await availableModels(key);
      candidates = [...candidates, ...avail.filter((m) => !candidates.includes(m))];
      if (i >= candidates.length) break;
    }
    const model = candidates[i];
    if (tried.length >= 4) break;
    tried.push(model);
    const r = await call(model);
    if (r.status === 404) { lastErr = new Error(`Model ${model} not found`); continue; }
    if (r.status === 429) {
      lastErr = Object.assign(new Error('Free AI quota hit — try again in a minute (or tomorrow if it\'s the daily cap).'), { status: 429 });
      continue; // another model may have its own free quota
    }
    if (!r.ok) {
      const t = await r.text();
      lastErr = Object.assign(new Error(`Gemini error ${r.status}: ${t.slice(0, 300)}`), { status: 502 });
      if (r.status >= 500) continue;
      throw lastErr;
    }
    const data = await r.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    try {
      return { model, result: JSON.parse(text) };
    } catch {
      lastErr = Object.assign(new Error('AI returned something unreadable — try rephrasing.'), { status: 502 });
    }
  }
  if (!tried.length) throw Object.assign(new Error('Your Gemini key has no text models available. Check the key at aistudio.google.com.'), { status: 502 });
  throw Object.assign(lastErr || new Error('AI unavailable'), { status: lastErr?.status || 502, message: `${(lastErr && lastErr.message) || 'AI unavailable'} (tried: ${tried.join(', ')})` });
}
