# Hirro Kuizon — CV and selected work

Static portfolio published through GitHub Pages. Open `index.html` for the homepage and `cv.html` for the printable CV (Print / Save as PDF).

Serve locally with `python -m http.server 8000`. There is no build step.

## Workshop

The homepage uses illustrated links to the CV, case studies, Media Lab, Field Journal, Systems Lab, contact and Classic. The nameplate opens the index. The archive, desk and bench support touch scrolling and keyboard movement. Direct links remain usable without a dialog. The project brief stays on the visitor’s device.

Keep the in-room templates and standalone routes in sync. The wall photographs open [Media Lab](media-lab.html). The notebook opens [Field Journal](journal.html) and the [Ibig Sabihin essay](journal/ibig-sabihin.html) links to the featured podcast episodes. Add public HTML pages to [sitemap.xml](sitemap.xml) and exclude pages marked noindex.

## Systems Lab

Current featured artifacts:

- `growth-operations-command-center.html`: flagship recruiter-safe operating-system demonstration using local mock data, simulated machine preparation, explicit approval gates and an activity log.
- `opportunity-intelligence.html`: deterministic structured assessment across six operating dimensions with transparent scoring and priority actions.
- `roi-estimator.html`: hardened Automation Value Model comparing low/base/high recovery assumptions while separating capacity value, direct labor savings and automation cost.

- `automation-workflow-trace.html`: deterministic workflow architecture demonstration covering intake, JSON normalization, scoring, failure handling, auditability and human release control.

Earlier experiments remain available for URL continuity:

- `business-scorecard.html`
- `lead-qualifier.html`
- `content-pillar-architect.html`

The two earlier LLM-wrapper experiments are explicitly archived, marked `noindex`, and have live external model calls disabled. They are preserved as historical prototypes and are not current recruiter proof.

## Updating the CV

Edit the text and links in `cv.html`. The PDF generator resolves links against the homepage canonical URL and preserves the existing download filename. Keep the commercial video engagement anonymous and distinguish it from independent work. Update the Classic page and the native and interactive career records when changing that role.

To rebuild the PDF, install ReportLab, lxml and Liberation Sans. Set `CV_FONT_DIR` to the directory with `LiberationSans-Regular.ttf` and `LiberationSans-Bold.ttf` if the fonts are outside `/usr/share/fonts/truetype/liberation`. Run `python3 scripts/build_cv.py`, inspect both pages and commit the new PDF alongside the HTML.

## Release checks

The read-only [Portfolio checks](.github/workflows/portfolio.yml) workflow runs on pull requests to `main`. Run the same tests from the repo root with Node 20+, Python 3, lxml and Poppler utilities.

```sh
node workshop/test-logic.cjs
node scripts/test-demos.cjs
node scripts/test-brief.cjs
python3 scripts/check_site.py
```

These checks cover the workshop controls, native content, public indexing, demo calculations, inquiry drafts, local destinations, and PDF text and links. Check the live download, touch and keyboard navigation, film playback, and narrow screens in a browser after deployment.

## Portfolio links

- Production clients can open [the independent animation sample](production.html) directly. Keep its captioned excerpt separate from confidential work.
- [Operations](operations.html) links the field-job case study to the workflow demo.
- [Fractional work](fractional.html) links the community management case study and CV.
- [Selected work](work.html) also hosts the inquiry at [#brief](work.html#brief). The three service pages preselect the relevant topic. The visitor controls sending in their email app. A plain email link and manual copy fallback remain available.
