# SEO Audit — `react-map-draw`

**Audit Date:** 2026-12-18  
**Audited Scope:**
- Documentation & Playground Website: `https://react-map-draw.vercel.app/` (`website/`)
- npm Registry Package: `https://www.npmjs.com/package/react-map-draw` (`package.json`, `README.md`)
- GitHub Repository: `https://github.com/Dhruv16204/react-map-draw` (`README.md`, `example/`, `.github/`)

---

## Executive Summary — Current SEO Status

| Area | Current Status | Notes |
|------|---------------|-------|
| **Website Rendering / Indexability** | **Poor (Critical)** | Built `website/dist/index.html` ships an empty `<div id="root"></div>`; all text, headings, and docs require client-side JS. Tabbed UI also hides 6 of 7 tools and 2 of 3 utility groups from the DOM until clicked. |
| **Technical SEO (`robots.txt`, `sitemap.xml`, Canonicals, Social Tags)** | **Missing (Critical)** | No `robots.txt`, no `sitemap.xml`, no `<link rel="canonical">`, no Open Graph (`og:*`), no Twitter Cards (`twitter:*`), no favicon, and no JSON-LD structured data. |
| **Content & Keyword Targeting** | **Moderate** | Clear explanations exist, but high-intent search queries (`Google Maps DrawingManager deprecated alternative`, `@react-google-maps/api drawing`, `@vis.gl/react-google-maps drawing`, `GeoJSON`, `geofencing`) lack dedicated, crawlable sections and FAQ coverage. |
| **npm & GitHub Discoverability** | **Moderate–Good** | Clean package name (`react-map-draw`), `homepage`/`repository`/`bugs` set in `package.json`, good `README.md`. However, `README.md` uses relative `./example` and `./website` links that break on npmjs.com, `package.json` keywords can better reflect developer search intent, and `Navbar.tsx` shows stale `v1.0.0` vs `1.0.1`. |
| **Performance & Core Web Vitals** | **Good (with minor gaps)** | Small JS bundle (`193.20 KB` raw / `60.25 KB` gzip), but Google Fonts stylesheet is render-blocking and client-only rendering delays First Contentful Paint / LCP until JS downloads and executes. |
| **AI Search & Entity Signals** | **Missing (High)** | No `llms.txt` and no JSON-LD linking website, GitHub repo, and npm package into a single machine-readable entity. |

---

## Issues Identified (Prioritized by Severity)

### Critical Priority

