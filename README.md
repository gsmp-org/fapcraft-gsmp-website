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

## Deploy

`.github/workflows/pages.yml` publishes the repository root to GitHub Pages on every push to
`main`. Turn Pages on under Settings → Pages → Source: GitHub Actions. (Pages on a private
repository needs a paid GitHub plan.)

## Layout

| Path | What |
|---|---|
| `index.html` | the page and the age gate |
| `assets/css/style.css` | all styles, including the reduced-motion fallbacks |
| `assets/js/main.js` | age gate, spawn eggs, roster data, animations, the server-check demo, terminal |
| `assets/fonts/` | Bricolage Grotesque, JetBrains Mono, Silkscreen (SIL Open Font License) |

Status, roster and numbers are copied from the main repository's `README.md`,
`neoforge/README.md` and `neoforge/HANDOFF.md`; update them here when those change. Spawn egg
colours come from `SexModEntities.registerSpawnEntity` in the 1.12.2 source.

## Credits

Fapcraft was reverse engineered by **ReverseEngineeringEnthusiasts** (GPLv3 with section 7
attribution terms, see the main repository). Not affiliated with Mojang or Microsoft.
