# The Talyer — exploration prototype

Review branch only. No deployment or merge authorized. The root entry is an original interactive workshop; classic.html preserves the previous homepage byte-for-byte. Existing cv.html, PDF, case studies and systems demonstrations are unchanged.

## Review locally
From this branch's checkout, run `python -m http.server 8000` and open http://localhost:8000/. No build, dependencies or network assets are needed for the workshop.

- Inspect the five physical objects with click/tap or their keyboard-accessible buttons.
- On narrow screens, swipe the room horizontally; on desktop, use left/right controls to look closer or drag the viewport. Select the center control to return to overview.
- Open the case files and drag the top sheet sideways, or use Previous/Next.
- Direct CV and classic portfolio are available without completing any exploration. The existing CV PDF remains intact.
- Close a native dialog with Escape or its close button. Follow links to existing evidence and demos.

## Provenance & boundaries
Original generated fictional setting, not a photograph of Hirro's actual workshop, not artwork or a level from any existing game. All professional claims adapted from the already-published main branch: index.html, cv.html, README.md and existing case-study/demonstration links. No newly disclosed client work or private family information. Career metrics retain their original qualifications. No external tracking, API calls or new dependencies. The root prototype carries noindex/nofollow for review only.

## QA
Static check: valid WebP, five labeled hotspots, unique IDs, links to the direct CV and classic fallback, and JS syntax. Existing case-study and demo paths were inspected in the base repository. Full browser acceptance remains pending: the environment's Chromium executable was missing. Test actual desktop, iOS Safari and Android touch interactions, screen reader, keyboard focus, viewport navigation and all outbound links before deployment. Generated scenery is illustrative; no personal photo or finished film footage newly included.
