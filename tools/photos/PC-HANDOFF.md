# Photography section: finish on the PC

The site at `/photography` is built and live. The Pexels photos are processed.
What is left needs the originals on this PC: the Desktop photos, the drone
stills and the two edited films. Paste the prompt below into Claude Code on the PC.

---

Finish the photography section of my portfolio. The site is already built; you only
process files that exist on this PC.

1. Clone `ghassanhani/My-portfolio`, check out branch
   `claude/hover-state-inconsistency-wlgltg` (pushing to it deploys gsanhani.com),
   then `cd tools/photos && npm install`.
2. Photos. The source root is my Desktop folder (it holds `vivo/`, `Photos/`,
   `Drone/`, `Drone montserra/`). Run
   `node tools/photos/build.mjs "<Desktop path>"`. It builds every id in
   `tools/photos/sources.json` whose file exists, strips all metadata (GPS too),
   writes AVIF/WebP/JPEG at 640/1280/2560 and regenerates the pages.
   - HEIC: sharp can't read `Photos/Lightroom/IMG_0431.HEIC`. Export it to JPEG
     next to the original and point `dst-alley` in sources.json at the JPEG.
   - `urb-tibidabo` crops 8% off the bottom to remove the vivo watermark strip.
     Open the built `photography/assets/img/urb-tibidabo-1280.jpg` and adjust
     `crop.bottom` until no strip is left, then rebuild with `--only urb-tibidabo --force`.
   - Check every vivo image you build for the watermark strip. None may show it
     (the vivo case study is the only page where it would be allowed).
   - Fill `location` where `photos.json` has a `todo` (dst-alley, aer-gulls), then
     remove the `todo`.
3. Add 4–6 aerial stills from `Drone/` (DJI_*.JPG): the Iseltwald castle
   peninsula, Venice Grand Canal/Rialto, Dolomites lakes. If only video exists,
   export frame grabs from the graded clips (not the flat/log raw clips) with
   ffmpeg. Add each as a new id in sources.json and photos.json (category
   `aerial`), then rebuild. Also add graded ground-level stills from the
   Dolomites and Venice trips to `destinations`.
   Keep each category page at 8–12 visible photos (set `hidden: true` on the rest)
   and order them so two near-identical frames are never next to each other.
4. Hero: `aer-lake-panorama` is flagged as the hero. If
   `vivo/Best_Picks/2_vivo/2-5/IMG_20261206_235901.jpg` (Bunkers sunset) has been
   re-exported without the watermark, it is a strong alternative.
5. Films. Encode both with ffmpeg into `photography/assets/video/`:
   - `Drone/Drone_Montage_9x16_noMusic.mp4` → `drone-montage-1080.mp4`
   - `Drone montserra/Montserrat_graded_v2.mp4` → `montserrat-1080.mp4`
   H.264, 1080 px wide (vertical), `-movflags +faststart`, no audio track if the
   source has none, plus a poster JPG at the same name with `-poster.jpg`.
   Cloudflare Pages refuses files over 25 MB, so each MP4 must stay under 24 MB:
   about 3 Mbit/s for the 60 s montage and 5.5 Mbit/s for the 32 s Montserrat
   film (two-pass). Do not commit the originals.
6. `node tools/photos/pages.mjs` and `node tools/photos/capability.mjs`
   (the PDF picks up the new photos), check the pages locally, then commit only
   `photography/` and `tools/photos/*.json` and push. Never commit RAW
   (ARW/DNG/CR3), Lightroom sidecars or the original videos.
