# XP Fire Protection — Website

A four-page static website for a Sydney-based fire protection company, inspired by
(and designed to outclass) quantumfire.com.au.

## Pages

| File | Page |
|---|---|
| `index.html` | Home — animated hero banner, services overview, AFSS process, sectors, testimonials |
| `services.html` | Services — 8 detailed service sections with sticky side navigation |
| `resources.html` | Resources — downloadable guide cards, AS1851 service frequency table, articles, FAQ |
| `contact.html` | Contact — quote form, contact details, 24/7 emergency card, map placeholder |

No build step required — open `index.html` in a browser, or host the folder on any
static host (Netlify, Vercel, GitHub Pages, cPanel, etc.).

## Running it locally (and from other devices)

Opening `index.html` straight off the filesystem works, but `file://` URLs make
relative links and the canvas animation behave inconsistently. For anything more
than a quick look, run the bundled dev server — zero dependencies, Node 18+:

```bash
npm start          # or: node serve.js
```

It binds to `0.0.0.0`, so **remote connections are enabled by default** and it
prints every address it's reachable on:

```
  local    http://localhost:3000
  network  http://192.168.1.42:3000
```

Open a `network` URL on your phone or tablet (same Wi-Fi) to check the hero
animation and responsive layouts on real hardware — a virtual device in devtools
won't tell you how the ember canvas actually performs on a mid-range phone.

| Command | Reachable from |
|---|---|
| `npm start` | this machine **and** other devices on the network |
| `npm run start:local` | this machine only (`127.0.0.1`) |
| `PORT=8080 npm start` | as above, on port 8080 |
| `HOST=192.168.1.42 npm start` | one specific interface |

**If a device can't connect**, the server is almost never the problem — check
that both devices are on the same network (guest Wi-Fi is usually isolated),
then your OS firewall, which will often prompt the first time Node listens.

> This server is for local development on a trusted network: plain HTTP,
> read-only, no authentication. Don't port-forward it or expose it to the public
> internet — use one of the static hosts above for that.

## The animated home banner

The hero combines four layers, all fire-protection themed:

1. **Rising embers** (canvas) — glowing particles drift up and are progressively
   "extinguished" into smoke-grey as they rise, occasionally releasing falling
   water-mist particles — a suppression metaphor.
2. **Self-drawing shield** (SVG) — the shield outline draws itself on page load,
   a flame flickers inside it, and a tick strokes in underneath.
3. **Detection rings** — sonar-style pulses radiate from the shield, evoking
   detection/alarm systems, with orbiting sensor nodes.
4. **Blueprint grid + drifting glow** — a faint engineering-drawing grid and a
   slow-moving flame glow in the background.

All animation respects `prefers-reduced-motion` and the canvas pauses when the
hero is scrolled off-screen.

## Before going live — replace the placeholders

- **Images** — every image spot is a dashed placeholder box whose caption suggests
  what to shoot/source. Replace each `<figure class="img-ph">…</figure>` with an
  `<img>` tag.
- **Contact details** — `1300 000 000`, `service@xpfire.com.au`,
  `quotes@xpfire.com.au`, the PO Box and `ABN 00 000 000 000` are placeholders.
  Search-and-replace across all four HTML files.
- **Business name** — currently "XP Fire Protection". Also search-and-replace.
- **Accreditation claims** — the footer badges ("Accredited FSA", "Fully Licensed
  & Insured") and stats (30+ years, 750+ units, 100% on-time AFSS) mirror common
  industry claims; confirm they're accurate for your business before launch.
- **Contact form** — the form is front-end only. Wire it to Formspree, Netlify
  Forms, or your own handler in `js/main.js` (see the marked `NOTE`).
- **Resource downloads / articles** — the guide and article cards link to `#`.
  Attach your PDFs / article pages when ready.
- **Map** — swap the map placeholder on the contact page for a Google Maps embed.

## Structure

```
├── index.html
├── services.html
├── resources.html
├── contact.html
├── css/styles.css   # design system + all page styles
├── js/main.js       # nav, scroll reveals, counters, FAQ, hero ember animation
├── serve.js         # zero-dependency dev server (network-accessible)
└── package.json     # dev-server scripts only — no dependencies, no build
```
