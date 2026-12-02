# Project Memory

Context, decisions and known issues for the Tinitiate MasterClass site. Read this before changing the AI harness pages, the home hero or the sales pitch page. How-to steps live in [SKILLS.md](SKILLS.md).

Last updated: 2026-11-06.

## The site

- Static HTML/CSS/JS, no build step. Open files directly or serve the folder.
- Home page: [index.html](index.html). Styles: inline `<style>` + [assets/css/master-global-layout.css](assets/css/master-global-layout.css) + [assets/css/home-material.css](assets/css/home-material.css).
- **Header and footer are standardized** (2026-10-28): every page carries an exact copy of the home page's `<header class="master-top-nav">` and `<footer class="site-footer">`. [index.html](index.html) is the source of truth; copy changes to all pages with `python tools/sync_header_footer.py` (see SKILLS.md, skill 4).
  - Header: brand logo + page badge, Home, Subjects mega menu, "Why TinitiateAI" (injected by `master-global-nav.js`), instructor badge, LinkedIn, GitHub. Only the badge text differs per page.
  - User decision: **no page-specific nav buttons** (no "Interactive Demo", no duplicate current-page button, no course shortcuts). Demo pages are reached from course content.
  - Excluded from the standard chrome: `sales-pitch/` (ILM360-branded) and `pdfs/` (working folder for the "Evolution of AI" PDF, not a site page).
  - The 4 `agentic-development/` pages (hub, Agents, Agentic Loops, Agent Swarms) keep their own section links in a sticky `.sw-subbar` under the header. `agentic.css` re-points `--font-sans` / `--font-mono` inside `.sw-main` so the shared stylesheet does not replace their fonts. They are linked from the AI column of the Subjects menu and a home-page card (2026-10-28).
- The Subjects mega menu is part of the header, so it is also edited in `index.html` and synced.
- Track counts appear in several places in `index.html`: the AI `mega-cat-count` ("9 Tracks"), "34 Tracks + 15 Placement Guides", the home stats and showcase slide 1 (`data-count="34"`), and the AI domain card count.
- Every page is reachable from `index.html` except the intentional standalones `sales-pitch/` (shared by direct link), `ramesh-operations/` (front desk training in English, Telugu and Hindi, with its own theme and no site chrome) and `pdfs/`. The 2026-10-28 clean-up removed root screenshots, `scratch/` scripts, `*-old.html` pages, duplicate per-folder favicon/banner copies, an unused `package.json` and dead CSS for retired footers. Pages use the root `favicon.png` and banners, except the 7 course folders that still reference their own `favicon.png`.
- Tech logos live in [assets/icons/tech/](assets/icons/tech/) as Iconify-style SVGs (`width="1em" height="1em"`, brand colours baked in).
- Icons in markup use Lucide (`<i data-lucide="name">`). The home page pins `lucide@0.468.0`; older sub-pages use `lucide@latest`.

## AI harness tracks (`ai/<slug>/index.html`)

- Seven harness tracks: LangGraph, CrewAI, AWS Bedrock, **AWS Strands** (added 2026-10-28, `ai/aws-strands/`), Azure Foundry, Claude SDK, Google Gemini SDK. Plus the "AI Master Class" flagship and "Agentic Development", so the AI domain shows 9 tracks.
- The `<main>` of each harness page is **generated**. Do not hand-edit it; edit the data and re-run the generator:
  - [ai/shared/build_harness_pages.py](ai/shared/build_harness_pages.py): generator, step list, layout.
  - [ai/shared/harness_data_1.py](ai/shared/harness_data_1.py) to `_3.py`: per-harness roadmap modules (summary, key APIs, matrix phrase).
  - [ai/shared/harness_matrix.py](ai/shared/harness_matrix.py): architecture matrix rows and cells, tuning step, sidebar tools, icon labels.
  - [ai/shared/harness.css](ai/shared/harness.css): Material-style light theme.
