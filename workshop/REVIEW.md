# The Talyer — R02 portrait-first exploration prototype

Review branch only. No deployment or merge authorized. R02 starts inside the writing desk; swipe left to the archive and right to the systems bench. Original three-view art is composed for portrait phone screens. Desktop displays all three views. Native scroll snapping, thumb-sized station controls, keyboard arrow navigation, and a bottom-sheet object inspector are implemented. No puzzle or gate blocks access to the CV.

## Review
From a checkout of prototype/the-talyer, run `python -m http.server 8000` and open http://localhost:8000/. On phone, use the local machine's LAN address from the same trusted network, if already configured to allow this. No build or network assets are required. Start from the writing desk; swipe between areas, inspect each object, drag the case-file handle to turn sheets, use arrow controls, and check direct CV mode. The room index offers every object, the classic portfolio and the PDF. Escape or the close button exits an inspection.

## Provenance and privacy
Original generated fictitious room, not an actual photo of Hirro's workplace or an existing game's artwork. Professional evidence remains the already-published CV, case studies and independent demo links. No added private or confidential work. No tracking, remote scripts, API calls or new dependencies. R01 art is retained for continuity; classic.html, cv.html, PDF, case studies and demo files remain intact. noindex/nofollow stays in place for review only.

## QA
Static tests passed: valid 1536x1024 WebP, unique DOM IDs, three stations, five labeled objects, direct CV and classic fallback, JavaScript syntax. Dependency-free logic smoke test: `node workshop/test-logic.cjs` passed station initialization and navigation, scroll synchronization, all inspections, focus restoration, case navigation and drag logic, and exploration counter. This test mocks DOM, not rendering.
Actual Chrome/iOS Safari/Android device acceptance remains pending; Chromium executable was unavailable in the workspace. Verify real touch gestures, visual layout, portrait short screens and landscape orientation, screen reader, keyboard navigation, dialog focus, and all outbound links before merge/deployment.
