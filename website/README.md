# Quavium AI website

Public website for **Quavium AI** (quavium.com), which designs hard tasks for frontier models, judges model responses and writes expert training data. The site is aimed at clients (AI teams) and built to win trust and book calls. Plain static HTML/CSS/JS, no build step. On Vercel, set the project Root Directory to `website`.

```
index.html        the homepage
privacy.html      privacy policy (draft)
terms.html        terms of use (draft)
styles.css        design system + layout
script.js         interactions (no dependencies)
assets/favicon.svg
```

Run locally: `python3 -m http.server` and open http://localhost:8000.

## Purpose and content

The site's job is to show that Quavium AI is a real, established company without naming the founders. Sections: hero with an animated grid and a live console (task, judgment, solution, tooling), "What we believe" statement that lights up as you scroll, what we do (four services with a sticky side nav and animated demos), how we work (three principles and three engagement steps), security and confidentiality (four cards), FAQ, closing call to action, footer. Plus `privacy.html` and `terms.html`.

The console and service demos are illustrative mock-ups, labelled as examples on the page. Their numbers are sample UI, not claims.

Rules: no names, backgrounds, stats, client logos, testimonials or made-up numbers, and nothing that implies existing clients. Keep copy general rather than spelling out process.

**Book a call** is the only call to action. Until there's a scheduler, every button is a `mailto:hello@quavium.com` link; swap them all (on every page) for the scheduler URL when you have one.

Before launch: have the privacy policy and terms reviewed, and add the legal company name and governing law. Add the social share image (`assets/og.png`, 1200×630).

## Brand

Background `#07090a`, ink `#edefec`, accent `#8be36b`, secondary accents `#6be3d4` / `#e3d46b`. Fonts: Geist (UI), Geist Mono (labels), Instrument Serif italic (emphasis).
