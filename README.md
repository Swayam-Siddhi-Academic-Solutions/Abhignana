# Abhignana
India-wide news discovery. Sections, region filters, original links, local saved stories and shareable section URLs. Server-side RSS requests to Google News search and Press Information Bureau; no full publisher articles are reproduced. Public feed availability is best-effort, and a clearly labelled verified launch snapshot is available if upstream feeds fail. No paid API or user-provided secrets. Refreshes on visit, manual refresh, and every ten minutes while open.

## Editorial and attribution standards
Each story identifies the source, publication date and a clickable original-source link (or an explicitly labeled Google News index link). Automated feeds are not independently fact-checked. RSS entries without a named publisher or usable link are excluded. The public site includes its editorial disclaimer and correction contact.

## Public site
[GitHub Pages edition](https://swayam-siddhi-academic-solutions.github.io/Abhignana/) — static portal published from `docs/`.

[Alternate hosted edition](https://abhignana.abhilash1991.chatgpt.site).

## Development
Use Node.js 22.13+ and npm. Run `npm ci`, then `npm run dev`. Run `npm run build` to build the app. The deployment-specific site identity is intentionally omitted; configure your own hosting before publishing. The static GitHub Pages edition is in `docs/`. Its `news.json` contains the dated daily edition and named source links. The news refresh automation updates that file. The server-backed source remains available separately in `app/`.
