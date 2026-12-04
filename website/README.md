# Annovium AI website

Public website for **Annovium AI** (annovium.com), the machine intelligence company (task design, evaluation, ML engineering and expert data), built to win trust and book calls. Plain static HTML/CSS/JS, no build step. On Vercel, set the project Root Directory to `website`.

```
index.html        all sections
styles.css        design system + layout
script.js         interactions (no dependencies)
assets/favicon.svg
```

Run locally: `python3 -m http.server` and open http://localhost:8000.

## Swapping placeholders

Every placeholder element has `class="ph"`. Open the site with **`?ph=1`** (or press **Shift+P**) to outline them all in pink. The dashed **Draft** button in the bottom-left corner does the same; delete it (marked in `index.html`) before launch.

| What | Where |
| --- | --- |
| Announcement pill | Hero, `.pill` |
| Hero sub-headline | Hero, `.hero__sub` |
| Client logos | `.marquee` (replace the `.wm` spans with `<img>` logos) |
| Stats (accuracy, turnaround, QA layers, % in Canada) | `.stats` → `data-count` values |
| Service descriptions | `.svc__panel` paragraphs |
| Process timings + copy | `.steps` |
| Accuracy targets | `.targets` (`--v` sets bar width) |
| Security claims (PIPEDA, encryption, SOC 2 status) | `.sec` cards (only keep what's true) |
| Testimonial | `.testimonial` |
| Name story, company story, founded year, HQ, team size | `#about` |
| Team names, roles, bios | `.team` (`data-i` = initials; swap for `<img>` headshots) |
| Social share image (`assets/og.png`, 1200×630) | Regenerate if the headline changes |
| Booking link | `#book` → `href="https://cal.com/"` |
| Form backend | `form.quote[data-endpoint]` (Formspree, Basin, etc.). Empty = opens a pre-filled email to hello@annovium.app |
| Annotator pay range + apply link | `#careers` |
| Privacy policy / Terms links, address | footer |

## Brand

Background `#07090a`, ink `#edefec`, accent `#8be36b`, secondary accents `#6be3d4` / `#e3d46b`. Fonts: Geist (UI), Geist Mono (labels), Instrument Serif italic (emphasis).