1. **Client-Side Only Rendering (Empty Initial HTML)**
   - **Evidence:** `website/dist/index.html` lines 20–22 contain only `<div id="root"></div>`.
   - **Impact:** Search crawlers that inspect initial HTML (Bing, DuckDuckGo, curl/AI fetchers, social scrapers, and Google's first-pass crawl before rendering queue) receive zero content, zero headings, and zero API docs.
   - **Affected Files & URLs:** `website/index.html`, `website/src/main.tsx`, `website/package.json`, `https://react-map-draw.vercel.app/`
   - **Recommended Fix:** Add build-time static prerendering using React's built-in `react-dom/server` (`renderToString`) via Vite SSR output + post-build script, hydrating cleanly in `main.tsx` with `hydrateRoot`.

2. **Tabbed Components Hide 85%+ of Documentation from DOM**
   - **Evidence:** `website/src/components/ToolsReference.tsx` and `website/src/components/UtilitiesReference.tsx` conditionally render only 1 selected tool (`PolygonTool`) and 1 selected utility tab (`Geofencing`).
   - **Impact:** Even with prerendering or JS rendering, `RectangleTool`, `CircleTool`, `PathTool`, `PointTool`, `ShapeLayer`, `MapProvider`, GeoJSON functions, and unit/hook docs are absent from initial DOM and unindexable for specific API queries.
   - **Affected Files & URLs:** `website/src/components/ToolsReference.tsx`, `website/src/components/UtilitiesReference.tsx`, `https://react-map-draw.vercel.app/#tools`, `https://react-map-draw.vercel.app/#utilities`
   - **Recommended Fix:** Render all tools and utility groups in semantic HTML sections with a clean jump-filter navigation bar (preserving the minimal visual aesthetic while making 100% of API docs indexable).

3. **Missing `robots.txt` and `sitemap.xml`**
   - **Evidence:** `website/public/` does not exist; neither `robots.txt` nor `sitemap.xml` is served at root.
   - **Impact:** Search engines lack an explicit sitemap and crawl directive.
   - **Affected Files & URLs:** `website/public/robots.txt`, `website/public/sitemap.xml`, `https://react-map-draw.vercel.app/robots.txt`, `https://react-map-draw.vercel.app/sitemap.xml`
   - **Recommended Fix:** Add valid `robots.txt` (allowing all crawlers and referencing the sitemap) and `sitemap.xml` for `https://react-map-draw.vercel.app/`.

4. **Missing Canonical URL, Robots Meta, Open Graph, Twitter Card & Social Preview Image**
   - **Evidence:** `website/index.html` only includes `charset`, `viewport`, `<title>`, and `<meta name="description">`.
   - **Impact:** Duplicate URL variants (trailing slash, query parameters like `?utm_source=...`) have no canonical tag; sharing on GitHub, X/Twitter, LinkedIn, Slack, or Discord renders no rich preview image or structured social card.
   - **Affected Files & URLs:** `website/index.html`, `website/public/og-image.svg` / `favicon.svg`, `https://react-map-draw.vercel.app/`
   - **Recommended Fix:** Add `<link rel="canonical" href="https://react-map-draw.vercel.app/" />`, `<meta name="robots" content="index, follow, max-image-preview:large" />`, complete Open Graph + Twitter Card tags, and a clean static social preview asset + SVG favicon.

---

### High Priority

5. **Missing JSON-LD Structured Data (Website ↔ GitHub ↔ npm Entity Graph)**
   - **Evidence:** No `<script type="application/ld+json">` exists anywhere in `website/index.html`.
   - **Impact:** Google, Bing, and AI engines cannot explicitly verify that `react-map-draw.vercel.app`, `github.com/Dhruv16204/react-map-draw`, and `npmjs.com/package/react-map-draw` represent the same `SoftwareSourceCode` / `SoftwareApplication` entity.
   - **Affected Files & URLs:** `website/index.html`, `https://react-map-draw.vercel.app/`
   - **Recommended Fix:** Embed valid JSON-LD (`SoftwareApplication` + `SoftwareSourceCode` + `WebSite` + `FAQPage`) with `codeRepository`, `sameAs`, `softwareVersion`, `license`, `programmingLanguage`, and `author`.

6. **Broken Relative Links in `README.md` When Viewed on npmjs.com**
   - **Evidence:** `README.md` lines 11–12 and 191–215 use `./package.json`, `./LICENSE`, `./example`, `./website`, and `./example/README.md`. Because `package.json` `"files"` only publishes `["dist", "README.md", "LICENSE"]`, `./example` and `./website` links do not resolve cleanly on `npmjs.com/package/react-map-draw`.
   - **Impact:** Poor developer experience on npmjs.com and broken outbound crawl links from the npm registry page.
   - **Affected Files & URLs:** `README.md`, `https://www.npmjs.com/package/react-map-draw`
   - **Recommended Fix:** Use canonical `https://github.com/Dhruv16204/react-map-draw/...` URLs for repo-only folders (`example/`, `website/`) and keep `LICENSE` / live site links clean.

7. **Missing `llms.txt` for AI-Powered Search & Coding Assistants**
   - **Evidence:** No `/llms.txt` exists in `website/public/`.
   - **Impact:** AI search engines and LLM developer tools crawling `https://react-map-draw.vercel.app/` have no concise, structured markdown index of exports, installation, props, and repository links.
   - **Affected Files & URLs:** `website/public/llms.txt`, `https://react-map-draw.vercel.app/llms.txt`
   - **Recommended Fix:** Add a concise, accurate `website/public/llms.txt` summarizing the package, all 5 tools, `<ShapeLayer />`, geometry/geofencing/GeoJSON APIs, and canonical links.

8. **Relative Vite `base: './'` & Missing `vercel.json` Headers/Routing Policy**
   - **Evidence:** `website/vite.config.ts` sets `base: './'` (originally for GitHub Pages subpaths), and there is no `website/vercel.json`.
   - **Impact:** Root-hosted Vercel URLs work more reliably with `base: '/'` for canonical asset resolution, and security/caching headers (`X-Content-Type-Options`, `Referrer-Policy`, immutable asset caching, explicit `llms.txt` / `robots.txt` / `sitemap.xml` content types) are unconfigured.
   - **Affected Files & URLs:** `website/vite.config.ts`, `website/vercel.json`
   - **Recommended Fix:** Set `base: '/'` in `website/vite.config.ts` and add a minimal `website/vercel.json` with clean caching/security headers and trailing-slash normalization (`cleanUrls: true`, `trailingSlash: false`).

---

### Medium Priority

9. **Missing High-Intent Developer Content & FAQ (`DrawingManager` Migration, `@vis.gl/react-google-maps`, Geodesic vs Road Distance)**
   - **Evidence:** Neither `README.md` nor `website/` includes a dedicated `DrawingManager` migration comparison, `@vis.gl/react-google-maps` usage note, or FAQ answering common search queries.
   - **Impact:** Missed organic traffic for high-intent queries like `"google maps DrawingManager deprecated react"`, `"react google maps draw polygon area"`, `"react google maps geofencing circle polygon"`.
   - **Affected Files & URLs:** `website/src/data/docsData.ts`, `website/src/App.tsx`, `README.md`
   - **Recommended Fix:** Add a focused **"Replacing DrawingManager"** comparison / FAQ section grounded strictly in verified package capabilities (no invented features).

10. **Render-Blocking Google Fonts Stylesheet & Minor Accessibility / Version Sync Gaps**
    - **Evidence:**
      - `website/index.html` loads Google Fonts synchronously in `<head>` (blocks first paint until font CSS downloads).
      - `website/src/components/InteractivePlayground.tsx` SVG lacks `role="img"` and `aria-label` (plus no `aria-live="polite"` announcement for shape completion/geofence result).
      - `website/src/components/Navbar.tsx` line 23 hardcodes `v1.0.0` while `package.json` is `1.0.1`.
      - `package.json` description/keywords omit terms like `drawing-manager`, `polyline`, `typescript`, `react-google-maps`, `spatial`.
    - **Affected Files & URLs:** `website/index.html`, `website/src/components/InteractivePlayground.tsx`, `website/src/components/Navbar.tsx`, `package.json`
    - **Recommended Fix:** Make Google Fonts non-render-blocking (with `<noscript>` fallback), add SVG ARIA attributes + polite status live region, sync version label to `v1.0.1`, and refine `package.json` keywords & description without changing the package name.

11. **Leftover GitHub Pages Workflow Alongside Vercel Deployment**
    - **Evidence:** `.github/workflows/deploy-website.yml` remains in `.github/workflows/` even though the site is now hosted on Vercel (`https://react-map-draw.vercel.app/`).
    - **Impact:** Pushes to `main` may trigger failed GitHub Pages workflow runs if GitHub Pages is not enabled, causing noise in Actions.
    - **Recommended Action:** Note in final report (or confirm with user before deleting CI workflows—kept intact unless requested).

---

## Target Keywords & Content Opportunities

* **Primary Keywords:** `react google maps drawing`, `google maps drawing manager react`, `react map draw`, `react google maps polygon`, `google maps geofencing react`
* **Secondary Keywords:** `react google maps circle rectangle`, `geojson google maps react`, `react google maps area calculation`, `@react-google-maps/api polygon drawing`, `@vis.gl/react-google-maps drawing`
* **Documentation Topics to Strengthen:**
  1. Why replace Google Maps `DrawingManager` (deprecation + React 18/19 hooks + zero deps + plain serializable `{ lat, lng }` shapes).
  2. Works with any map wrapper (`@react-google-maps/api`, `@vis.gl/react-google-maps`, or raw `google.maps.Map`).
  3. Geodesic `PathTool` vs road routing clarity.
  4. Save & reload GeoJSON workflow (`shapesToGeoJSON` → `geoJSONToShapes` → `<ShapeLayer />` + `initialPositions`/`initialBounds`/`initialCenter`).

---

## Implementation Plan (Staged Execution)

1. **Phase 2 — Technical SEO (`website/`):**
   - Add `website/public/robots.txt`, `website/public/sitemap.xml`, `website/public/favicon.svg`, `website/public/og-image.svg` (and PNG/SVG fallback if helpful—keep zero heavy deps), and `website/vercel.json`.
   - Update `website/vite.config.ts` (`base: '/'`) and `website/index.html` (canonical, robots meta, Open Graph, Twitter Cards, favicon, JSON-LD for `SoftwareApplication`, `SoftwareSourceCode`, `WebSite`, `FAQPage`, non-blocking fonts).
2. **Phase 3 & 6 — Content SEO, AI Discoverability & Full Crawlability:**
   - Render all tools & utility sections in `ToolsReference.tsx` and `UtilitiesReference.tsx` with clean jump-navigation so 100% of API docs are present in DOM.
   - Add concise "Why `react-map-draw`?" + FAQ section in `website/src/App.tsx` and `website/src/data/docsData.ts`.
   - Add `website/public/llms.txt` for AI search engines.
   - Sync `Navbar.tsx` version badge (`v1.0.1`).
3. **Phase 4 — npm & GitHub Discoverability:**
   - Refine `package.json` `description` and `keywords` (keeping `"name": "react-map-draw"` and `"version": "1.0.1"` untouched).
   - Polish `README.md` with clear `DrawingManager` context, FAQ, Contributing note, and absolute GitHub links for `example/` and `website/` so no links break on npmjs.com.
4. **Phase 5 & 7 — Performance & Static Prerendering:**
   - Add `website/src/entry-server.tsx` and `website/scripts/prerender.mjs` (using Vite SSR + `react-dom/server` `renderToString`, zero external dependencies) and update `website/src/main.tsx` (`hydrateRoot`).
   - Add accessibility improvements (`aria-label` on interactive SVG canvas, `aria-live="polite"` status feedback, semantic landmarks, contrast check).
5. **Phase 8 & 9 — Verification & Final Report:**
   - Run root `npm run lint`, `npm run type-check`, `npm test`, `npm run build`, `npm pack --dry-run`.
   - Run `example` build and `website` build + prerender.
   - Inspect generated `website/dist/index.html`, `robots.txt`, `sitemap.xml`, `llms.txt`, JSON-LD validity, and internal/external links.
   - Write `SEO_IMPLEMENTATION_REPORT.md` documenting verified results and manual Search Console / deployment steps.
we