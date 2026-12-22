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
  { id: 'urban', name: 'Urban', tag: 'Street & architecture', title: 'Urban, Street & Architecture',
    intro: 'Barcelona\'s streets, architecture and landmarks: murals, facades, crowds at sunset and quiet corners of the Gothic Quarter. Much of this set was shot on the vivo X500 Pro Max during a field test for 500px.' },
];
const HAS_FILM = data.videos.length > 0;
const FILM = { id: 'film', name: 'Film', tag: 'Short films', intro: 'Short films from Montserrat, Lake Brienz and the Dolomites. They play muted here; turn the sound on from each film.' };
const SERVICES = [
  ['Destination & tourism content', 'Landscapes, landmarks and local life for tourism boards, hotels and travel brands.'],
  ['Brand & campaign photography', 'Campaign and brand imagery planned around your brief and channels.'],
  ['Short-form video for social', 'Vertical edits for Reels, TikTok and Shorts, cut and graded for each channel.'],
];

// <picture> with AVIF/WebP and a JPEG fallback; width/height stop layout shift.
function picture(p, { sizes = '(max-width: 760px) 100vw, 33vw', eager = false, cls = '', load = '' } = {}) {
  const set = (ext) => [640, 1280, 2560].map((s) => `${BASE}/assets/img/${p.id}-${s}.${ext} ${s}w`).join(', ');
  return `<picture${cls ? ` class="${cls}"` : ''}><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}">` +
    `<img src="${BASE}/assets/img/${p.id}-1280.jpg" srcset="${set('jpg')}" sizes="${sizes}" width="${p.w}" height="${p.h}" alt="${esc(p.title)}, ${esc(p.location)}"${eager ? ' fetchpriority="high"' : load ? ` loading="${load}"` : ' loading="lazy"'} decoding="async"></picture>`;
}
function gallery(list, opts = {}) {
  return `<div class="masonry">${list.map((p, n) => `<figure><button type="button" class="tile" data-full="${BASE}/assets/img/${p.id}-2560.jpg" data-srcset="${[1280, 2560].map((s) => `${BASE}/assets/img/${p.id}-${s}.jpg ${s}w`).join(', ')}" data-title="${esc(p.title)}" data-loc="${esc(p.location)}" aria-label="Open ${esc(p.title)}">` +
    picture(p, { eager: opts.eagerFirst && n < 3 }) + `</button><figcaption><b>${esc(p.title)}</b><span>${esc(p.location)}</span></figcaption></figure>`).join('')}</div>`;
}

