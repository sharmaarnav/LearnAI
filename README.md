# Learn AI

Source for [learnai.arnav.au](https://learnai.arnav.au/): plain-English guides to AI and a glossary.

It is a static site with no dependencies. Every page is generated:

    node build.js

| Path | What it holds |
|---|---|
| `_content/*.html` | Text of each guide |
| `data/glossary.json` | Glossary terms: `term`, `group`, `explanation`, optional `example` and `why` |
| `data/pages.js` | Titles, descriptions and glossary topics |
| `lib/layout.js` | Shared page header, footer, sitemap |
| `assets/` | CSS, fonts and scripts |

Edit the files above, run the build, and commit the generated pages with your change. Update `CHECKED` in `build.js` and the date in the footer when you have reviewed the content.
