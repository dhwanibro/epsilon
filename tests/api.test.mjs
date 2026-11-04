import assert from 'node:assert/strict';
import handler from '../api/ai.js';

process.env.SUPABASE_URL = 'https://x.supabase.co'; process.env.SUPABASE_ANON_KEY = 'anon'; process.env.GEMINI_API_KEY = 'k';
const calls = [];
globalThis.fetch = async (url, opts = {}) => {
  calls.push({ url, opts });
  if (url.includes('/auth/v1/user')) return { ok: opts.headers.Authorization === 'Bearer good', json: async () => ({ id: 'u1' }) };
  if (url.includes('/models?')) return { ok: true, json: async () => ({ models: [
    { name: 'models/gemini-3.5-flash-lite', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-3.6-flash', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-3.8-flash-image', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/gemini-2.5-flash', supportedGenerationMethods: ['generateContent'] },
    { name: 'models/text-embedding-005', supportedGenerationMethods: ['embedContent'] },
  ] }) };
  if (url.includes('gemini-2.5-flash:') || url.includes('my-old-model:')) return { ok: false, status: 404, text: async () => 'nf' }; // retired model → fallback
  const body = JSON.parse(opts.body);
  const isFood = body.systemInstruction.parts[0].text.includes('nutrition logger');
  const out = isFood ? { items: [{ name: 'Greek yogurt', qty: '200 g', kcal: 146.4, protein: 20.04, carbs: 8, fat: 4, confidence: 'high' }], assumptions: ['plain'] }
                     : { headline: 'Good', tips: [{ title: 't', detail: 'd', category: 'training' }] };
  return { ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(out) }] } }] }) };
};
const call = async (body, auth = 'Bearer good') => {
  let status, payload;
  const res = { setHeader() {}, set statusCode(s) { status = s; }, end(s) { payload = JSON.parse(s); } };
  await handler({ method: 'POST', headers: { authorization: auth }, body }, res);
  return { status, payload };
};
let r = await call({ task: 'food', text: '200g greek yogurt' }, 'Bearer bad');
assert.equal(r.status, 401);
r = await call({ task: 'food', text: '200g greek yogurt', savedMeals: [{ name: 'Yog bowl', kcal: 300, protein: 35, carbs: 20, fat: 6 }] });
assert.equal(r.status, 200); assert.equal(r.payload.items[0].kcal, 146); assert.equal(r.payload.items[0].protein, 20);
assert.equal(r.payload.model, 'gemini-3.6-flash'); // best available flash, image model skipped
assert.ok(calls.some((c) => c.opts.body?.includes('Yog bowl')));
assert.ok(calls.every((c) => !c.url.includes('key=')), 'key must not be in URL');
r = await call({ task: 'coach', summary: { a: 1 } });
assert.equal(r.status, 200); assert.equal(r.payload.tips.length, 1);
r = await call({ task: 'food', text: '' });
assert.equal(r.status, 400);
process.env.GEMINI_MODEL = 'my-old-model';
r = await call({ task: 'coach', summary: { a: 1 } });
assert.equal(r.payload.model, 'gemini-3.6-flash'); // configured model retired → auto-fallback
delete process.env.GEMINI_MODEL;
delete process.env.GEMINI_API_KEY;
r = await call({ task: 'food', text: 'x' });
assert.equal(r.status, 503); console.log(r.payload.error);
console.log('API OK');