- Page layout (user's requirements): a roadmap "poster" in the style of the home page's **AI & AGENTIC SYSTEMS ROADMAP (2026)** (numbered spine of 19 steps, each with bullets, key-API chips and a LEARN box of real tech logos, plus sidebar cards), followed by the **Enterprise AI Architecture Matrix** (17 layers x 7 harnesses, logos in every cell, current harness column highlighted).
- User preferences for these pages: Material UI style, light/white, real technology icons. **No scenarios, use cases, capstones, labs or interactive dashboards/progress trackers.**
- The generator keeps each page's existing header and footer and replaces everything between `<!-- Hero Banner -->` and `<!-- Master Footer -->`.
- The Strands page has no `demo.html`; its header is derived from the Bedrock page.

### Matrix source and corrections

The matrix rows come from [enterprise_architecture_matrix.md](enterprise_architecture_matrix.md), but several cells in that file are wrong and were corrected in `harness_matrix.py`:
- Strands is an open-source, code-first SDK, not a visual low-code platform.
- Bedrock session state is `sessionAttributes` / agent memory, not Knowledge Bases.
- CrewAI HITL is `human_input=True` (not `human_in_the_loop=True`); its "skills attribute" could not be confirmed.

### Accuracy notes

- Code-level API names were written from documentation knowledge, not executed. Newest APIs worth re-checking: Strands interrupts, Google ADK `require_confirmation`, Foundry tool approvals and `agent_framework` workflows, CrewAI `crewai.events`.
- Claude examples use model id `claude-opus-5-5`.

## SQL Foundations course (`foundational/sql/`)

- Added 2026-11-06 as a trial of two modules (`ddl.html`, `dml.html`) plus a home page, built to match the Python course. Source: `postgresql-ddl.md` and `postgresql-dml.md` in github.com/tinitiateprime/postgresql.
- **Styles are shared, the script is not.** Pages load `../python/python-course.css` and add [sql-course.css](foundational/sql/sql-course.css), so a change to the Python CSS also changes SQL. [sql-course.js](foundational/sql/sql-course.js) is separate from `python-course.js` and holds the engine and all slides.
- **Engine: PGlite** (real PostgreSQL 18 on WebAssembly) in a Web Worker, pinned to `@electric-sql/pglite@0.5.10` on jsDelivr. Findings that shaped the code:
  - It must be a classic blob worker with dynamic `import()`. A module worker is refused on `file://`.
  - Do not pass PGlite's `database` option: it fails to initialise. The course uses the built-in `postgres` database, so `tinitiate` cannot be connected to.
  - `db.exec` runs a multi-statement script as one transaction, so `splitSql()` splits it and runs statements one at a time, continuing after errors as psql does.
  - Parsers are replaced with identity functions so values stay as PostgreSQL prints them (`5000.00`, not `5000`).
- **Slides have no stored output.** Each slide runs on arrival. Each Run resets the database (drops user schemas, roles, databases), applies the slide's hidden `setup`, then snapshots before and after to drive the "Your database" diff panel. New slides need `setup` to contain everything they depend on.
- **The source docs do not run as written, so the slides correct them.** Keep these corrections if more modules are added from that repo:
  - One schema `emp` and the DDL column names (`deptno`, `empno`) throughout. The docs mix `employees.`/`emp.`, `deptno`/`deptid`, `empno`/`empid`, and use `ProjectBudget`, `EmpProjects`, `EndDate`, `ProjectID`, none of which the DDL creates.
  - `USE DATABASE` is not PostgreSQL. A slide shows it failing and explains connecting instead.
  - The DML doc's violation examples need constraints the DDL never creates, so a slide adds the primary and foreign keys first.
  - The doc's FK example has 4 values for a 7-column table and would not fail, so it now names its columns.
  - "Change back" for the budget type restores `NUMERIC(7,2)`, not `NUMERIC(12,2)`. Added: UPDATE without WHERE, and a DELETE blocked by a foreign key.

## Placement tracks (2026-12-01)

- Placement is three "soft-skills" tracks, each in its own folder with its own colour and canvas background. The header's Placement dropdown has one section per track, and each section title links to that folder's index:
  - [communication-skills/](communication-skills/index.html), **red**, dotted voice-ripple circles. The Communication Skills guide is the index. Also here: `communication-skill-prep.html` (Read-Aloud Coach), `technical-spoken-english.html` (keeps its dark glass theme, tinted red), `interview-talking-skills.html`, `group-discussion.html`, `confidence-mindset.html`.
  - [job-readiness/](job-readiness/index.html), **yellow**, honeycomb of hexagons that lights up. A hub index plus 5 guides.
  - [interview-prep/](interview-prep/index.html), **green**, low-poly triangle surface lit by the cursor. A hub index plus 7 guides.
  - [placement-assistance/index.html](placement-assistance/index.html) is the overview for all three: saffron theme, with all three shapes drifting together. `placement-assistance/assets/` holds the shared CSS and JS.
- **The track pages are partly generated.** [tools/build_placement_tracks.py](tools/build_placement_tracks.py) holds the `TRACKS` list (guide order, titles, icons). It writes each page's body track class, the `tracks.css`/`tracks.js` includes, the background canvas, the sidebar, the track bar (`<!-- TRACKBAR -->` markers), the pager, the hero kicker ("Track · Guide i of n"), the header badge, the overview roadmap and the `data-overall` keys. After adding or reordering a guide, edit `TRACKS` and re-run the script.
- Track styles: [tracks.css](placement-assistance/assets/css/tracks.css). Animations and track-bar progress: [tracks.js](placement-assistance/assets/js/tracks.js). The animations respect reduced-motion and pause in hidden tabs. Action-plan localStorage keys (`pa-plan:<slug>`) never changed, so students' saved progress carries over.

## Job Placement Readiness page ([demos/job-placement-readiness.html](demos/job-placement-readiness.html))

- Added 2026-11-22. Linked from the header Demo menu under "Career readiness".
- The Cloud DE, On-Prem DE and Full Stack tabs come from the three decks in `demos/` (`TinitiateAI_*_Job_Market_2026.pptx`): Cloud Data Engineering, On-Prem Data Engineering, Full Stack. Data lives in the `T` object in the page script; edit it there if a deck changes.
- **It is a slideshow** (rebuilt 2026-11-22 for students and parents): 10 slides per track (11 for Full Stack), 16:9 stage that scales with container-query units, track tabs, arrows/dots, keyboard (arrows, F full screen, N notes, P auto-play), swipe on phones, deep links like `#cloud/6`, presenter notes per slide. Below 820px the slides become stacked cards.
- Illustrations were extracted from the decks into [demos/assets/job-market/](demos/assets/job-market/) as 1600px JPEGs (`de-*`, `fs-*`, `op-*` = deck and slide number) plus `logo.png`. The AI track uses 9 illustrations generated with Higgsfield (`gpt_image_2_6`, 2026-11-22) in the same isometric style: `ai-hero`, `ai-global`, `ai-cloud`, `ai-agents`, `ai-rag`, `ai-vector`, `ai-future`, `ai-road`, `ai-team`. The AI track also has 4 extra slides (`EXTRA` in the page script): the AI stack (CrewAI, LangGraph, AWS Bedrock, Azure AI Foundry, MCP, RAG, vector DBs, LLM SDKs, with links to the course pages), agents and MCP, RAG, and vector databases. 14 slides in total. 8 more generated images fill gaps and repeats in the other tracks: `cloud-reg`, `cloud-close`, `onprem-nf`, `onprem-reg`, `onprem-close`, `fs-tech`, `fs-reg`, `fs-nf`. Skills slides show an image beside the title (`.jd-skhead`): `ai-skills`, `de-s7`, `onprem-skills`, `fs-skills`. The image-per-slide map is `ART` in the page script; tech logos come from `assets/icons/tech/` via `TECHLOGO`.
- Verifying: plain `msedge --headless --screenshot` often shows slide text or images blank because it captures before animations and image decode finish. Drive Edge over DevTools with real waits instead (SKILLS.md skill 7).
- The **AI Engineering** tab (added 2026-11-22 at the user's request) has **no deck**. Its salaries are estimates from public 2026 salary guides (Salary.com, Payscale, Glassdoor-based reports, Indian AI salary surveys) and its market claim cites the WEF Future of Jobs Report 2025. Europe and GCC AI salaries are thinly sourced. The page says so in the salary note. Replace with deck figures if an AI deck arrives.

## FDE MasterClass demo ([demos/fde-masterclass.html](demos/fde-masterclass.html))

- Added 2026-11-27. Linked from the header Demo menu under a new "Programmes" label. Black and white theme (user's request).
- Three sections: (1) a 10-slide animated slideshow (What is an FDE, what companies look for, how Tinitiate AI helps), (2) a 12-week timeline modelled on the layout at supervity.ai/fde-trainee-program (centre line, numbered nodes, alternating cards) using our own topics, (3) a Learning / Assignments / Projects dashboard. The user asked for the dashboard to describe what we offer, not to run real demos.
- Files: [demos/assets/fde/fde.css](demos/assets/fde/fde.css), [fde.js](demos/assets/fde/fde.js) (all content lives in `PHASES`, `COURSES`, `ASSIGNMENTS`, `PROJECTS`; counts on the page are computed from them), [fde-ring.js](demos/assets/fde/fde-ring.js).
- Slide background: LottieFiles "Twist Ring" by Sanjib Paul (Lottie Simple License), recoloured to greyscale with the cyan background and "Pale Cyan Solid" layers removed. It is a JS file (`window.FDE_RING`) so it loads from `file://`, played with `lottie_light` 5.12.2 from cdnjs and inverted with CSS on dark slides. Each slide's `data-ring="x,y,size,rotation,opacity"` moves the ring.
- "What we offer" (`#fdeOffer`) has its own Full screen button (2026-11-27, user's request) and a key-concepts strip (`CONCEPTS` in `fde.js`): Harness, LLMs, APIs, MCP, RAG, Guardrails, Observability, Agentic Loops, Agentic Swarms, each with a Lucide icon and tech logos; clicking one filters the Learning tab to the courses that teach it. Headless Edge refuses real full screen, so verify it by copying the `:fullscreen` rules onto a test class.
- `.fde` re-points `--font-sans` / `--font-mono` because `master-global-layout.css` forces them with `!important`.
- The "Palantir popularised the title" line and the interview-loop slide are general industry knowledge, not from a company source.

## Home page hero (showcase slideshow)

- The first element after the header is the **8-slide showcase** (`#about-academy`, "Tinitiate AI / MasterClass Academy"). It merged the old "Learn Right" deck and the old showcase on 2026-10-28; the Learn Right deck and its CSS/JS were removed.
- The static `.hero-section` ("Demystifying AI, Lakehouses...") still follows it and partly repeats slide 1. The user has not decided whether to remove it.
- Shared slideshow code: [assets/js/showcase.js](assets/js/showcase.js) (`initShowcase`, `splitTitleWords`, `scrambleText`, `countUp`, `createShowcaseScene`, `SHOWCASE_INTERVAL`). The home page keeps `buildCourseCloud()` (slide 7 word cloud) inline and calls it before `initShowcase()`.
- Showcase styles are in `home-material.css` (`.showcase*`). Theme by overriding the `--sc-*` variables, including `--sc-accent-rgb` (orb accent arc).

## Sales pitch page ([sales-pitch/index.html](sales-pitch/index.html))

- Prospect (from [sales-pitch/to-do.md](sales-pitch/to-do.md)): a ~225-person California firm wants a small data engineering firm to design, implement and maintain a data warehouse for legacy-system data. They prefer a **physical presence in California or the Western US**. The user later said the prospect is a **solar company**.
- Branded as **ILM360** (user's request), using ilm360.com's palette and fonts:
  - Colours: deepest navy `#040c21`, ink `#0e1032`, violet `#5f3dc3`, accent `#6d3fd9` / `#9a6bf2`, brand light `#b98be0`, lilac `#d6bbeb`, logo purple `#7030A0`.
  - Fonts: IBM Plex Sans / IBM Plex Mono, Libre Bodoni for headings.
  - Logo: inline SVG; dark-background variant uses `#B98BE0` + `#D6BBEB`.
- Only facts published on ilm360.com are used: since 2012, 150+ clients, 15+ certified professionals, WBENC-certified, Microsoft CSP reseller, SAM-registered, co-founder Jai Kanuri (25+ years data engineering), Azure/AWS/Oracle/Google Cloud, Power BI, Sage X3 / Dynamics GP migrations. Contact: info@ilm360.com, (844) 245-6360.
- **ILM360 is based in Round Rock, Texas.** The page does not claim a California or Western US presence; add it only if the user confirms it is true.
- The page has two slideshows:
  1. **v1**: 8-slide showcase (`#showcase`).
  2. **v2 "Solar Edition"** (`#solarDeck`): clones v1's slides at load, inserts a "Built for Solar" slide as 02 (9 slides) and renumbers labels. The sun moves east (right) to west (left) as slides advance, panels tilt like trackers (+26deg to -26deg), the sky warms at dawn and dusk. Edit slide text in v1 only.
- The page does not load `master-global-layout.css`, so it sets `box-sizing: border-box` itself (without it every slide is 32px too wide).

## Known issues

- The shared top nav is wider than a phone screen on every page (pre-existing), so pages scroll sideways at ~390px.
- In the v2 solar deck, the circular emblems on slides 3 and 7 overlap the sun's rings mid-morning and mid-afternoon.
