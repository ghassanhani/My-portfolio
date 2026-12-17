// Builds the web images for the photography section from the originals.
//
//   node tools/photos/build.mjs <source root> [--force] [--only id1,id2]
//
// For each id in sources.json whose file exists under <source root>, writes
// photography/assets/img/<id>-{640,1280,2560}.{avif,webp,jpg} (long edge),
// strips all metadata (including GPS), applies the optional crop, and stores
// the 2560 output's width and height in photography/photos.json.
// Files that are missing are skipped with a warning, so the PC and cloud runs
// can each fill in the photos they can reach. RAW files are refused.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const root = process.argv[2];
if (!root) { console.error('Usage: node tools/photos/build.mjs <source root> [--force] [--only a,b]'); process.exit(1); }
const force = process.argv.includes('--force');
const onlyArg = process.argv.indexOf('--only');
const only = onlyArg > -1 ? new Set(process.argv[onlyArg + 1].split(',')) : null;

const SIZES = [640, 1280, 2560];
const RAW = /\.(arw|dng|cr2|cr3|nef|raf|orf|rw2|xmp)$/i;
const out = path.join(repo, 'photography/assets/img');
fs.mkdirSync(out, { recursive: true });

const { sources } = JSON.parse(fs.readFileSync(path.join(here, 'sources.json'), 'utf8'));
const dataPath = path.join(repo, 'photography/photos.json');
const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
const byId = new Map(data.photos.map((p) => [p.id, p]));

let done = 0, skipped = 0;
for (const [id, s] of Object.entries(sources)) {
  if (only && !only.has(id)) continue;
  const src = path.join(root, s.src);
  if (RAW.test(src)) { console.warn(`refused RAW/sidecar: ${s.src}`); continue; }
  if (!fs.existsSync(src)) { skipped++; console.warn(`missing, skipped: ${id}  (${s.src})`); continue; }
  const entry = byId.get(id);
  if (!entry) { console.warn(`no entry in photos.json for ${id}`); continue; }
  const last = path.join(out, `${id}-2560.jpg`);
  if (!force && fs.existsSync(last) && entry.w) { continue; }

  // Upright the image and apply the crop on the full-size original.
  let base = sharp(src, { failOn: 'none' }).rotate();
  if (s.crop) {
    const { width, height } = await base.clone().toBuffer({ resolveWithObject: true }).then((r) => r.info);
    const c = { top: 0, right: 0, bottom: 0, left: 0, ...s.crop };
    const left = Math.round(width * c.left), top = Math.round(height * c.top);
    base = sharp(await base.toBuffer()).extract({ left, top, width: Math.round(width * (1 - c.left - c.right)), height: Math.round(height * (1 - c.top - c.bottom)) });
  }
  const master = await base.toColourspace('srgb').toBuffer();
  for (const size of SIZES) {
    const img = () => sharp(master).resize({ width: size, height: size, fit: 'inside', withoutEnlargement: true });
    // sharp drops EXIF, XMP and GPS unless withMetadata() is called, so nothing location-related is written.
    await img().avif({ quality: 52, effort: 4 }).toFile(path.join(out, `${id}-${size}.avif`));
    await img().webp({ quality: 78 }).toFile(path.join(out, `${id}-${size}.webp`));
    const info = await img().jpeg({ quality: 80, mozjpeg: true, progressive: true }).toFile(path.join(out, `${id}-${size}.jpg`));
    if (size === 2560) { entry.w = info.width; entry.h = info.height; }
  }
  done++; console.log(`built ${id}  ${entry.w}×${entry.h}`);
}
fs.writeFileSync(dataPath, JSON.stringify(data, null, 1) + '\n');
console.log(`\n${done} built, ${skipped} missing (fine if another machine holds them).`);

// Rebuild the pages so new photos show up.
await import('./pages.mjs');
