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
 * Call Gemini and get JSON back. Tries GEMINI_MODEL, then fallbacks
 * (Google renames/retires free models from time to time).
 */
export async function geminiJson({ system, prompt, schema, temperature = 0.2 }) {
  const key = env('GEMINI_API_KEY');
  if (!key) throw Object.assign(new Error('AI not set up: add GEMINI_API_KEY (free from aistudio.google.com)'), { status: 503 });
  const models = [env('GEMINI_MODEL'), 'gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.5-flash-lite'].filter(Boolean);
  let lastErr;
  for (const model of [...new Set(models)]) {
    const r = await fetch(`${BASE}/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature, responseMimeType: 'application/json', responseSchema: schema },
      }),
    });
    if (r.status === 404) { lastErr = new Error(`Model ${model} not found`); continue; }
    if (r.status === 429) throw Object.assign(new Error('Free AI quota hit — try again in a minute (or tomorrow if it\'s the daily cap).'), { status: 429 });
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
  throw lastErr || new Error('AI unavailable');
}
