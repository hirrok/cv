# Hirro Kuizon — CV and selected work

Static portfolio published through GitHub Pages. Open `index.html` for the homepage and `cv.html` for the printable CV (Print / Save as PDF).

Serve locally with `python -m http.server 8000`. There is no build step.

## Work with me · R15.1

The desk card opens [Work with me](work.html). Share [training and film](work.html#training), [workflows](work.html#workflows) or [campaigns](work.html#campaigns) directly. The [revision example](work.html#revision) uses the same camera and artwork as The Callback. Prices are examples in USD and the first cut is a target after approval of the supplied materials. Confirm the fee, scope, rights and dates before starting.

Each of the five projects offers a related inquiry before playback. Visitors can edit a draft, open an email app or copy the brief. Long drafts show a notice when the email carries a summary. No brief is submitted to the site.

For a private count of qualified inquiries by source, use one original subject per received conversation with a real task, reviewer and timing. Exclude tests and follow-ups. Run `python3 -B scripts/inquiry_counts.py < /path/to/private-subjects.txt` outside the public site data, with the input file kept outside this repository. The script prints grouped counts only. Keep draft actions and copies separate from received mail. A buyer can change the subject or email directly, so attribution may be incomplete.

## Workshop

The homepage uses illustrated links to the CV, case studies, Project Gallery, Field Journal, The Red Folder, contact and Classic. The brass paperweight on the drawing opens the index. The archive, desk and bench support touch scrolling and keyboard movement. Direct links remain usable without a dialog. The project brief stays on the visitor’s device.

The wall photographs open the [Project Gallery](media-lab.html). The AM radio above the SLR opens [Ibig Sabihin on Apple Podcasts](https://podcasts.apple.com/ph/podcast/ibig-sabihin/id1696273985). The SLR opens YouTube. The [Ibig Sabihin listening guide](media-lab/ibig-sabihin.html) links to both podcast episodes. The former journal address redirects old bookmarks. Keep redirects out of the sitemap.

## The Cutting Room · R14.4

Open [The Cutting Room](cutting-room.html) from [Last Boat Home](last-boat-home.html). It carries the Director’s Chair opening and format into the edit. The four selectors offer 36 versions of *Last Boat Home*. Each has its own framing, shot order, timing and end card. Select a still to play from that shot. Changing the message previews the final card. Play starts at the opening.

Serve over HTTP. Each shape loads one bundle in `media-lab/cuts/` on first use. The browser assembles the chosen native H.264/AAC preview from the shared data. The edits run at 24 fps. The 960 × 540, 540 × 960 and 720 × 720 previews are smaller than the proposed delivery sizes in the plan.

Add up to six distinct cuts. The plan stays in this tab when session storage is available and in memory otherwise. The PDF and copy actions work locally. Only the selected edit codes go to the editable production inquiry. Run `node scripts/test-cutting.cjs`, `node scripts/test-brief.cjs` and `python3 scripts/check_site.py` after changes.

## Behind the Camera · R14.3

Open the [shot workbench](behind-the-camera.html) from [Last Boat Home](last-boat-home.html). It opens on Mara’s glance from *Last Boat Home*. The two complete films and the room stay independent of the editor. Serve over HTTP for image export. A browser that blocks canvas export in a local checkout can still save shot notes.

- **Layers** toggles the harbor, ink, cel color and atmosphere. Clear the stack and use **Add next** to rebuild it.
- **Motion** compares a four-pose study, the pencil pass and the final shot. The 2D performance holds each drawing for two frames. The environment runs at 24 fps.
- **Camera** compares the original move with a locked view and a push-in. Pause on a frame to preserve it across lenses. Framing guides stay out of exports.
- **Sound** lets visitors audition wind, waves and ferry horn separately. The paper cue borrows a rustle from the ticket shot. Visits start muted. The monitor can be muted independently of the selected mix.

The workbench loads only the selected camera’s three WebP sheets. Each contains twenty 768 × 432 pictures from the 3D renderer, arranged five across. The 2D vector drawing, birds and lighting are composited in the browser. The sound is synthesized locally. A shot card saves a PNG. The production link passes enumerated options to an editable brief. No picture, sound or visitor text is uploaded.

## R15.0 · Isla House

[Isla House](isla-house.html) puts three nine-second, user-started motion spots alongside a seven-day fictional campaign. The bay, Room 07 and Weekend use four AI-assisted stills, animated typography, procedural reflections and optional synthesized ambience. Sound starts off. Tap a thumbnail, use the transport to pause or scrub, or run all three. The transcript covers the selected cut. Reduced motion removes the reflections and text transitions. Playback pauses when you leave the page.

The gallery and archived calculator read the same sample from `lab/isla-data.js`. The ₱6,000 allocation compares observed cost per result. Room 07 wins on qualified inquiries and Weekend on deposits. A projection assumes unchanged rates. Neither a causal conclusion nor a client result is implied. Choose another control, solve the room-access constraint on B, print a storyboard and edit the split test plan. The older 15-second pre-production tool also accepts `?project=stay`.

## R14.8 · Project Gallery

The workshop and [Project Gallery](media-lab.html) share one poster per project. [Last Boat Home](last-boat-home.html) includes Director’s Chair, Behind the Camera and The Cutting Room. [HABI PAIR 64](product-spotlight.html) includes Product Spotlight and Component Studio. [The Callback](the-callback.html) puts a technician in charge of a job photo. Each tool returns to its project, and each project links back to its own poster. The gallery works on a static server and loads no films.

The Callback runs a 12-second opening at 24 fps with three 48 kHz radio recordings, including both endings. The poster shows about one minute for the full exercise. The exercise is self-paced. Gold Wing 3D 2.5.2 supplied the 288 camera exposures in `media-lab/callback/exposures.js`. The stage uses painted layers, a portrait road composition, timed lighting, bird animation and captions. Audio starts with a tap. Reduced motion holds the three compositions.

The simulated viewfinder and supervisor share a single coordinate system in `media-lab/callback/camera.js`. Frame a complete B-12 plate and its orange seal. The plate must span at least a sixth of the photo width and the B-21 plate must be outside. Try a wide shot, the wrong ID and a cropped shot, then tap the B-12 panel to get closer. Check the reference photo, rotate during review and retry. On a keyboard, focus the camera and use the arrows, plus, minus, Home and Enter. The draft, download and editable email work locally. No job photos, contact details or outcomes are sent to a server.

To add an experiment, give it a dedicated HTML page, a WebP cover and a link back to `media-lab.html#id` using its permanent gallery ID. Add a record to [projects.json](media-lab/projects.json) in display order. Include the ID, title, category, film duration in MM:SS or an integer `minutes` for a task (takes precedence), cover path, intrinsic width and height, one short hook and the page path. Add the destination to the sitemap. Run `python3 scripts/sync_media.py` to regenerate both views and commit the catalog with both HTML files. Use `python3 scripts/sync_media.py --check` for a read-only comparison.

Run `python3 scripts/check_site.py` and `node scripts/test-brief.cjs` in a full checkout. Check both gallery entrances on a phone, rotate it, visit each tool and follow its return link. Verify the selected opening, treatment and camera settings and that returning keeps playback stopped.

### Last Boat Home

*Last Boat Home* is an original fictional ad for Tala Bay Island Ferries. Both H.264/AAC files run 15 seconds at 24 fps. The first pair of shots changes order, including the horn and paper cues. The MP4s load only on request. The [office animation](production.html) and podcast guide keep their existing URLs for bookmarks.

Choose an opening, then open **Make one for my brand**. The two openings, three goals and two delivery formats produce 12 treatments. Both Director’s Chair examples are landscape. The Cutting Room previews landscape, vertical and square versions. Selecting **Request a quote** passes only built-in options to the inquiry. No contact information enters the URL. Visitors choose whether to send their drafts. To check all variants and distinguish their mail subjects from Systems Lab, run `node scripts/test-brief.cjs`.

## Field Journal

The [Field Journal](journal.html) opens with a [welcome note](journal/welcome.html). Its full greeting appears in the notebook with no page turns when it is the only entry. Retired AI Core posts redirect to the journal, carry a `noindex` tag and stay out of the sitemap.

Future AI Core entries answer one question from hands-on work. Show the method, a worked example and what needs human review. Keep confidential details out of the examples. Point to a demo, an approved sample or a public test when readers can try it themselves.

To add an AI Core note, copy the welcome page in `journal/`, remove `data-kind="welcome"` and change the section label to AI Core. Give it a permanent filename, unique `data-note` number for ordering and a short `data-label` for the notebook. Write the question, direct answer and observation as plain text in the H1, `standfirst` and `observation`. Put the main search phrase in the question and first topic span. Add relevant supporting phrases as topic spans. Use `<p class="topics"><span>…</span> · <span>…</span></p>` for the phrases. For multiple entries, add a link to the next post in `<aside class="next-note">` on each page.

Run `python3 scripts/sync_journal.py` to refresh the HTML metadata, structured data, index cards, workshop links, fallback text, page turns and sitemap. Keep the generated changes with the article. Refresh the workshop script version in `index.html` when the deck changes. The release checks use `--check` to catch stale copies. Pages remain static and work without JavaScript.

## R14.9 · The Red Folder

The computer opens [The Red Folder](red-folder.html) directly. The poster opens the same page. Return to the bench with Workshop, or to the poster with Gallery. The signed delivery receipt supports 450 programs. Rewind and inspect the absent receipt before holding the draft. A missing entry cannot establish a count. The separate service desk reuses the at-risk lead review, the decision log and the payback calculator.

The mystery uses fictional records and deterministic rules. No model, storage, analytics, messages or uploads are involved. The optional plan accepts sample details, allows editing, and supports local copy or text download. Opening an email only prepares a draft. The Red Folder uses original AI-assisted illustration and a new case based on the independent short. The source film and the approved R14.7 workshop art remain intact.

## Systems Lab · R14.1 archive

[Systems Lab](systems-lab.html) and the individual tools remain available at their original URLs. The power key returns to the systems bench. Keyboard shortcuts 1–6 and the Tools drawer reach the same pages. Use `help` for names, `trace` for the lead routing example, `brief` for the current offer and `exit` for the workshop.

| Program | Interactive exercise | Visitor takeaway |
| --- | --- | --- |
| [01 · Video QA](systems-lab.html) | Match the cup handle across two shots. | Editor handoff |
| [02 · Leads](growth-operations-command-center.html) | Review an inquiry, edit a draft or handle the queue. The [trace](automation-workflow-trace.html) shows intake validation and routing. | Decision log |
| [03 · Search](field-to-search.html) | Select two supported claims from a fictional job record. | Search brief |
| [04 · Pre-production](pre-production.html) | Choose a commercial, opening, camera and workaround. Play the three cuts over 15 seconds. | Timed shot list and printable HTML storyboard |
| [05 · Campaign intelligence](campaign-intelligence.html) | Compare three fictional ads by cost per qualified lead or paid booking. | Executive report and next test |
| [06 · Payback](roi-estimator.html) | Compare a task across low, base and high time recovery assumptions. Only hours removed from payroll count as cash savings. | Automation business case |

The former assessment URL points to Campaign Intelligence. The `audit` command remains an alias. Trace keeps its original URL. The film, NVIDIA and RECON case studies remain separate evidence. All exercises use fictional samples. Exports run locally.

### Inquiries and measurement

Each program opens an editable [inquiry](work.html#brief) with a pilot code and service. The subject and body identify the program so the owner can attribute received inquiries. Only the visitor's own email app sends a draft. Payback transfers task, hours and costs only after explicit selection. The one-use tab entry expires after one minute and is consumed on arrival. No estimated numbers enter the navigation URL.

The `stats` command shows counts for this tab. The local `hk-lab` event emits only an allowlisted pilot and action. The actions are program open, first completed result per page, download request, brief arrival, email draft click and successful brief copy. Automatic samples do not count as completions. Action counts can include repeat visits. Qualify received messages separately.

Cross-visitor aggregation is off. GitHub Pages serves static files. To enable optional monthly reports, mount `scripts/lab_counts.py` as a WSGI application behind an owner-operated HTTPS host at `/events`. Point `LAB_COUNTS_DB` to a private absolute path outside the site. Disable request logs, rate-limit the route and update the privacy notice before connecting the host. Set `counter` in `lab/events.js` to its HTTPS URL. The client excludes credentials, referrers, costs, text and identifiers, and skips the endpoint for Global Privacy Control or Do Not Track. The receiver accepts the portfolio origin only and stores monthly sums. Run `python3 scripts/lab_counts.py` on that host to export a CSV. No public report endpoint is provided.

Earlier model experiments retain their URLs for bookmarks. Their live model calls remain disabled.

## Updating the CV

Edit the text and links in `cv.html`. The PDF generator resolves links against the homepage canonical URL and preserves the existing download filename. Keep the commercial video engagement anonymous and distinguish it from independent work. Update the Classic page and the native and interactive career records when changing that role.

To rebuild the PDF, install ReportLab, lxml and Liberation Sans. Set `CV_FONT_DIR` to the directory with `LiberationSans-Regular.ttf` and `LiberationSans-Bold.ttf` if the fonts are outside `/usr/share/fonts/truetype/liberation`. Run `python3 scripts/build_cv.py`, inspect both pages and commit the new PDF alongside the HTML.

## Release checks

The read-only [Portfolio checks](.github/workflows/portfolio.yml) workflow runs on pull requests to `main` and again on every push to `main`. GitHub Pages publishes `main` without waiting for it, so open a pull request and merge once the checks pass. Run the same tests from the repo root with Node 20+, Python 3, lxml and Poppler utilities.

```sh
node workshop/test-logic.cjs
node scripts/test-demos.cjs
node scripts/test-brief.cjs
python3 scripts/check_site.py
python3 -B scripts/test_counts.py
```

To undo a release, revert its commit on `main`. Pages then publishes the previous version.

When a stylesheet, script or image changes, give it a new `?v=` value and use that value on every page that loads it. The checks fail if two pages ask for different versions, or if a career figure in `cv.html` is missing from the home page, `workshop/workshop.js` or Classic.

These checks cover the workshop controls, native content, public indexing, demo calculations, inquiry drafts, local destinations, and PDF text and links. Check the live download, touch and keyboard navigation, film playback, and narrow screens in a browser after deployment.

## Portfolio links

- Production clients can open [the training pilot](production.html) or [the independent animation sample](production.html#office) directly. Keep its captioned excerpt separate from confidential work.
- [Operations](operations.html) links the field-job case study to the workflow demo.
- [Fractional work](fractional.html) links the community management case study and CV.
- [Work with me](work.html) hosts the inquiry at [#brief](work.html#brief). The three service pages preselect the relevant topic. The visitor controls sending in their email app. A plain email link and manual copy fallback remain available.

### R14.5b · Component Studio

The original workbench remains available at [Component Studio](component-studio.html). HABI PAIR 64 is an original fictional dual-stick desktop DDR5 kit with an illustrative trade-in program. The product and the offer are concepts. Never present the calculator as an actual quote or a hardware compatibility checker.

The page includes an interactive turntable with an image fallback, a 37-position replay of the upgrade, details and sample trade-in calculator, nine studio presets with local PNG export, a one-minute film framed for desktop and phone, and an editable production inquiry. The browser loads the selected film on demand. Run `python3 scripts/check_site.py` and check the return path, rotation, swap, credit conditions, exports and playback on a phone before release.

### R14.5c · Product Spotlight

The [HABI PAIR 64](product-spotlight.html) poster opens Product Spotlight. The Spotlight page shows the approved 60-second film, compares 32 GB with 64 GB and explains a fictional replacement-first trade-in. The camera opens the existing studio with the selected angle and light. A direct visit to Component Studio still opens its Product view. Contact options draft production inquiries locally.

The Spotlight uses the existing HABI images, geometry, fonts, films and inspection terms. Run `node scripts/test-spotlight.cjs` for focused checks and `python3 scripts/check_site.py` in a complete checkout. On a phone, check both entry points, film framing, the studio round trip and the local brief.
