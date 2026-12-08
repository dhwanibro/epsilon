import assert from 'node:assert/strict';
import { parseMacros as P } from '../src/engines/macroParse.js';
const cases = [
  ['1,739 kcal\n84g\nProtein\n296g\nCarbs\n33g\nFat', { kcal: 1739, protein: 84, carbs: 296, fat: 33 }],
  ['2k cal 109g\nProtein\n256g\nCarbs\n43g', { kcal: 2000, protein: 109, carbs: 256 }],
  ['Calories Protein Carbs Fat\n850 71g 57g 38g', { kcal: 850, protein: 71, carbs: 57, fat: 38 }],
  ['Calories: 1,800 kcal, Protein: 120 g, Carbs: 200 g, Fat: 50 g', { kcal: 1800, protein: 120, carbs: 200, fat: 50 }],
  ['1800 120p 200c 50f', { kcal: 1800, protein: 120, carbs: 200, fat: 50 }],
  [`Breakfast: yogurt bowl ~ 320 kcal (38g protein)
Lunch: 2 roti + dal ~ 600 kcal, 22g protein
**Total: ~1,650 kcal | Protein: 98 g | Carbs: 190 g | Fat: 52 g**`, { kcal: 1650, protein: 98, carbs: 190, fat: 52 }],
  [`| Meal | Calories | Protein | Carbs | Fat |
|---|---|---|---|---|
| Breakfast | 320 | 38 g | 22 g | 7 g |
| Lunch | 600 | 22 g | 90 g | 18 g |
| **Total** | **1,420** | **95 g** | **160 g** | **45 g** |`, { kcal: 1420, protein: 95, carbs: 160, fat: 45 }],
  ['1,770 - 2k cals kcal 76g protein 236g carbs 61g fat', { kcal: 1770, protein: 76, carbs: 236, fat: 61 }],
  ['Protein 120g, carbs 200g, fat 50g', { kcal: 1730, protein: 120, carbs: 200, fat: 50 }],
  ['Estimated total ≈ 2,080 kcal — Protein ~122 g, Carbohydrates ~285 g, Fats ~57.5 g', { kcal: 2080, protein: 122, carbs: 285, fat: 57.5 }],
];
let ok = 0;
for (const [txt, want] of cases) {
  const got = P(txt);
  try { for (const k in want) assert.equal(got[k], want[k], k); ok++; }
  catch (e) { console.log('FAIL', JSON.stringify(txt).slice(0, 70), '\n  want', want, '\n  got ', got); }
}
assert.equal(P('no numbers here'), null);
console.log(`${ok}/${cases.length} macro formats`); if (ok !== cases.length) process.exit(1); console.log('MACROS OK');
