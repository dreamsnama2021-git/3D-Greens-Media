# Greens Media — Next.js site

The Greens Media agency website, built with **Next.js 15 (App Router) + React 19**.

## Run it

```bash
npm install
npm run dev      # development, http://localhost:3000
npm run build    # production build (every page is pre-rendered)
npm run start    # serve the production build
```

## How it is organised

| Path | What it holds |
| --- | --- |
| `app/layout.jsx` | Root layout: fonts, global CSS, the homepage scene (always mounted) |
| `app/page.jsx` | Homepage route (the scene itself lives in the layout) |
| `app/[slug]/page.jsx` | Every inner page (`/about`, `/contact` …) with its own title and description for Google |
| `app/globals.css` | All styles |
| `lib/data.js` | All content: pages, services, clients, team, testimonials, FAQs |
| `lib/home/engine.js` | Homepage 3D scene (card ring, glass coin, showreel, dust, spine / chess) |
| `lib/fx/` | Page motion, services showcase, production carousel, fluid mouse effect |
| `components/home/` | Homepage markup |
| `components/detail/` | Page shell (open / close animation, top bar, lightbox, work pop-up), banner, footer |
| `components/blocks/` | Page sections (intro, services, testimonials, client cubes, contact …) |
| `public/` | Images, videos and textures |

To change text, add a blog post, a client logo or a testimonial, edit `lib/data.js`.
