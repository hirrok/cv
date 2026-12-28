# Hirro Kuizon — CV and selected work

Static portfolio published through GitHub Pages. Open `index.html` for the homepage and `cv.html` for the printable CV (Print / Save as PDF).

Serve locally with `python -m http.server 8000`. There is no build step.

## Workshop

The homepage uses illustrated links to the CV, case studies, Media Lab, Field Journal, Systems Lab, contact and Classic. The brass paperweight on the drawing opens the index. The archive, desk and bench support touch scrolling and keyboard movement. Direct links remain usable without a dialog. The project brief stays on the visitor’s device.

The wall photographs open [Media Lab](media-lab.html) for films, podcasts and creative experiments. The [Ibig Sabihin listening guide](media-lab/ibig-sabihin.html) links to both podcast episodes. The former journal address redirects old bookmarks. Keep redirects out of the sitemap.

## Field Journal

The [Field Journal](journal.html) opens with a [welcome note](journal/welcome.html). Its full greeting appears in the notebook with no page turns when it is the only entry. Retired AI Core posts redirect to the journal, carry a `noindex` tag and stay out of the sitemap.

Future AI Core entries answer one question from hands-on work. Show the method, a worked example and what needs human review. Keep confidential details out of the examples. Point to a demo, an approved sample or a public test when readers can try it themselves.

To add an AI Core note, copy the welcome page in `journal/`, remove `data-kind="welcome"` and change the section label to AI Core. Give it a permanent filename, unique `data-note` number for ordering and a short `data-label` for the notebook. Write the question, direct answer and observation as plain text in the H1, `standfirst` and `observation`. Put the main search phrase in the question and first topic span. Add relevant supporting phrases as topic spans. Use `<p class="topics"><span>…</span> · <span>…</span></p>` for the phrases. For multiple entries, add a link to the next post in `<aside class="next-note">` on each page.

Run `python3 scripts/sync_journal.py` to refresh the HTML metadata, structured data, index cards, workshop links, fallback text, page turns and sitemap. Keep the generated changes with the article. Refresh the workshop script version in `index.html` when the deck changes. The release checks use `--check` to catch stale copies. Pages remain static and work without JavaScript.

## Systems Lab · R14.0

The computer is a native link into [Systems Lab](systems-lab.html). The top power key returns to the systems bench. Common styles, the command interpreter and local export controls live in `lab/`. Keep the three case keys, command labels and the Tools drawer in sync across all six pages.

| Program | Input and outcome |
| --- | --- |
| [01 · Video](systems-lab.html) | Compare two shots, correct the mug handle and approve a 15-second editor handoff. |
| [02 · Leads](growth-operations-command-center.html) | Choose an inquiry, revise a draft and handle the weekly queue. Use `?week=risk` to open the at-risk scenario. A quote awaiting pricing can only be returned. |
| [03 · Search](field-to-search.html) | Select two supported claims to produce a search brief for a fictional service job or restaurant. |
| [04 · Trace](automation-workflow-trace.html) | Test intake validation, scoring, JSON and a simulated CRM handoff. |
| [05 · Audit](opportunity-intelligence.html) | Rate six areas. Industry changes the suggested test. The tool explains ties and skips fully rated categories. |
| [06 · Payback](roi-estimator.html) | Compare time and costs. Payback assumes actual savings after recurring costs. |

Use digits 1–6 outside form fields or type a program name in the command line. Type `help` for commands. Buttons and direct links cover the same routes. Entered data lives in the page. Changing scenarios resets the week. Exports are plain text created locally. Human decisions in demos have no external effect.

Each pilot links to an editable inquiry in [Selected work](work.html#brief). A service and an allowlisted pilot ID prefill the scope. No free text or estimate is passed through the URL. The independent film and RECON case are separate portfolio evidence. Keep all sample records fictional.

Previous experiments retain their direct URLs for bookmarks. The two archived model demos remain disabled.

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
