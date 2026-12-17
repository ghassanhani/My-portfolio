// Writes every page of /photography from photography/photos.json, plus share images.
//   node tools/photos/pages.mjs
// Run it after editing photos.json (build.mjs runs it for you).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const site = path.join(repo, 'photography');
const BASE = '/photography';
const ORIGIN = 'https://gsanhani.com';
const EMAIL = 'ghassanhani0@gmail.com';
const WA = 'https://wa.me/34617309488';
const PEXELS = 'https://www.pexels.com/@ghassan-hani-709938/';
const PDF = `${BASE}/assets/ghassan-hani-capability-statement.pdf`;

const data = JSON.parse(fs.readFileSync(path.join(site, 'photos.json'), 'utf8'));
const ready = data.photos.filter((p) => p.w && p.h);
const visible = ready.filter((p) => !p.hidden);
const inCat = (c) => visible.filter((p) => p.category === c).sort((a, b) => a.order - b.order);
const byId = (id) => ready.find((p) => p.id === id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const exists = (rel) => fs.existsSync(path.join(site, rel));

const CATS = [
  { id: 'destinations', name: 'Destinations', tag: 'Travel & landscape', title: 'Destination & Tourism',
    intro: 'Places that make people want to go: landscapes, landmarks and the people who live there, for tourism boards, hotels and travel brands. Recent work across Switzerland, Italy, Egypt and Germany.' },
  { id: 'aerial', name: 'Aerial', tag: 'Drone stills & clips', title: 'Aerial',
    intro: 'Licensed drone stills and clips that show scale and context: lakes, coastlines, valleys and towns, from the Swiss Alps to Lazio. Delivered graded and ready for web, print and social.' },
  { id: 'urban', name: 'Urban', tag: 'Street & architecture', title: 'Urban, Street & Architecture',
    intro: 'Barcelona\'s streets, architecture and landmarks: murals, facades, crowds at sunset and quiet corners of the Gothic Quarter. Much of this set was shot on the vivo X500 Pro Max during a field test for 500px.' },
  { id: 'film', name: 'Film', tag: 'Edited drone films', title: 'Motion',
    intro: 'Edited drone films, cut vertical for social and graded for colour. Both play muted here; turn the sound on from the player.' },
];
const SERVICES = [
  ['Destination & tourism content', 'Landscapes, landmarks and local life for tourism boards, hotels and travel brands.'],
  ['Aerial (licensed drone)', 'Drone stills and clips that show scale and context, delivered graded.'],
  ['Brand & campaign photography', 'Campaign and brand imagery planned around your brief and channels.'],
  ['Short-form video for social', 'Vertical edits for Reels, TikTok and Shorts, cut and graded for each channel.'],
];

// <picture> with AVIF/WebP and a JPEG fallback; width/height stop layout shift.
function picture(p, { sizes = '(max-width: 760px) 100vw, 33vw', eager = false, cls = '' } = {}) {
  const set = (ext) => [640, 1280, 2560].map((s) => `${BASE}/assets/img/${p.id}-${s}.${ext} ${s}w`).join(', ');
  return `<picture${cls ? ` class="${cls}"` : ''}><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">` +
    `<img src="${BASE}/assets/img/${p.id}-1280.jpg" srcset="${set('jpg')}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(p.title)}, ${esc(p.location)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></picture>`;
}
function gallery(list, opts = {}) {
  return `<div class="masonry">${list.map((p, n) => `<figure><button type="button" class="tile" data-full="${BASE}/assets/img/${p.id}-2560.jpg" data-srcset="${[1280, 2560].map((s) => `${BASE}/assets/img/${p.id}-${s}.jpg ${s}w`).join(', ')}" data-title="${esc(p.title)}" data-loc="${esc(p.location)}" aria-label="Open ${esc(p.title)}">` +
    picture(p, { eager: opts.eagerFirst && n < 3 }) + `</button><figcaption><b>${esc(p.title)}</b><span>${esc(p.location)}</span></figcaption></figure>`).join('')}</div>`;
}

function layout({ slug, title, desc, og, body, current, preload }) {
  const url = `${ORIGIN}${BASE}${slug ? '/' + slug : ''}`;
  const nav = [['destinations', 'Destinations'], ['aerial', 'Aerial'], ['urban', 'Urban'], ['film', 'Film'], ['about', 'About']]
    .map(([s, n]) => `<a href="${BASE}/${s}"${current === s ? ' aria-current="page"' : ''}>${n}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${ORIGIN}${og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/portrait.jpg">
${preload || ''}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${BASE}/photo.css">
</head>
<body>
<header class="ph-top"><div class="wrap">
  <a class="brand" href="${BASE}">Ghassan Hani <span>Photography</span></a>
  <button type="button" class="menu-btn" aria-expanded="false" aria-controls="ph-nav">Menu</button>
  <nav class="ph-nav" id="ph-nav" aria-label="Photography">${nav}<a class="cta" href="${BASE}/contact"${current === 'contact' ? ' aria-current="page"' : ''}>Contact</a></nav>
</div></header>
<main>
${body}
</main>
<footer class="ph-foot"><div class="wrap">
  <span>© 2026 Ghassan Hani · Barcelona · Europe &amp; the Gulf</span>
  <nav aria-label="More"><!--email_off--><a href="mailto:${EMAIL}">${EMAIL}</a><!--/email_off--><a href="${WA}" target="_blank" rel="noopener">WhatsApp</a><a href="${PEXELS}" target="_blank" rel="noopener">Also on Pexels</a><a href="/">Product design</a></nav>
</div></footer>
<script src="${BASE}/photo.js" defer></script>
</body>
</html>
`;
}

function write(rel, html) { const f = path.join(site, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, html); console.log('wrote', rel); }

// Share images: 1200×630 crops of a lead photo for each page.
async function og(name, p) {
  const out = `/assets/og/${name}.jpg`;
  if (!p) return `${BASE}/assets/og/home.jpg`;
  fs.mkdirSync(path.join(site, 'assets/og'), { recursive: true });
  await sharp(path.join(site, `assets/img/${p.id}-1280.jpg`)).resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(site, out));
  return BASE + out;
}

const video = (v, { id, autoplay = true } = {}) => exists(v.src)
  ? `<div class="phone"><video id="${id || v.id}" src="${BASE}/${v.src}"${exists(v.poster) ? ` poster="${BASE}/${v.poster}"` : ''} muted playsinline loop preload="metadata"${autoplay ? ' autoplay' : ''} width="${v.w}" height="${v.h}" aria-label="${esc(v.title)}"></video></div>`
  : `<div class="phone"><div class="poster">${esc(v.title)}<br>Film coming soon</div></div>`;

const hero = ready.find((p) => p.hero && !p.hidden) || byId('dst-paraglider');
const firstOf = (c) => inCat(c)[0];
const vivo = visible.filter((p) => (p.projects || []).includes('vivo-500px')).concat(ready.filter((p) => p.hidden && (p.projects || []).includes('vivo-500px'))).slice(0, 10);
const reel = data.videos.find((v) => v.featured) || data.videos[0];

// Landing
{
  let sel = ready.filter((p) => p.selected && !p.hidden).sort((a, b) => a.selected - b.selected);
  // Until every pick is built: keep at least 2 per category and 9 in total, from what is ready.
  for (const c of ['destinations', 'aerial', 'urban']) {
    for (const p of inCat(c)) { if (sel.filter((s) => s.category === c).length >= 2) break; if (!sel.includes(p)) sel.push(p); }
  }
  for (const p of visible.filter((p) => p.category !== 'about')) { if (sel.length >= 9) break; if (!sel.includes(p)) sel.push(p); }
  sel = sel.slice(0, 9);
  const heroSizes = '100vw';
  const preload = hero ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${[640, 1280, 2560].map((s) => `${BASE}/assets/img/${hero.id}-${s}.avif ${s}w`).join(', ')}" imagesizes="${heroSizes}" fetchpriority="high">\n` : '';
  const catCover = { destinations: firstOf('destinations'), aerial: firstOf('aerial'), urban: firstOf('urban'), film: byId('aer-green-valley') || firstOf('aerial') };
  const counts = { destinations: inCat('destinations').length, aerial: inCat('aerial').length, urban: inCat('urban').length, film: data.videos.length };
  const vivoShots = vivo.slice(0, 3);
  const body = `
<section class="hero">${hero ? picture(hero, { sizes: heroSizes, eager: true }) : ''}
  <div class="wrap"><h1 class="rise">Commercial &amp; destination photographer and filmmaker — Barcelona, working across Europe &amp; the Gulf.</h1>${hero ? `<span class="credit">${esc(hero.title)} · ${esc(hero.location)}</span>` : ''}</div>
</section>
<div class="wrap">
  <section class="section"><div class="section-head"><h2>Selected work</h2><a href="${BASE}/destinations">See all →</a></div>${gallery(sel)}</section>
  <section class="section"><div class="section-head"><h2>Categories</h2></div><div class="cats">${CATS.map((c) => `<a class="cat" href="${BASE}/${c.id}">${catCover[c.id] ? picture(catCover[c.id], { sizes: '(max-width: 860px) 50vw, 25vw' }) : ''}<span><b>${c.name}</b><small>${c.tag} · ${counts[c.id]} ${c.id === 'film' ? 'films' : 'photos'}</small></span></a>`).join('')}</div></section>
  <section class="section"><div class="section-head"><h2>Featured project</h2></div>
    <a class="feature" href="${BASE}/projects/vivo-500px">
      <div class="shots">${vivoShots.length ? vivoShots.map((p) => picture(p, { sizes: '20vw' })).join('') : ['urb-glass-tower', 'urb-novotel', 'urb-geometric'].map(byId).filter(Boolean).map((p) => picture(p, { sizes: '20vw' })).join('')}</div>
      <div><p class="eyebrow">Case study · 20-day field test</p><h3>vivo × 500px</h3><p>Barcelona street, architecture and landmarks, shot on the vivo X500 Pro Max and published on 500px and Instagram.</p><span class="more">Read the case study →</span></div>
    </a></section>
  <section class="section reel">${video(reel, { id: 'reel' })}
    <div><p class="eyebrow">Drone reel · ${reel.duration} s</p><h2 style="font-size:30px;font-weight:600;margin:8px 0 12px">${esc(reel.title)}</h2><p class="prose" style="margin:0">Licensed drone work from the Alps, the Dolomites and Venice, cut vertical for social.</p>${exists(reel.src) ? '<button type="button" class="sound" data-sound="reel">Play with sound</button>' : ''}<p style="margin-top:16px"><a href="${BASE}/film">All films →</a></p></div>
  </section>
  <section class="section"><div class="section-head"><h2>Services</h2></div><div class="services">${SERVICES.map(([t, d]) => `<div class="service"><b>${t}</b><span>${d}</span></div>`).join('')}</div></section>
  <section class="section"><div class="band"><div><h2>Planning a shoot or a campaign?</h2><p>Tell me the place, the dates and what the images are for.</p></div><div class="btns"><a class="btn light" href="${BASE}/contact">Start an enquiry</a><a class="btn ghost" href="${PDF}" download>Download capability statement (PDF)</a></div></div></section>
</div>`;
  write('index.html', layout({ slug: '', title: 'Ghassan Hani — Commercial & destination photographer and filmmaker', desc: 'Commercial and destination photographer and filmmaker in Barcelona, working across Europe and the Gulf. Destination, aerial, urban and short-form video.', og: await og('home', hero), body, preload }));
}

// Category pages
for (const c of CATS.filter((c) => c.id !== 'film')) {
  const list = inCat(c.id);
  const body = `<div class="wrap"><header class="page-head"><p class="eyebrow">${c.tag}</p><h1>${c.title}</h1><p>${c.intro}</p></header>
${list.length ? gallery(list, { eagerFirst: true }) : '<p class="note">Photos are being added.</p>'}
<section class="section"><div class="band"><div><h2>Need ${c.id === 'aerial' ? 'aerial work' : c.id === 'urban' ? 'city and architecture images' : 'destination content'}?</h2><p>Available across Europe and the Gulf.</p></div><div class="btns"><a class="btn light" href="${BASE}/contact">Start an enquiry</a></div></div></section></div>`;
  write(`${c.id}/index.html`, layout({ slug: c.id, current: c.id, title: `${c.title} — Ghassan Hani Photography`, desc: c.intro, og: await og(c.id, list[0]), body }));
}

// Film
{
  const body = `<div class="wrap"><header class="page-head"><p class="eyebrow">Edited drone films</p><h1>Motion</h1><p>${CATS[3].intro}</p></header>
<div class="films">${data.videos.map((v) => `<figure>${video(v)}<figcaption><b>${esc(v.title)}</b><span>${esc(v.location)} · ${v.duration} s · vertical</span></figcaption>${exists(v.src) ? `<button type="button" class="sound" data-sound="${v.id}">Play with sound</button>` : ''}</figure>`).join('')}</div>
<section class="section"><div class="band"><div><h2>Short-form video for your channels</h2><p>Vertical edits for Reels, TikTok and Shorts.</p></div><div class="btns"><a class="btn light" href="${BASE}/contact">Start an enquiry</a></div></div></section></div>`;
  write('film/index.html', layout({ slug: 'film', current: 'film', title: 'Motion — Ghassan Hani Photography', desc: 'Edited drone films from Switzerland, the Dolomites, Venice and Montserrat, cut vertical for social.', og: await og('film', byId('aer-green-valley') || firstOf('aerial')), body }));
}

// vivo × 500px
{
  const body = `<div class="wrap"><header class="page-head"><p class="eyebrow">Case study · vivo × 500px</p><h1>20 days in Barcelona with the vivo X500 Pro Max</h1><p>A field test of the vivo X500 Pro Max for 500px, covering Barcelona street, architecture and landmarks.</p></header>
<div class="facts" style="margin-top:0;grid-template-columns:repeat(3,minmax(0,1fr))">
  <div><h3>Brief</h3><p style="margin:0;font-size:15px;line-height:24px">Put the phone through 20 days of real work in Barcelona and publish the results on 500px and Instagram.</p></div>
  <div><h3>Approach</h3><p style="margin:0;font-size:15px;line-height:24px">Plan around light rather than a shot list: clear mornings for facades and landmarks, afternoons for street life and murals, sunset and blue hour from the Bunkers and Barceloneta.</p></div>
  <div><h3>Output</h3><p style="margin:0;font-size:15px;line-height:24px">A Barcelona series of street, architecture and landmark images, published on 500px and Instagram.</p></div>
</div>
<p class="prose" style="margin-top:28px"><b style="color:var(--ink);font-weight:500">What the phone handled well:</b> the zoom range, from wide street scenes to tight details across the street, and low light at dusk.</p>
<section class="section">${vivo.length ? gallery(vivo, { eagerFirst: true }) : '<p class="note">The series is being added.</p>'}</section></div>`;
  write('projects/vivo-500px/index.html', layout({ slug: 'projects/vivo-500px', title: 'vivo × 500px case study — Ghassan Hani Photography', desc: 'A 20-day field test of the vivo X500 Pro Max for 500px: Barcelona street, architecture and landmarks.', og: await og('vivo-500px', vivo[0] || firstOf('urban')), body }));
}

// About
{
  const head = byId('about-headshot');
  const body = `<div class="wrap"><header class="page-head"><p class="eyebrow">About</p><h1>Ghassan Hani</h1></header>
<div class="split">
  ${head ? picture(head, { sizes: '(max-width: 860px) 100vw, 40vw', eager: true, cls: '' }).replace('<img ', '<img class="headshot" ') : `<img class="headshot" src="/assets/portrait.jpg" alt="Ghassan Hani" width="252" height="256">`}
  <div>
    <div class="prose"><p>I'm a photographer and filmmaker based in Barcelona, working across Europe and the Gulf. I shoot destination and tourism content, licensed aerial work, brand and campaign photography, and short-form video for social.</p>
    <p>I'm also a senior product designer, which shapes how I work: a clear brief, an organised shoot and delivery that's ready to use on every channel.</p></div>
    <div class="facts">
      <div><h3>Services</h3><ul>${SERVICES.map(([t]) => `<li>${t}</li>`).join('')}</ul></div>
      <div><h3>Coverage</h3><ul><li>Based in Barcelona</li><li>Europe and the Gulf</li><li>Travel on request</li></ul></div>
      <div><h3>Gear</h3><ul><li>Sony A7R IV</li><li>DJI Mini 4 Pro</li><li>DJI Osmo Nano</li></ul></div>
      <div><h3>Selected projects</h3><ul><li><a href="${BASE}/projects/vivo-500px">vivo × 500px field test</a></li></ul></div>
    </div>
    <div class="btns" style="margin-top:24px"><a class="btn dark" href="${PDF}" download>Download capability statement (PDF)</a><a class="btn outline" href="${PEXELS}" target="_blank" rel="noopener">Also on Pexels</a></div>
  </div>
</div></div>`;
  write('about/index.html', layout({ slug: 'about', current: 'about', title: 'About — Ghassan Hani Photography', desc: 'Photographer and filmmaker in Barcelona, working across Europe and the Gulf. Services, coverage, gear and capability statement.', og: await og('about', hero), body }));
}

// Contact
{
  const body = `<div class="wrap"><header class="page-head"><p class="eyebrow">Contact</p><h1>Start an enquiry</h1><p>Tell me about the project and I'll reply within two working days.</p></header>
<div class="split contact-split">
  <form class="enquiry" id="enquiry">
    <label>Name<input name="name" autocomplete="name" required></label>
    <label>Company<input name="company" autocomplete="organization"></label>
    <label>Project type<select name="type" required><option value="">Choose one</option><option>Destination &amp; tourism content</option><option>Aerial (drone)</option><option>Brand &amp; campaign photography</option><option>Short-form video for social</option><option>Other</option></select></label>
    <label>Dates<input name="dates" placeholder="e.g. 10–14 March 2027"></label>
    <label>Location<input name="location" placeholder="City, country"></label>
    <label>Budget range<select name="budget"><option value="">Choose one</option><option>Under €2,000</option><option>€2,000–5,000</option><option>€5,000–10,000</option><option>€10,000+</option><option>Not sure yet</option></select></label>
    <label class="full">Message<textarea name="message" required placeholder="What the images or films are for, where they'll be used, and anything else I should know."></textarea></label>
    <div class="full btns"><button class="btn dark" type="submit">Send by email</button><button class="btn outline" type="button" id="send-wa">Send on WhatsApp</button></div>
  </form>
  <aside class="direct">
    <b>Or write directly</b>
    <span>Email: <!--email_off--><a href="mailto:${EMAIL}">${EMAIL}</a><!--/email_off--></span>
    <span>WhatsApp: <a href="${WA}" target="_blank" rel="noopener">+34 617 309 488</a></span>
    <span>Based in Barcelona · Europe &amp; the Gulf</span>
    <a href="${PDF}" download>Download capability statement (PDF)</a>
  </aside>
</div></div>
<script>
(function () {
  var f = document.getElementById('enquiry');
  function text() {
    var d = new FormData(f), L = ['Name', 'Company', 'Project type', 'Dates', 'Location', 'Budget range'], K = ['name', 'company', 'type', 'dates', 'location', 'budget'];
    return K.map(function (k, i) { return L[i] + ': ' + (d.get(k) || '-'); }).join('\\n') + '\\n\\n' + (d.get('message') || '');
  }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); if (!f.reportValidity()) return;
    var subject = 'Photography enquiry: ' + (new FormData(f).get('type') || '') + ' (' + (new FormData(f).get('name') || '') + ')';
    location.href = 'mailto:${EMAIL}?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text());
  });
  document.getElementById('send-wa').addEventListener('click', function () {
    if (!f.reportValidity()) return;
    window.open('${WA}?text=' + encodeURIComponent('Photography enquiry\\n\\n' + text()), '_blank', 'noopener');
  });
})();
</script>`;
  write('contact/index.html', layout({ slug: 'contact', current: 'contact', title: 'Contact — Ghassan Hani Photography', desc: 'Enquire about destination, aerial, brand and short-form video work. Barcelona, Europe and the Gulf.', og: await og('contact', hero), body }));
}
