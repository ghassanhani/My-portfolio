// Builds photography/assets/ghassan-hani-capability-statement.pdf (A4) from photos.json.
//   node tools/photos/capability.mjs      (needs Playwright's Chromium)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const site = path.join(repo, 'photography');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const data = JSON.parse(fs.readFileSync(path.join(site, 'photos.json'), 'utf8'));
const ready = data.photos.filter((p) => p.w && !p.hidden && p.category !== 'about');
const pick = (c, n) => ready.filter((p) => p.category === c).sort((a, b) => (a.selected || 99) - (b.selected || 99) || a.order - b.order).slice(0, n);
const shots = [...pick('destinations', 2), ...pick('aerial', 2), ...pick('urban', 2)];
const img = (p) => pathToFileURL(path.join(site, `assets/img/${p.id}-1280.jpg`)).href;
const head = data.photos.find((p) => p.id === 'about-headshot' && p.w);
const portrait = pathToFileURL(head ? path.join(site, 'assets/img/about-headshot-640.jpg') : path.join(repo, 'assets/portrait.jpg')).href;

const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<style>
@page { size: A4; margin: 0; }
* { box-sizing: border-box; } body { margin: 0; font-family: Inter, sans-serif; color: #0A0D12; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.p { width: 210mm; height: 297mm; padding: 16mm; display: flex; flex-direction: column; gap: 9mm; page-break-after: always; overflow: hidden; }
.hero { height: 92mm; border-radius: 5mm; background: center/cover no-repeat; position: relative; }
h1 { font-size: 26pt; margin: 0; letter-spacing: -0.02em; font-weight: 600; } h2 { font-size: 11pt; margin: 0 0 3mm; color: #717680; font-weight: 500; }
p { margin: 0; font-size: 10.5pt; line-height: 1.55; color: #535862; } .lead { font-size: 13pt; color: #0A0D12; line-height: 1.45; }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 8mm; } .box { background: #F7F7F7; border-radius: 4mm; padding: 6mm; }
ul { margin: 0; padding-left: 4.5mm; font-size: 10.5pt; line-height: 1.7; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; flex: 1; } .grid div { border-radius: 3mm; background: center/cover no-repeat; position: relative; }
.grid span { position: absolute; left: 3mm; bottom: 3mm; font-size: 8pt; color: #fff; text-shadow: 0 1px 3px rgb(0 0 0 / 60%); }
.me { display: flex; gap: 6mm; align-items: center; } .me img { width: 22mm; height: 22mm; border-radius: 4mm; object-fit: cover; }
.foot { margin-top: auto; display: flex; justify-content: space-between; font-size: 9pt; color: #717680; border-top: 1px solid #E9EAEB; padding-top: 4mm; }
</style></head><body>
<section class="p">
  <div class="me"><img src="${portrait}"><div><h1>Ghassan Hani</h1><p>Photographer and filmmaker · Barcelona · Europe &amp; the Gulf</p></div></div>
  <div class="hero" style="background-image:url('${img(shots[0])}')"></div>
  <p class="lead">Commercial and destination photography and film for tourism boards, brands and agencies: landscapes and landmarks, licensed aerial work, brand campaigns and short-form video for social.</p>
  <div class="row">
    <div class="box"><h2>Services</h2><ul><li>Destination &amp; tourism content</li><li>Aerial (licensed drone)</li><li>Brand &amp; campaign photography</li><li>Short-form video for social</li></ul></div>
    <div class="box"><h2>Coverage &amp; gear</h2><ul><li>Based in Barcelona; Europe and the Gulf</li><li>Sony A7R IV</li><li>DJI Mini 4 Pro</li><li>DJI Osmo Nano</li></ul></div>
  </div>
  <div class="row">
    <div class="box"><h2>Recent locations</h2><p>Switzerland · Italy (Rome, Lazio, Dolomites, Venice) · Egypt · Germany · Barcelona and Catalonia</p></div>
    <div class="box"><h2>Selected project</h2><p>vivo × 500px: a 20-day field test of the vivo X500 Pro Max, covering Barcelona street, architecture and landmarks.</p></div>
  </div>
  <div class="foot"><span>gsanhani.com/photography</span><span>ghassanhani0@gmail.com · +34 617 309 488</span></div>
</section>
<section class="p">
  <h2 style="margin:0">Selected work</h2>
  <div class="grid">${shots.slice(0, 6).map((p) => `<div style="background-image:url('${img(p)}')"><span>${p.title} · ${p.location}</span></div>`).join('')}</div>
  <div class="box"><h2>Delivery</h2><p>Graded stills at full resolution plus web sizes; vertical and horizontal video edits for each channel; usage agreed per project.</p></div>
  <div class="foot"><span>Ghassan Hani · Photography</span><span>gsanhani.com/photography/contact</span></div>
</section></body></html>`;

const tmp = path.join(here, '.capability.html');
fs.writeFileSync(tmp, html);
const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
const page = await b.newPage();
await page.goto(pathToFileURL(tmp).href, { waitUntil: 'networkidle' });
await page.pdf({ path: path.join(site, 'assets/ghassan-hani-capability-statement.pdf'), format: 'A4', printBackground: true });
await b.close(); fs.unlinkSync(tmp);
console.log('wrote photography/assets/ghassan-hani-capability-statement.pdf');
