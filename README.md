# fapcraft-gsmp-website

The website for [fapcraft-gsmp](https://github.com/gsmp-org/fapcraft-gsmp), the NeoForge 26.1.2
port of Fapcraft (Jenny Mod). **Adults only (18+).**

A static site: plain HTML, CSS and JavaScript, no build step and no third-party requests (fonts
are self-hosted).

## Age gate

The whole site sits behind an 18+ warning. Until a visitor confirms, the page content is
hidden (`visibility: hidden`, so screen readers don't read it either), and visitors without
JavaScript only see a notice. The answer is stored in the browser's local storage
(`fc-age-ok`); the footer has a button to forget it. The page also carries the `rating: adult`
and RTA meta labels so parental filters can block it, and `noindex` to keep it out of search
results.

## Preview locally

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

Open it through a server, not as a `file://` page: browsers block the fonts from `file://`.

## Deploy (Cloudflare Pages)

The site is hosted on Cloudflare Pages, which deploys every push to `main`. One-time setup in
the Cloudflare dashboard:

1. **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Authorise GitHub and pick `gsmp-org/fapcraft-gsmp-website` (a private repository works on the
   free plan).
3. Production branch: `main`. Framework preset: **None**. Build command: leave empty. Build
   output directory: `/`.
4. **Save and Deploy**. The site appears at `<project>.pages.dev`; add a custom domain under the
   project's **Custom domains** tab if you want one.

Pull requests get their own preview URLs automatically.

`_headers` sets response headers on Cloudflare: the RTA adult rating and `noindex` (the same as
the page's meta tags, for filters that only read headers), a few security headers, and long
caching for the fonts.

## Layout

| Path | What |
|---|---|
| `index.html` | the page and the age gate |
| `assets/css/style.css` | all styles, including the reduced-motion fallbacks |
| `assets/js/main.js` | age gate, spawn eggs, roster data, animations, the server-check demo, terminal |
| `_headers` | Cloudflare Pages response headers |
| `assets/fonts/` | Bricolage Grotesque, JetBrains Mono, Silkscreen (SIL Open Font License) |

Status, roster and numbers are copied from the main repository's `README.md`,
`neoforge/README.md` and `neoforge/HANDOFF.md`; update them here when those change. Spawn egg
colours come from `SexModEntities.registerSpawnEntity` in the 1.12.2 source.

## Credits

Fapcraft was reverse engineered by **ReverseEngineeringEnthusiasts** (GPLv3 with section 7
attribution terms, see the main repository). Not affiliated with Mojang or Microsoft.
