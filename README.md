# EMIACHE · Player One

Portfolio of Marco “Emiache” Higuita. React + Vite, Tailwind CSS v4, React Three Fiber, Framer Motion. Deploys on Vercel (`vercel.json` handles SPA routes and asset caching).

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
```

## Structure

```
src/
  pages/Home.tsx            hero (3D character) → fall → bio + falling tags → level select → bonus stages
  pages/Work.tsx            unified gallery for illustration, graphic, branding, 3D, motion
  pages/WorkProject.tsx     one template for every gallery project (+ lightbox)
  pages/Play.tsx            interactive projects index and router
  pages/play/*              case pages with context: Comuni, 3 Cordilleras, Nexos FC, Barro, web
  three/Character.tsx       ← SWAP POINT for the Blender character
  three/Dice.tsx            Comuni die (face mapping in FACES)
  data/work.ts, data/play.ts  all copy (EN/ES), roles, years, tools
  lib/i18n.tsx              EN default, /es prefix for Spanish
  lib/prefs.tsx             color themes + sound
public/
  work/<project>/*.webp     optimized images (1800 px + 640 px thumbs)
```

## Swapping in the 3D character

1. Export from Blender as `.glb` with clips named `idle`, `fall`, `impact` (root motion in place).
2. Put it in `public/models/` and set `CHARACTER_GLB` in `src/three/Character.tsx`.
3. The scroll scrubs `fall`; `impact` plays once when it lands.

## Pending content

- Full videos on YouTube/Vimeo → set `video.url` in `data/work.ts` (only 6 s previews live in the repo).
- Barro `.apk` link → `APK_URL` in `pages/play/Barro.tsx`.
- Contact email and Instagram / Behance / LinkedIn URLs → `data/play.ts`.
- Review years, clients and tools in `data/work.ts`; some are best guesses.