function layout({ slug, title, desc, og, body, current, preload, intro }) {
  const url = `${ORIGIN}${BASE}${slug ? '/' + slug : ''}`;
  const nav = [['destinations', 'Destinations'], ['urban', 'Urban'], ...(HAS_FILM ? [['film', 'Film']] : []), ['projects/vivo-500px', 'vivo × 500px'], ['about', 'About']]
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
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${BASE}/photo.css">
</head>
<body>
${intro || ''}<header class="ph-top pad${slug ? ' solid' : ' over'}">
  <a class="brand" href="${BASE}">Ghassan Hani<sup>PHOTO</sup></a>
  <button type="button" class="menu-btn label" aria-expanded="false" aria-controls="ph-nav">Menu</button>
  <nav class="ph-nav label" id="ph-nav" aria-label="Photography">${nav}<a class="cta" href="${BASE}/contact"${current === 'contact' ? ' aria-current="page"' : ''}>Contact</a></nav>
</header>
<main>
${body}
</main>
<footer class="ph-foot">
  <div class="cols label"><span>© 2026 · Barcelona · Europe &amp; the Gulf</span>
  <nav aria-label="More"><!--email_off--><a href="mailto:${EMAIL}">${EMAIL}</a><!--/email_off--><a href="${WA}" target="_blank" rel="noopener">WhatsApp</a><a href="${PEXELS}" target="_blank" rel="noopener">Also on Pexels</a><a href="/">Product design</a></nav></div>
  <p class="mark" aria-hidden="true">Ghassan Hani</p>
</footer>
<script src="${BASE}/photo.js" defer></script>
</body>
</html>
`;
}

function head({ top, title, n, line, intro }) {
  return `<header class="head pad"><div class="top label"><span>${top[0]}</span><span>${top[1]}</span></div><h1 class="big">${title}</h1>
<div class="row"><span class="idx">${n}</span><p>${intro}</p></div></header>`;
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

// Films play in a plain frame at their own shape; muted autoplay loop, sound on request.
const video = (v, { id, autoplay = true } = {}) => exists(v.src)
  ? `<div class="frame" style="aspect-ratio:${v.w} / ${v.h}"><video id="${id || v.id}" src="${BASE}/${v.src}"${exists(v.poster) ? ` poster="${BASE}/${v.poster}"` : ''} muted playsinline loop preload="metadata"${autoplay ? ' autoplay' : ''} width="${v.w}" height="${v.h}" aria-label="${esc(v.title)}"></video></div>`
  : `<div class="frame" style="aspect-ratio:16 / 9"><div class="poster">${esc(v.title)}<br>Film coming soon</div></div>`;

const hero = ready.find((p) => p.hero && !p.hidden && p.category !== 'aerial') || byId('urb-barceloneta-dusk') || byId('dst-paraglider');
const firstOf = (c) => inCat(c)[0];
const vivo = visible.filter((p) => (p.projects || []).includes('vivo-500px')).concat(ready.filter((p) => p.hidden && (p.projects || []).includes('vivo-500px'))).slice(0, 10);
const reel = data.videos.find((v) => v.featured) || data.videos[0];
const poster = (v) => exists(v.poster) ? `<img src="${BASE}/${v.poster}" alt="${esc(v.title)}" loading="lazy" width="${v.w}" height="${v.h}">` : '';

// Landing
{
  const spreadIds = ['urb-barceloneta-dusk', 'dst-pyramids'];
  let sel = ready.filter((p) => p.selected && p.category !== 'aerial' && !spreadIds.includes(p.id)).sort((a, b) => a.selected - b.selected);
  // Until every pick is built: keep at least 2 per category and 9 in total, from what is ready.
  for (const c of ['destinations', 'urban']) {
    for (const p of inCat(c)) { if (sel.filter((s) => s.category === c).length >= 2) break; if (!sel.includes(p) && !spreadIds.includes(p.id)) sel.push(p); }
  }
  for (const p of visible.filter((p) => p.category !== 'about' && p.category !== 'aerial')) { if (sel.length >= 9) break; if (!sel.includes(p) && !spreadIds.includes(p.id)) sel.push(p); }
  sel = sel.slice(0, Math.max(9, ready.filter((p) => p.selected).length));
  const heroSizes = '100vw';
  const preload = hero ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${[640, 1280, 2560].map((s) => `${BASE}/assets/img/${hero.id}-${s}.avif ${s}w`).join(', ')}" imagesizes="${heroSizes}" fetchpriority="high">\n` : '';
  const catCover = { destinations: firstOf('destinations'), urban: firstOf('urban') };
  const counts = { destinations: inCat('destinations').length, urban: inCat('urban').length };
  // Two different scenes for the vivo spread: a wide landmark and a vertical street shot.
  const vivoShots = [byId('urb-barceloneta-dusk') || vivo[0], byId('dst-pyramids') || byId('dst-rider-pyramid')].filter(Boolean);
  // Mosaic: every visible photo, dealt into three columns; each column is doubled so it loops.
  const pool = ready.filter((p) => p.category !== 'about' && p.category !== 'aerial');
  const cols = [[], [], []]; pool.forEach((p, n) => cols[n % 3].push(p));
  const mosaicImg = (p, eager) => picture(p, { sizes: '(max-width: 900px) 33vw, 18vw', eager, load: 'eager' });
  const mosaic = cols.map((c, ci) => `<div class="col">${c.map((p, n) => mosaicImg(p, n < 2)).join('')}${c.map((p) => mosaicImg(p, false)).join('')}${c.map((p) => mosaicImg(p, false)).join('')}</div>`).join('');
  const peek = (c) => c === 'film' ? (reel && poster(reel) ? `<span class="peek">${poster(reel)}</span>` : '') : catCover[c] ? `<span class="peek">${picture(catCover[c], { sizes: '260px' })}</span>` : '';
  const body = `
<section class="hero">
  <div class="hero-left">
    <div><h1>Ghassan<em>Hani</em></h1><p class="tag">Commercial &amp; destination photographer and filmmaker — Barcelona, working across Europe &amp; the Gulf.</p></div>
    <div class="hero-meta label"><span>Photography &amp; film</span><span>Barcelona</span><a href="${BASE}/contact" style="text-decoration:none">Enquire →</a></div>
  </div>
  <div class="mosaic" aria-label="Selected photographs">${mosaic}</div>
</section>

<section class="sec pad" aria-labelledby="work-h">
  <ol class="index">${[...CATS, ...(HAS_FILM ? [FILM] : [])].map((c, n) => `<li><a href="${BASE}/${c.id}"><span class="n idx">/0${n + 1}</span><span class="t big">${c.name}</span><span class="c label">${c.tag} · ${c.id === 'film' ? `${data.videos.length} films` : `${counts[c.id]} photos`}</span>${peek(c.id)}</a></li>`).join('')}</ol>
  <h2 id="work-h" class="label" style="color:var(--muted);margin:18px 0 0">Index of work</h2>
</section>

<section class="pad" aria-label="Featured project">
  <a class="spread rv" href="${BASE}/projects/vivo-500px">
    <div class="a">
      <div class="label" style="display:flex;justify-content:space-between;color:var(--muted)"><span>Featured project</span><span>Case study</span></div>
      <h2 class="big">vivo × 500px</h2>
      <div class="ph">${vivoShots[0] ? picture(vivoShots[0], { sizes: '(max-width: 900px) 100vw, 60vw' }) : ''}</div>
      <div class="foot"><span class="big idx">/20 days</span><span class="pill label">Read the case study →</span></div>
    </div>
    <div class="b">${vivoShots[1] ? picture(vivoShots[1], { sizes: '(max-width: 900px) 100vw, 40vw' }) : ''}<span class="over big">${vivoShots[1] ? esc(vivoShots[1].location.replace(', ', ' / ')) : ''}</span></div>
  </a>
</section>

<section class="sec pad" aria-labelledby="sel-h">
  <div class="sec-head"><h2 id="sel-h" class="big">Selected</h2><span class="label">${sel.length} photographs</span></div>
  ${gallery(sel)}
</section>

${HAS_FILM ? `<section class="sec pad dark" aria-label="Film">
  <div class="sec-head" style="border-color:rgb(255 255 255 / 14%)"><h2 class="big">Film</h2><span class="label" style="color:var(--faint)">${data.videos.length} short films</span></div>
  ${video(reel, { id: 'reel' })}
  <div class="reel-meta"><span><b class="serif">${esc(reel.title)}</b> <span class="label" style="color:var(--faint)">${esc(reel.location)}</span></span><span class="btns">${exists(reel.src) ? '<button type="button" class="sound label" data-sound="reel">Play with sound</button>' : ''}<a class="sound label" href="${BASE}/film" style="text-decoration:none">All films →</a></span></div>
</section>` : ''}
<section class="sec pad" aria-labelledby="svc-h">
  <div class="sec-head"><h2 id="svc-h" class="big">Services</h2><span class="label">For tourism boards, brands &amp; agencies</span></div>
  <ol class="services">${SERVICES.map(([t, d], n) => `<li class="rv"><span class="n idx">/0${n + 1}</span><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
</section>

<section class="sec pad cta-big" aria-label="Enquire">
  <p class="label" style="color:var(--muted)">Planning a shoot or a campaign?</p>
  <h2 class="big rv">Let's <em>work</em></h2>
  <div class="btns"><a class="btn fill label" href="${BASE}/contact">Start an enquiry</a><a class="btn label" href="${PDF}" download>Capability statement (PDF)</a></div>
</section>`;
  const intro = `<div class="intro" aria-hidden="true">${[0, 1, 2].map(() => `<div class="row"><div class="track">${'<span>Ghassan Hani</span>'.repeat(8)}</div></div>`).join('')}</div>
<script>try{if(sessionStorage.getItem('ph-intro')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('seen');else sessionStorage.setItem('ph-intro','1')}catch(e){}</script>`;
  write('index.html', layout({ slug: '', title: 'Ghassan Hani — Commercial & destination photographer and filmmaker', desc: 'Commercial and destination photographer and filmmaker in Barcelona, working across Europe and the Gulf. Destination, aerial, urban and short-form video.', og: await og('home', hero), body, intro }));
}

// Category pages
for (const c of CATS) {
  const list = inCat(c.id);
  const n = CATS.indexOf(c) + 1;
  const body = `${head({ top: [c.tag, `${list.length} photographs`], title: c.name, n: `/0${n}`, intro: c.intro })}
<section class="pad" style="padding-top:6px">${list.length ? gallery(list, { eagerFirst: true }) : '<p class="note">Photos are being added.</p>'}</section>
<section class="sec pad cta-big"><p class="label" style="color:var(--muted)">${c.id === 'urban' ? 'Need city and architecture images?' : 'Need destination content?'}</p><h2 class="big rv">Let's <em>work</em></h2><div class="btns"><a class="btn fill label" href="${BASE}/contact">Start an enquiry</a></div></section>`;
  write(`${c.id}/index.html`, layout({ slug: c.id, current: c.id, title: `${c.title} — Ghassan Hani Photography`, desc: c.intro, og: await og(c.id, list[0]), body }));
}

// Film (only when there are videos)
if (HAS_FILM) {
  const body = `${head({ top: [FILM.tag, `${data.videos.length} films`], title: 'Film', n: `/0${CATS.length + 1}`, intro: FILM.intro })}
<div class="films pad">${data.videos.map((v) => `<figure class="rv">${video(v)}<figcaption>${v.title ? `<b>${esc(v.title)}</b>` : ''}<span class="label">${[v.location, v.duration ? v.duration + ' s' : ''].filter(Boolean).map(esc).join(' · ')}</span></figcaption>${exists(v.src) ? `<button type="button" class="sound label" data-sound="${v.id}">Play with sound</button>` : ''}</figure>`).join('')}</div>
<section class="sec pad cta-big"><p class="label" style="color:var(--muted)">Short-form video for your channels</p><h2 class="big rv">Let's <em>work</em></h2><div class="btns"><a class="btn fill label" href="${BASE}/contact">Start an enquiry</a></div></section>`;
  write('film/index.html', layout({ slug: 'film', current: 'film', title: 'Film — Ghassan Hani', desc: FILM.intro, og: await og('home', hero), body }));
}

// vivo × 500px
{
  const body = `${head({ top: ['Case study', 'Barcelona · 20 days'], title: 'vivo × 500px', n: '/20 days', intro: 'A field test of the vivo X500 Pro Max for 500px, covering Barcelona street, architecture and landmarks.' })}
<div class="pad"><div class="facts" style="margin-top:0;border-top:0">
  <div><h3>Brief</h3><p>Put the phone through 20 days of real work in Barcelona and publish the results on 500px and Instagram.</p></div>
  <div><h3>Approach</h3><p>Plan around light rather than a shot list: clear mornings for facades and landmarks, afternoons for street life and murals, sunset and blue hour from the Bunkers and Barceloneta.</p></div>
</div></div>
<section class="pad" style="padding-top:6px">${vivo.length ? gallery(vivo, { eagerFirst: true }) : '<p class="note">The series is being added.</p>'}</section>`;
  write('projects/vivo-500px/index.html', layout({ slug: 'projects/vivo-500px', title: 'vivo × 500px case study — Ghassan Hani Photography', desc: 'A 20-day field test of the vivo X500 Pro Max for 500px: Barcelona street, architecture and landmarks.', og: await og('vivo-500px', vivo[0] || firstOf('urban')), body }));
}

// About
{
  const shot = byId('about-headshot');
  const headEl = head;
  const body = `${headEl({ top: ['About', 'Barcelona · Europe & the Gulf'], title: 'About', n: '/Ghassan Hani', intro: 'Photographer and filmmaker for tourism boards, brands and agencies.' })}
<div class="split pad">
  <img class="headshot" src="/assets/cv/portrait.jpg" alt="Ghassan Hani" width="440" height="432">
  <div>
    <div class="prose"><p>I'm a photographer and filmmaker based in Barcelona, working across Europe and the Gulf. I shoot destination and tourism content, brand and campaign photography, and short-form video for social.</p>
    <p>I'm also a senior product designer, which shapes how I work: a clear brief, an organised shoot and delivery that's ready to use on every channel.</p></div>
    <div class="facts">
      <div><h3>Services</h3><ul>${SERVICES.map(([t]) => `<li>${t}</li>`).join('')}</ul></div>
      <div><h3>Coverage</h3><ul><li>Based in Barcelona</li><li>Europe and the Gulf</li><li>Travel on request</li></ul></div>
      <div><h3>Languages</h3><ul><li>English</li><li>Arabic</li></ul></div>
      <div><h3>Gear</h3><ul><li>Sony A7R IV</li><li>DJI Osmo Nano</li></ul></div>
      <div><h3>Selected projects</h3><ul><li><a href="${BASE}/projects/vivo-500px">vivo × 500px field test</a></li></ul></div>
    </div>
    <div class="btns" style="margin-top:28px"><a class="btn fill label" href="${PDF}" download>Capability statement (PDF)</a><a class="btn label" href="${PEXELS}" target="_blank" rel="noopener">Also on Pexels</a></div>
  </div>
</div>`;
  write('about/index.html', layout({ slug: 'about', current: 'about', title: 'About — Ghassan Hani Photography', desc: 'Photographer and filmmaker in Barcelona, working across Europe and the Gulf. Services, coverage, gear and capability statement.', og: await og('about', hero), body }));
}

// Contact
{
  const body = `${head({ top: ['Contact', 'Reply within two working days'], title: 'Enquire', n: '/Start here', intro: 'Tell me about the project: the place, the dates and what the images or films are for.' })}
<div class="split contact-split pad">
  <form class="enquiry" id="enquiry">
    <label>Name<input name="name" autocomplete="name" required></label>
    <label>Company<input name="company" autocomplete="organization"></label>
    <label>Project type<select name="type" required><option value="">Choose one</option><option>Destination &amp; tourism content</option><option>Brand &amp; campaign photography</option><option>Short-form video for social</option><option>Other</option></select></label>
    <label>Dates<input name="dates" placeholder="e.g. 10–14 March 2027"></label>
    <label>Location<input name="location" placeholder="City, country"></label>
    <label>Budget range<select name="budget"><option value="">Choose one</option><option>Under €2,000</option><option>€2,000–5,000</option><option>€5,000–10,000</option><option>€10,000+</option><option>Not sure yet</option></select></label>
    <label class="full">Message<textarea name="message" required placeholder="What the images or films are for, where they'll be used, and anything else I should know."></textarea></label>
    <div class="full btns"><button class="btn fill label" type="submit">Send by email</button><button class="btn label" type="button" id="send-wa">Send on WhatsApp</button></div>
  </form>
  <aside class="direct">
    <span class="label">Or write directly</span>
    <span>Email: <!--email_off--><a href="mailto:${EMAIL}">${EMAIL}</a><!--/email_off--></span>
    <span>WhatsApp: <a href="${WA}" target="_blank" rel="noopener">+34 617 309 488</a></span>
    <span>Based in Barcelona · Europe &amp; the Gulf</span>
    <a href="${PDF}" download>Download capability statement (PDF)</a>
  </aside>
</div>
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
  write('contact/index.html', layout({ slug: 'contact', current: 'contact', title: 'Contact — Ghassan Hani Photography', desc: 'Enquire about destination, brand and short-form video work. Barcelona, Europe and the Gulf.', og: await og('contact', hero), body }));
}
