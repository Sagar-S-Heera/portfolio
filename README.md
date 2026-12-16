# portfolio

Personal site of Sagar S Heera, Senior DevOps Engineer.

Live: https://sagar-s-heera.github.io/portfolio/

Plain HTML and CSS with a small `script.js` (local clock, theme toggle, diagram reveal, Web Audio click sounds with a mute button) and no build step. All content and the inline SVG diagrams are in `index.html`. The deploy fails if any `[confirm`, `TODO` or lorem text is left in the site files. The deploy also adds the commit hash to the stylesheet, script and résumé links, so visitors get the new files straight away instead of a cached copy. Every push to `main` deploys through GitHub Actions.

Run locally:

```bash
python3 -m http.server 4173
```
