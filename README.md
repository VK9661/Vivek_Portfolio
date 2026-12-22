# Vivek Kumar: portfolio

Live: https://vivek-portfolio-beta-eight.vercel.app

Plain HTML, CSS and JavaScript (ES modules). No build step. Lenis and GSAP (ScrollTrigger, SplitText, CustomEase, Flip) load from jsDelivr, with the Anybody font for the Home headline; the other fonts (Clash Display, Satoshi) load from Fontshare. Every push to `main` deploys to Vercel.

## Map

```
index.html            Home: reacting headline on flux lines, statement, showreel, work gallery on an arc, What I do, about teaser
works.html            Every project: one row of cards that moves with the scroll, plus category filters (js/works-row.js)
about.html            Bio, experience, education, tools
services.html         Six services (a hand of coloured cards with 3D stickers; they stack while scrolling on phones), process (horizontal), capabilities, FAQ
contact.html          Email, copy button, email-draft form, downloads, links
404.html              Not-found page (has <base href="/"> so it works at any path)
work.html             Old address of Works; redirects to works.html
project.html          Project page template (project.html?id=<id> also works; noindex)
project-<id>.html     One page per project, generated from project.html (do not edit by hand)

assets/
  css/v4.css          The whole stylesheet
  js/data.js          ALL project content and contact links. Start here to change content.
  js/core.js          Shared by every page: top bar, menu, footer, page transitions, smooth scroll, reveals, title letter roll, cursor
  js/home.js          Home only (flux.js: lines, pressure.js: headline, gallery.js: work on an arc; What I do: service names with 3D clips from assets/video/3d, opened by hover with a mouse and by themselves on touch screens)
  js/pages.js         Works, project, about, services, contact and 404 pages
  img/covers/<id>     Project cover images
  img/gallery/<id>/   Project boards (01.webp to 04.webp)
  img/share/          Link-preview images: portfolio.jpg and <id>.jpg
  img/me/             Portraits
  icons/              Favicons, home-screen and app icons (favicon.ico is also at the root; site.webmanifest lists them)
  cv/                 The downloadable CV (web copy, without the phone number) and portfolio PDF

tools/                Not deployed (see .vercelignore)
  serve.js            Local server
  build-share.py      Builds the link previews, the project-<id>.html pages and sitemap.xml
  og-portfolio.html   Main link preview: the infinity ribbon of project images (3D, needs WebGL); images in og-src/
  og.html             Project link-preview template (?id=<id>)
  capture-linkedin.js LinkedIn showcase screenshots (+ mockup-template.html)
```

Each page loads `data.js`, the CDN libraries, then one module: `home.js` on Home, `pages.js` everywhere else. The page's `<body data-page>` says which builder runs.

## Run locally

```
node tools/serve.js
```

Then open http://localhost:5173.

## Add or edit a project

1. Add the cover to `assets/img/covers/<id>` and up to four boards to `assets/img/gallery/<id>/`.
2. Add an entry to `assets/js/data.js`. Copy an existing project: every project has the same fields, and the comment at the top of the file explains each one. Every project appears in the Home gallery by itself.
3. Run `python tools/build-share.py` (needs Python with Pillow, Node and Chrome). It writes the project's page, its link-preview image and the sitemap. `--pages` skips the images.
4. Commit and push.

## Link previews

WhatsApp, LinkedIn, X and similar apps build a link's preview card from the `og:` and `twitter:` tags in the page's `<head>`. They don't run JavaScript, so the main pages share `assets/img/share/portfolio.jpg` and each project has its own static page with its own image. `portfolio.jpg` is a finished Blender picture (glass folder, 23 Dec 2026); the script never redraws it, and `tools/og-portfolio.html` is the older ribbon. When it changes, bump the `?v=` on the main pages. When project images change, bump `V` in `build-share.py`.

## Design (v5, live 2026-12-20)

Dark and cinematic. Tokens are at the top of `v4.css`.

- **Colour:** background `#0A0A0B`, panels `#111113` / `#18181B`, text `#EDEBE6`, muted `#8E8C87`, one accent `#FF4A1C`.
- **Type:** Clash Display for headings, Satoshi for text and labels, Anybody (variable width) only for the Home headline. Display headings use slightly loosened tracking plus `word-spacing` so words stay apart.
- **Motion:** Lenis smooth scroll; reveals and page transitions are the same on every page (a cover slides up over the page and slides on to open the next one: the project's colour and cover picture for projects, orange and paper with the page's name for the rest). Page titles roll each letter to an orange twin once after arriving and on hover, like the logo. Everything stops for reduced motion.
- **Images:** covers are always shown at their own ratio, never cropped.
- **Copy:** facts come only from the project page or Behance. No phone number anywhere on the site.
