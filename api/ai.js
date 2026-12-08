// POST /api/ai   { task: 'food' | 'coach', ... }   (Authorization: Bearer <supabase access token>)
import { readJson, send, requireUser, geminiJson } from './_lib/gemini.js';

const FOOD_SYSTEM = `You are a precise nutrition logger. The user types what they ate in casual language
(often Indian food, Hinglish, approximate quantities). Split it into individual food items and estimate
calories and macros for the stated quantity.
Rules:
- Use realistic Indian home-cooking portions when unstated: 1 roti/chapati ≈ 30g atta ≈ 100 kcal; 1 katori dal ≈ 150 ml;
  1 katori sabzi ≈ 120 g with ~1 tsp oil; 1 cup cooked rice ≈ 150 g; 1 scoop whey ≈ 30 g ≈ 24 g protein unless brand says otherwise.
- Account for cooking oil/ghee realistically; restaurant food is oilier than home food.
- If the text refers to one of the user's SAVED MEALS (match loosely, e.g. "my usual yogurt bowl", "yog + whey"),
  return it as ONE item using exactly the saved macros multiplied by servings, and set saved_meal to its name.
- Numbers: kcal integer, protein/carbs/fat in grams with at most 1 decimal.
- qty is a short human string like "200 g", "2 rotis", "1 katori".
- confidence: high (packaged / weighed / saved meal), medium (typical portion), low (vague).
- assumptions: very short notes for anything you guessed (max 4).
Never invent foods that were not mentioned.`;

const FOOD_SCHEMA = {
  type: 'object',
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' }, qty: { type: 'string' },
          kcal: { type: 'number' }, protein: { type: 'number' }, carbs: { type: 'number' }, fat: { type: 'number' },
          confidence: { type: 'string', enum: ['high', 'medium', 'low'] },
          saved_meal: { type: 'string' },
        },
        required: ['name', 'qty', 'kcal', 'protein', 'carbs', 'fat', 'confidence'],
      },
    },
    assumptions: { type: 'array', items: { type: 'string' } },
  },
  required: ['items'],
};

const COACH_SYSTEM = `You are an evidence-based strength coach and sports nutritionist reviewing an athlete's own training app data.
Be direct, specific and calm — like a good coach, not a cheerleader. Use the numbers you're given; never invent data.
Principles:
- Progressive overload via double progression; in a calorie deficit, maintaining strength is success and slower progress is normal.
- Protein ~1.6–2.2 g/kg in a deficit. Rate of loss 0.25–1% bodyweight/week.
- Menstrual cycle: effects on strength are small and individual on average. Its most useful practical effects are water-weight
  swings (late luteal / period), appetite changes, and heat/perceived effort in the luteal phase. Don't overstate it.
- Running and squash add fatigue and energy cost; consider them when judging recovery and calories.
- Flag real problems (too fast weight loss, low protein, neglected muscle groups, stalls) before praise.
Return 3–4 tips. Each tip: a short title (max 7 words) and a detail (max 22 words) with one concrete action. No emojis, no filler, no praise.
headline: one sentence on the overall picture. next_session: what to focus on in the next lifting session (max 30 words).`;

const COACH_SCHEMA = {
  type: 'object',
  properties: {
    headline: { type: 'string' },
    tips: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' }, detail: { type: 'string' },
          category: { type: 'string', enum: ['training', 'nutrition', 'recovery', 'cycle', 'cardio'] },
        },
        required: ['title', 'detail', 'category'],
      },
    },
    next_session: { type: 'string' },
  },
  required: ['headline', 'tips'],
};

const round1 = (x) => Math.round((Number(x) || 0) * 10) / 10;

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  try {
    await requireUser(req);
    const body = await readJson(req);

    if (body.task === 'food') {
      const text = String(body.text || '').slice(0, 3000).trim();
      if (!text) return send(res, 400, { error: 'Tell me what you ate' });
      const saved = (body.savedMeals || []).slice(0, 40).map((m) =>
        `- ${m.name}: ${m.kcal} kcal, P ${m.protein}g, C ${m.carbs}g, F ${m.fat}g per serving`).join('\n');
      const prompt = `SAVED MEALS:\n${saved || '(none)'}\n\nWHAT I ATE:\n${text}`;
      const { result, model } = await geminiJson({ system: FOOD_SYSTEM, prompt, schema: FOOD_SCHEMA, temperature: 0.1 });
      const items = (result.items || []).map((i) => ({
        name: String(i.name || '').slice(0, 80), qty: String(i.qty || '').slice(0, 40),
        kcal: Math.round(Number(i.kcal) || 0), protein: round1(i.protein), carbs: round1(i.carbs), fat: round1(i.fat),
        confidence: i.confidence || 'medium', saved_meal: i.saved_meal || undefined,
      }));
      return send(res, 200, { items, assumptions: result.assumptions || [], model });
    }

    if (body.task === 'coach') {
      const prompt = `Athlete data (JSON):\n${JSON.stringify(body.summary).slice(0, 20000)}${body.question ? `\n\nAthlete's question: ${String(body.question).slice(0, 500)}` : ''}`;
      const { result, model } = await geminiJson({ system: COACH_SYSTEM, prompt, schema: COACH_SCHEMA, temperature: 0.4 });
      return send(res, 200, { ...result, model });
    }

    return send(res, 400, { error: 'Unknown task' });
  } catch (e) {
    console.error(e);
    return send(res, e.status || 500, { error: e.message || 'Server error' });
  }
}
