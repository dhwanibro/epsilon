import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('/opt/npm-tools/node_modules/playwright/index.js');
import { seed } from './seed.mjs';
const URL = 'http://localhost:5199/'; const OUT = '/tmp/claude-0/shots/';
const browser = await chromium.launch();
const errors = [];
const newPage = async (data) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, timezoneId: 'Asia/Kolkata' });
  if (data) await ctx.addInitScript((d) => { if (!localStorage.getItem('peak-demo-db')) localStorage.setItem('peak-demo-db', d); }, JSON.stringify(data));
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('dialog', (d) => d.accept());
  await page.route('**/api/ai', async (route) => {
    const body = JSON.parse(route.request().postData());
    if (body.task === 'food') return route.fulfill({ json: { items: [
      { name: 'Greek yogurt', qty: '200 g', kcal: 146, protein: 20, carbs: 8, fat: 4, confidence: 'high' },
      { name: 'Whey protein', qty: '1 scoop', kcal: 120, protein: 24, carbs: 3, fat: 1.5, confidence: 'high' },
      { name: 'Aloo paratha', qty: '1', kcal: 290, protein: 6, carbs: 40, fat: 12, confidence: 'low' } ], assumptions: ['Paratha with ~1 tsp ghee'] } });
    return route.fulfill({ json: { headline: 'Strength is holding well in your cut; protein is the gap.', tips: [{ title: 'Close the protein gap', detail: 'You average ~87g vs 122g. Add a second whey scoop post-workout.', category: 'nutrition' }, { title: 'Hip thrust ready to move', detail: 'Go to 115kg x 8 next Leg Day 1.', category: 'training' }], next_session: 'Push day: chase reps on lateral raises.' } });
  });
  return page;
};
const shot = (p, n) => p.screenshot({ path: OUT + n + '.png', fullPage: true });

// 1. Onboarding from scratch
let p = await newPage(null);
await p.goto(URL); await p.waitForSelector('text=Let\'s set you up');
await p.fill('input[placeholder="Your name"]', 'Venz'); await shot(p, '01-onboard'); await p.click('text=Continue');
await p.fill('input[placeholder="60"]', '61'); await p.fill('input[placeholder="165"]', '163'); await p.fill('input[placeholder="2005"]', '2005');
await shot(p, '02-onboard-body'); await p.click('text=Continue');
await p.fill('input[type=date]', '2026-10-23'); await p.click('text=Continue');
await shot(p, '03-onboard-split'); await p.click('text=Let\'s go');
await p.waitForSelector('text=Up next'); await shot(p, '04-today-fresh');
// start a session, log 2 sets
await p.click('button:has-text("Start")'); await p.waitForSelector('text=Hip Thrust');
await p.click('[aria-label="Log set 1"] >> nth=0'); await p.waitForTimeout(300);
await p.click('[aria-label="Log set 2"] >> nth=0'); await p.waitForTimeout(300);
await shot(p, '05-session');
await p.click('button:has-text("Finish")'); await p.click('button:text-is("8")'); await p.click('text=Save workout');
await p.waitForSelector('text=Leg Day 2'); await shot(p, '06-today-after');
await p.context().close();

// 2. Seeded account
p = await newPage(seed());
await p.goto(URL); await p.waitForSelector('text=Up next');
await shot(p, '10-today');
await p.click('button:has-text("Review")'); await p.waitForSelector('text=Close the protein gap'); await shot(p, '11-coach');
await p.click('nav >> text=Workouts'); await p.waitForTimeout(300); await shot(p, '12-train');
await p.click('nav >> text=Nutrition'); await p.waitForTimeout(300);
await p.click('button:has-text("Yogurt + whey bowl")'); await p.waitForTimeout(300);
await p.fill('textarea', '200g greek yogurt with a scoop of whey, 1 aloo paratha'); await p.click('text=Work out macros');
await p.waitForSelector('text=Check & save'); await shot(p, '13-food-preview');
await p.click('button:has-text("Save") >> nth=-1'); await p.waitForTimeout(400); await shot(p, '14-food');
await p.click('nav >> text=Calendar'); await p.waitForTimeout(500); await shot(p, '15-calendar');
await p.click('.grid-cols-7 button >> nth=3'); await p.waitForTimeout(500); await shot(p, '16-day');
await p.keyboard.press('Escape');
await p.click('nav >> text=Progress'); await p.waitForTimeout(1200); await shot(p, '17-progress');
await p.click('nav >> text=Home'); await p.click('text=Run / squash'); await p.click('.fixed button:has-text("Squash")'); await p.fill('.fixed input[inputmode=decimal] >> nth=0', '55'); await p.click('.fixed button:has-text("Save")'); await p.waitForTimeout(300);
await p.click('[aria-label=Settings] >> nth=0'); await p.waitForTimeout(300); await shot(p, '18-settings');
// strava import
const csv = 'Activity ID,Activity Date,Activity Name,Activity Type,Elapsed Time,Distance,Moving Time,Distance,Calories\n9001,"Nov 2, 2026, 1:00:00 AM",Morning Run,Run,1900,5.1,1800,5100,330\n9002,"Nov 1, 2026, 12:30:00 PM",Squash,Squash,3600,0,3500,0,400\n';
await p.setInputFiles('input[type=file]', { name: 'activities.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
await p.waitForSelector('text=Imported 2 new'); 
await p.setInputFiles('input[type=file]', { name: 'activities.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
await p.waitForSelector('text=Imported 0 new'); console.log('strava dedupe ok');
// edit split day
await p.click('text=Leg Day 1'); await p.waitForSelector('text=Edit day'); await shot(p, '19-day-editor'); await p.keyboard.press('Escape');
await p.click('[aria-label=Back]'); 
// desktop view
await p.setViewportSize({ width: 1280, height: 900 }); await p.click('nav >> text=Home'); await p.waitForTimeout(300); await shot(p, '20-desktop');
await browser.close();
console.log('ERRORS:', errors.length ? errors : 'none');
