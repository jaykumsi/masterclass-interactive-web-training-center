/* FDE MasterClass demo page.
   Section 1: slideshow with the travelling Lottie ring (window.FDE_RING from fde-ring.js).
   Section 2: 12-week timeline.  Section 3: Learning / Assignments / Projects dashboard.
   All programme content lives in PHASES, COURSES, ASSIGNMENTS and PROJECTS below. */
(function () {
  "use strict";
  const LOGO = n => `../assets/icons/tech/${n}.svg`;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const icons = () => window.lucide && window.lucide.createIcons();

  /* ------------------------------------------------------------------ data */
  const GROUPS = {
    found: "Foundational",
    ai: "AI & Agentic",
    concepts: "Concepts of Development",
    fde: "FDE practice"
  };

  const PHASES = [
    { n: 1, wk: "Weeks 1–2", title: "Foundations & Toolchain", courses: ["python", "sql", "git", "docker"],
      topics: ["Python for real-world scripting and APIs", "SQL: modelling, joins, window functions", "Git branching, pull requests and code review", "Docker images, Compose and registries"],
      out: "Clean, tested Python + SQL code in a team repo, running in containers." },
    { n: 2, wk: "Weeks 3–4", title: "Web Development & Full Stack", courses: ["react", "fullstack"],
      topics: ["React components, state, hooks and routing", "REST APIs with FastAPI, auth and validation", "Database design behind an app", "Client–server and microservice concepts"],
      out: "Web project v1: a React + FastAPI app with login and a Postgres database." },
    { n: 3, wk: "Weeks 5–6", title: "Cloud Engineering", courses: ["cloud", "docker"],
      topics: ["IAM, networking and managed services", "Containers vs serverless deployment", "Infrastructure as code with Terraform", "CI/CD with GitHub Actions, monitoring and cost"],
      out: "Cloud project: your app deployed by pipeline from code you can rebuild at any time." },
    { n: 4, wk: "Weeks 7–8", title: "Data Engineering", courses: ["de", "sql"],
      topics: ["Batch vs streaming, lake vs warehouse vs lakehouse", "Parquet, Spark and SQL transformations", "Orchestration with Airflow", "Data quality checks and lineage"],
      out: "Data project v1: a scheduled pipeline from raw sources to an analytics model." },
    { n: 5, wk: "Weeks 9–10", title: "AI, Automation & Agents", courses: ["ai", "automation", "agents", "agentic"],
      topics: ["LLM calls, prompting and structured output", "RAG with embeddings and evaluation", "Tool-calling agents, MCP and guardrails", "Agentic development with AI coding agents"],
      out: "AI added to every project: an assistant, an agent or an automation." },
    { n: 6, wk: "Week 11", title: "Capstone Sprint", courses: ["fullstack", "cloud", "de", "agents"],
      topics: ["Run a mock customer discovery call", "Scope, estimate and plan the sprint", "Harden for production: tests, security, monitoring", "Write the runbook and architecture diagram"],
      out: "Three portfolio projects (cloud, data, web), deployed and documented." },
    { n: 7, wk: "Week 12", title: "Demo Day & Placement", courses: [],
      topics: ["10-minute customer-style demo with live Q&A", "Mock FDE interviews: decomposition and design", "Resume and LinkedIn built around your projects", "Communication and confidence practice"],
      out: "A recorded Demo Day and interview readiness for FDE roles.",
      link: { href: "../placement-assistance/index.html", label: "Placement MasterClass" } }
  ];

  const COURSES = [
    { id: "python", g: "found", name: "Python", logos: ["python", "pytest"], href: "../foundational/python/index.html",
      blurb: "The FDE's everyday language for glue code, data work, APIs and AI.",
      topics: ["Syntax, data types, control flow", "Functions, modules, packages", "OOP and type hints", "Files, JSON, CSV", "Virtual environments, pip", "Testing with pytest", "Calling REST APIs", "Error handling and logging"] },
    { id: "sql", g: "found", name: "SQL", logos: ["postgresql"], href: "../foundational/sql/index.html",
      blurb: "Every customer has data in a database. Query it, model it and fix it.",
      topics: ["DDL: tables, keys, constraints", "DML: insert, update, delete", "Joins and subqueries", "Aggregation and window functions", "Indexes and query plans", "Transactions"] },
    { id: "git", g: "found", name: "Git & GitHub", logos: ["git", "github"], href: null,
      blurb: "Work safely in a customer's repo and in a team.",
      topics: ["Commits, branches, merges", "Pull requests and code review", "Resolving merge conflicts", "Branch protection", "GitHub Actions basics", ".gitignore and secrets hygiene"] },
    { id: "docker", g: "found", name: "Docker", logos: ["docker"], href: null,
      blurb: "Package once and run the same way on a laptop, a server or the cloud.",
      topics: ["Images vs containers", "Writing a Dockerfile", "Docker Compose for multi-service apps", "Volumes and networking", "Pushing to a registry", "Image size and security basics"] },
    { id: "react", g: "found", name: "Web Development (React)", logos: ["react", "nodejs"], href: "../full-stack/nodejs-react-nextjs/index.html",
      blurb: "Build the screens customers actually click on.",
      topics: ["Components and props", "State and hooks", "Forms and validation", "Fetching data from APIs", "Routing", "Building and deploying"] },
    { id: "ai", g: "ai", name: "AI & Generative AI", logos: ["claude", "openai"], href: "../automation-ml-ai-agentic/index.html",
      blurb: "From model calls to retrieval: the core of today's FDE deployments.",
      topics: ["How LLMs work, tokens and context", "Prompting and structured output", "Embeddings and vector search", "RAG pipelines", "Evaluation and cost", "Safety and guardrails"] },
    { id: "automation", g: "ai", name: "Automation", logos: ["python", "github-actions"], href: "../automation-ml-ai-agentic/automation.html",
      blurb: "Remove manual steps from a customer's workflow.",
      topics: ["Scripting repeatable workflows", "Scheduling and triggers", "API and webhook integrations", "Document and email processing", "Human-in-the-loop review", "Monitoring automations"] },
    { id: "agents", g: "ai", name: "AI Agents", logos: ["langgraph", "crewai-icon", "mcp"], href: "../automation-ml-ai-agentic/agents.html",
      blurb: "Agents that call tools and act on real systems, safely.",
      topics: ["Tool calling", "Memory and state", "Multi-agent patterns", "Agent harnesses: LangGraph, CrewAI, Bedrock, Claude SDK", "MCP servers and tools", "Approvals and guardrails", "Observability: traces with OpenTelemetry and Langfuse"] },
    { id: "agentic", g: "ai", name: "Agentic Development", logos: ["claude", "cursor"], href: "../agentic-development/index.html",
      blurb: "Ship faster with AI coding agents while staying the engineer in charge.",
      topics: ["Coding with AI agents", "Agentic loops", "Agentic swarms","Spec-driven development", "Reviewing and testing AI-written code", "Prompt and context management"] },
    { id: "fullstack", g: "concepts", name: "Full Stack Development", logos: ["fastapi", "react", "postgresql"], href: "../full-stack/index.html",
      blurb: "How front end, back end and data fit together in one product.",
      topics: ["Client–server architecture", "REST API design", "Authentication and authorisation", "Database design for apps", "Caching and performance", "Microservices vs monolith"] },
    { id: "cloud", g: "concepts", name: "Cloud Engineering", logos: ["aws", "azure", "terraform"], href: null,
      blurb: "Run customer workloads securely, repeatably and within budget.",
      topics: ["IAM and least privilege", "Compute: VMs, containers, serverless", "Storage and managed databases", "Networking and VPCs", "Infrastructure as code (Terraform)", "CI/CD, monitoring and cost"] },
    { id: "de", g: "concepts", name: "Data Engineering", logos: ["spark", "airflow", "snowflake"], href: "../data-engineering/index.html",
      blurb: "Move, clean and model customer data so analytics and AI can use it.",
      topics: ["Batch and streaming", "Warehouse, lake and lakehouse", "File formats (Parquet)", "Spark and SQL transformations", "Orchestration with Airflow", "Data quality and lineage"] }
  ];

  const ASSIGNMENTS = [
    { id: "a1", wk: 1, c: ["python"], title: "Customer data cleaner",
      brief: "A client sends a messy CSV export. Write a Python CLI that validates, cleans and converts it to JSON, with tests.",
      steps: ["Profile the file and list data issues", "Write cleaning functions with type hints", "Add a CLI with arguments", "Cover edge cases with pytest"],
      deliv: "Repo with CLI, tests and a short data-issues report.", skill: "Turning a messy real-world input into something reliable.", proj: null },
    { id: "a2", wk: 1, c: ["git"], title: "Team repo workflow",
      brief: "Work in a shared repo as you would in a customer's team: branches, pull requests, reviews and a deliberate merge conflict.",
      steps: ["Create feature branches", "Open and review a PR", "Resolve a merge conflict", "Protect the main branch"],
      deliv: "Merged PRs with review comments and a protected main branch.", skill: "Working safely inside someone else's codebase.", proj: null },
    { id: "a3", wk: 2, c: ["sql"], title: "Sales analytics queries",
      brief: "Answer ten business questions from a sales schema using joins, aggregations and window functions.",
      steps: ["Model the schema with keys", "Write and explain each query", "Add an index and compare plans", "Present the three key findings"],
      deliv: "SQL file plus a one-page findings note for a non-technical reader.", skill: "Translating business questions into queries.", proj: "data" },
    { id: "a4", wk: 2, c: ["docker", "python", "sql"], title: "Containerise the stack",
      brief: "Run the data cleaner and a Postgres database together with Docker Compose so anyone can start it with one command.",
      steps: ["Write a Dockerfile", "Add a Compose file with Postgres", "Use volumes and environment variables", "Document the one-command start"],
      deliv: "docker compose up starts everything, and the README proves it.", skill: "Making your work reproducible on any machine.", proj: "cloud" },
    { id: "a5", wk: 3, c: ["react"], title: "Customer dashboard UI",
      brief: "Build a React dashboard that lists, searches and filters customer records from a mock API.",
      steps: ["Plan the components", "Manage state with hooks", "Fetch from the mock API", "Handle loading and error states"],
      deliv: "Deployed React app with a short screen-recorded walkthrough.", skill: "Building the screen a stakeholder will judge you by.", proj: "web" },
    { id: "a6", wk: 4, c: ["fullstack", "react", "python"], title: "FastAPI + React with login",
      brief: "Replace the mock API with a FastAPI back end on Postgres, with sign-up, login and role-based access.",
      steps: ["Design the API and tables", "Implement CRUD endpoints", "Add authentication", "Connect the React front end"],
      deliv: "Full stack app running locally in containers.", skill: "Owning a feature end to end.", proj: "web" },
    { id: "a7", wk: 5, c: ["cloud", "docker"], title: "Deploy to the cloud",
      brief: "Deploy the full stack app to a managed container service with a managed database and secrets.",
      steps: ["Push images to a registry", "Create the managed database", "Deploy containers with secrets", "Set up a custom domain and HTTPS"],
      deliv: "Public URL plus an architecture diagram.", skill: "Getting a prototype in front of real users.", proj: "cloud" },
    { id: "a8", wk: 6, c: ["cloud", "git"], title: "Infrastructure as code + CI/CD",
      brief: "Rebuild the environment with Terraform and deploy automatically on every merge with GitHub Actions.",
      steps: ["Write Terraform modules", "Plan and apply from scratch", "Add a CI/CD pipeline", "Add alerts and a cost estimate"],
      deliv: "Terraform repo, a green pipeline and a cost estimate.", skill: "Repeatable, auditable deployments that customers trust.", proj: "cloud" },
    { id: "a9", wk: 7, c: ["de", "python"], title: "Batch ingestion pipeline",
      brief: "Ingest a database, CSV drops and a REST API into a raw zone as Parquet files.",
      steps: ["Write the extract jobs", "Land the data as Parquet with partitions", "Track loads with metadata", "Handle late and bad records"],
      deliv: "Raw zone populated with a load log.", skill: "Integrating the messy systems customers actually have.", proj: "data" },
    { id: "a10", wk: 8, c: ["de", "sql"], title: "Transform, orchestrate, test",
      brief: "Model the raw data into analytics tables and schedule the pipeline with Airflow and data quality checks.",
      steps: ["Build staging and mart models", "Write an Airflow DAG", "Add data quality checks", "Alert on failure"],
      deliv: "A scheduled DAG that refreshes the marts with a quality report.", skill: "Keeping a pipeline trustworthy after you leave.", proj: "data" },
    { id: "a11", wk: 9, c: ["ai"], title: "RAG over customer documents",
      brief: "Answer questions over a client's help-centre articles, with citations and an evaluation set.",
      steps: ["Chunk and embed the documents", "Store them in a vector database", "Answer with citations", "Score answers with an evaluation set"],
      deliv: "RAG service plus evaluation scores before and after tuning.", skill: "Showing AI quality with numbers, not anecdotes.", proj: "web" },
    { id: "a12", wk: 9, c: ["automation", "ai"], title: "Invoice automation",
      brief: "Extract fields from incoming invoices, write them to a database and send uncertain ones for human review.",
      steps: ["Watch a folder or mailbox", "Extract fields with an LLM", "Validate them and write to the database", "Queue low-confidence items for review"],
      deliv: "A working automation with a review queue and accuracy log.", skill: "Saving a customer real hours every week.", proj: null },
    { id: "a13", wk: 10, c: ["agents"], title: "Tool-calling data agent",
      brief: "Build an agent that answers business questions by calling tools (SQL query, chart, email draft) through MCP.",
      steps: ["Define tools and schemas", "Expose them as an MCP server", "Add approval for risky actions", "Log and trace every run"],
      deliv: "An agent that answers questions from the data warehouse.", skill: "Putting agents on real systems, safely.", proj: "data" },
    { id: "a14", wk: 10, c: ["agentic"], title: "Ship a feature with an AI coding agent",
      brief: "Write a spec, let an AI coding agent implement it, then review, test and fix its work before merging.",
      steps: ["Write a clear spec", "Run the agent in a branch", "Review the diff and add tests", "Write up what the agent got wrong"],
      deliv: "Merged PR plus a short review log.", skill: "Moving at FDE speed without losing quality.", proj: "web" },
    { id: "a15", wk: 11, c: ["fullstack", "cloud", "de"], title: "Discovery call write-up",
      brief: "Run a mock discovery call with a 'customer' (your mentor) and turn it into a scoped plan.",
      steps: ["Prepare your questions", "Run the call and take notes", "Write the problem statement and scope", "Estimate the work and list risks"],
      deliv: "A one-page scope document agreed with the 'customer'.", skill: "Problem framing, the skill FDE interviews test most.", proj: null },
    { id: "a16", wk: 12, c: [], title: "Executive demo rehearsal",
      brief: "Give a 10-minute demo of your best project to a panel playing executives, with hostile Q&A.",
      steps: ["Build the story: problem, solution, impact", "Prepare a live demo and a backup recording", "Rehearse the hard questions", "Present and take feedback"],
      deliv: "A recorded demo and feedback scorecard.", skill: "Executive communication under pressure.", proj: null }
  ];

  const PROJECTS = [
    { id: "cloud", name: "Cloud", icon: "cloud", tag: "Migrate and operate a client app",
      title: "Lift a client's app into the cloud, safely",
      brief: "A retail client runs its customer app and database on one ageing server. Deploys are manual and outages go unnoticed. They want it in the cloud with automatic deploys, monitoring and a predictable bill.",
      flow: [["Assess", "current setup", "linux"], ["Containerise", "Docker", "docker"], ["Provision", "Terraform", "terraform"], ["Pipeline", "GitHub Actions", "github-actions"], ["Run", "AWS / Azure", "aws"], ["Observe", "metrics & alerts", "grafana"]],
      stack: ["docker", "terraform", "aws", "azure", "github-actions", "postgresql", "prometheus", "grafana"],
      miles: [["Week 2", "Containerise the app and database"], ["Week 5", "First cloud deployment"], ["Week 6", "Terraform + CI/CD pipeline"], ["Week 11", "Monitoring, alerts, backups, runbook"], ["Week 12", "Demo: show a deploy and a simulated outage"]],
      deliv: ["Terraform repository", "CI/CD pipeline that passes", "Architecture diagram", "Monthly cost estimate", "Operations runbook"],
      uses: ["docker", "cloud", "git", "python"] },
    { id: "data", name: "Data Engineering", icon: "database", tag: "A daily sales lakehouse + AI analyst",
      title: "One source of truth for a client's sales",
      brief: "Sales data sits in a Postgres app, weekly CSV exports and a partner API. Leadership wants a trusted daily dashboard and the ability to ask questions in plain English.",
      flow: [["Sources", "DB, CSV, API", "postgresql"], ["Ingest", "Python", "python"], ["Raw zone", "Parquet", "parquet"], ["Transform", "Spark / SQL", "spark"], ["Orchestrate", "Airflow", "airflow"], ["Serve", "Dashboard + agent", "superset"]],
      stack: ["python", "postgresql", "parquet", "spark", "airflow", "duckdb", "snowflake", "superset", "claude", "mcp"],
      miles: [["Week 2", "Business questions in SQL"], ["Week 7", "Ingest all three sources"], ["Week 8", "Analytics models + Airflow DAG"], ["Week 10", "Plain-English question agent over the marts"], ["Week 11", "Data quality checks, lineage, dashboard"]],
      deliv: ["Pipeline repository with a DAG", "Analytics data model", "Data quality report", "Dashboard", "Question-answering agent demo"],
      uses: ["python", "sql", "de", "agents", "ai"] },
    { id: "web", name: "Web Development", icon: "globe", tag: "Support portal with an AI assistant",
      title: "A customer portal with an AI assistant",
      brief: "A software vendor's support team is overwhelmed. They want a portal where customers log in, track tickets and get instant answers from the help centre, with humans taking over when needed.",
      flow: [["React UI", "portal", "react"], ["FastAPI", "REST + auth", "fastapi"], ["Postgres", "tickets & users", "postgresql"], ["Vector DB", "help articles", "qdrant"], ["LLM", "RAG answers", "claude"], ["Deploy", "containers", "docker"]],
      stack: ["react", "fastapi", "postgresql", "qdrant", "claude", "docker", "pytest", "github-actions"],
      miles: [["Week 3", "React portal on a mock API"], ["Week 4", "FastAPI back end with login"], ["Week 9", "RAG assistant with citations"], ["Week 10", "Feature shipped with an AI coding agent"], ["Week 11", "Tests, rate limits, deploy, handover"]],
      deliv: ["Live portal URL", "API documentation (OpenAPI)", "RAG evaluation scores", "Test suite", "Handover notes"],
      uses: ["react", "fullstack", "python", "ai", "agentic", "docker"] }
  ];

  // Key AI-engineering concepts shown as a strip in the dashboard; `courses` = where each is taught
  const CONCEPTS = [
    { id: "harness", name: "Harness", icon: "cpu", logos: ["langgraph", "crewai-icon", "claude"], courses: ["agents", "agentic"],
      desc: "The runtime around a model that manages tools, state and control flow: LangGraph, CrewAI, AWS Bedrock and Strands, Azure Foundry, Claude SDK and Gemini SDK.",
      href: "../verticals/ai.html", hrefLabel: "AI harness tracks" },
    { id: "llms", name: "LLMs", icon: "brain", logos: ["claude", "openai", "google-gemini-icon"], courses: ["ai", "agents", "automation"],
      desc: "Large language models: tokens, context windows, prompting, structured output, cost and model choice." },
    { id: "api", name: "APIs", icon: "plug", logos: ["openapi", "fastapi"], courses: ["python", "fullstack", "automation"],
      desc: "Designing, calling and securing REST APIs: how every customer system gets integrated." },
    { id: "mcp", name: "MCP", icon: "cable", logos: ["mcp"], courses: ["agents"],
      desc: "Model Context Protocol: expose customer tools and data to agents through a standard server." },
    { id: "rag", name: "RAG", icon: "file-search", logos: ["qdrant", "pinecone"], courses: ["ai"],
      desc: "Retrieval-augmented generation: embed and search customer documents so answers cite real sources." },
    { id: "guard", name: "Guardrails", icon: "shield-check", logos: [], courses: ["ai", "agents"],
      desc: "Input and output checks, approvals for risky actions, and limits that keep AI safe in production." },
    { id: "obs", name: "Observability", icon: "activity", logos: ["opentelemetry", "langfuse", "grafana"], courses: ["agents", "cloud", "de"],
      desc: "Traces, metrics, logs and evaluations so you can see what an app, pipeline or agent did, and why." },
    { id: "loops", name: "Agentic Loops", icon: "refresh-cw", logos: [], courses: ["agentic", "agents"],
      desc: "The plan, act, observe and repeat cycle that lets an agent work towards a goal.",
      href: "../agentic-development/agentic-loops/index.html", hrefLabel: "Agentic Loops page" },
    { id: "swarms", name: "Agentic Swarms", icon: "network", logos: [], courses: ["agentic", "agents"],
      desc: "Many specialised agents working in parallel or handing work to each other on one task.",
      href: "../agentic-development/agent-swarms/index.html", hrefLabel: "Agent Swarms page" }
  ];
  const conceptById = Object.fromEntries(CONCEPTS.map(c => [c.id, c]));

  const byId = Object.fromEntries(COURSES.map(c => [c.id, c]));
  const projById = Object.fromEntries(PROJECTS.map(p => [p.id, p]));
  const courseWeeks = id => PHASES.filter(p => p.n <= 5 && p.courses.includes(id)).map(p => p.wk);
  const techSet = new Set([...COURSES.flatMap(c => c.logos), ...PROJECTS.flatMap(p => p.stack), ...CONCEPTS.flatMap(c => c.logos)]);
  const COUNTS = { courses: COURSES.length, assignments: ASSIGNMENTS.length, projects: PROJECTS.length, tech: techSet.size };

  /* ------------------------------------------------------- shared helpers */
  function countUp(el, to) {
    if (reduced) { el.textContent = to; return; }
    const t0 = performance.now(), dur = 1100;
    const step = t => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function fillCounts(root) {
    root.querySelectorAll("[data-k]").forEach(el => { const v = COUNTS[el.dataset.k]; if (v != null) countUp(el, v); });
  }

  /* ============================================================ SLIDESHOW */
  function initDeck() {
    const stage = $("fdeStage"), ring = $("fdeRing");
    const slides = [...stage.querySelectorAll(".fde-slide")];
    const dotsBox = $("fdeDots"), counter = $("fdeCounter");
    const DUR = 7000;
    let idx = 0, playing = false, timer = null, anim = null, deckVisible = true;

    // split titles into word spans for the reveal (keeps <em> words)
    stage.querySelectorAll("[data-split]").forEach(h => {
      let wi = 0; const out = document.createDocumentFragment();
      const addWord = (w, em) => {
        const outer = document.createElement("span"); outer.className = "fde-w";
        const inner = document.createElement("span"); inner.style.setProperty("--wi", wi++);
        if (em) { const e = document.createElement("em"); e.textContent = w; inner.appendChild(e); } else inner.textContent = w;
        outer.appendChild(inner); out.appendChild(outer); out.appendChild(document.createTextNode(" "));
      };
      h.childNodes.forEach(n => {
        if (n.nodeType === 3) n.textContent.split(/\s+/).filter(Boolean).forEach(w => addWord(w, false));
        else if (n.nodeName === "BR") out.appendChild(document.createElement("br"));
        else n.textContent.split(/\s+/).filter(Boolean).forEach(w => addWord(w, n.nodeName === "EM"));
      });
      h.textContent = ""; h.appendChild(out);
    });

    slides.forEach((s, i) => {
      const d = document.createElement("button");
      d.className = "fde-dot"; d.type = "button"; d.setAttribute("role", "tab");
      d.setAttribute("aria-label", `Slide ${i + 1}`);
      d.onclick = () => { stop(); go(i); };
      dotsBox.appendChild(d);
    });
    const dots = [...dotsBox.children];

    function placeRing(s) {
      const [x, y, size, rot, op] = (s.dataset.ring || "72,50,46,0,1").split(",").map(Number);
      ring.style.setProperty("--rx", x + "%");
      ring.style.setProperty("--ry", y + "%");
      ring.style.setProperty("--rs", size + "%");
      ring.style.setProperty("--rr", rot + "deg");
      ring.style.setProperty("--ro", op);
    }

    function go(i) {
      idx = (i + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle("is-active", k === idx); s.setAttribute("aria-hidden", k === idx ? "false" : "true"); s.inert = k !== idx; });
      const s = slides[idx];
      stage.classList.toggle("is-dark", s.hasAttribute("data-dark"));
      placeRing(s);
      counter.textContent = `${String(idx + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
      dots.forEach((d, k) => { d.classList.toggle("is-on", k === idx); d.classList.remove("is-run"); d.setAttribute("aria-selected", k === idx); });
      if (s.querySelector("[data-k]")) fillCounts(s);
      if (playing) {
        void dots[idx].offsetWidth; dots[idx].style.setProperty("--dur", DUR + "ms"); dots[idx].classList.add("is-run");
        clearTimeout(timer); timer = setTimeout(() => go(idx + 1), DUR);
      }
    }
    function setPlayIcon() {
      const b = $("fdePlay");
      b.innerHTML = `<i data-lucide="${playing ? "pause" : "play"}"></i>`;
      b.setAttribute("aria-label", playing ? "Pause slides" : "Play slides automatically");
      icons();
    }
    function play() { playing = true; setPlayIcon(); go(idx); }
    function stop() { if (!playing) return; playing = false; clearTimeout(timer); dots.forEach(d => d.classList.remove("is-run")); setPlayIcon(); }

    $("fdePrev").onclick = () => { stop(); go(idx - 1); };
    $("fdeNext").onclick = () => { stop(); go(idx + 1); };
    $("fdePlay").onclick = () => (playing ? stop() : play());
    const deck = $("fdeDeck");
    const toggleFull = () => document.fullscreenElement ? document.exitFullscreen() : deck.requestFullscreen && deck.requestFullscreen().catch(() => {});
    $("fdeFull").onclick = toggleFull;

    document.addEventListener("keydown", e => {
      if (e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const fs = document.fullscreenElement;
      if (fs ? fs !== deck : !deckVisible) return; // another block is full screen, or the deck is off screen
      if (e.key === "ArrowRight" || e.key === "PageDown") { stop(); go(idx + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { stop(); go(idx - 1); e.preventDefault(); }
      else if (e.key === "p" || e.key === "P") playing ? stop() : play();
      else if (e.key === "f" || e.key === "F") toggleFull();
    });
    let sx = null, sy = null;
    stage.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener("touchend", e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { stop(); go(idx + (dx < 0 ? 1 : -1)); }
      sx = null;
    }, { passive: true });

    // Lottie ring
    if (window.lottie && window.FDE_RING) {
      anim = window.lottie.loadAnimation({ container: ring, renderer: "svg", loop: true, autoplay: !reduced, animationData: window.FDE_RING, rendererSettings: { preserveAspectRatio: "xMidYMid meet", progressiveLoad: true } });
      if (reduced) anim.goToAndStop(160, true);
    }
    new IntersectionObserver(es => es.forEach(en => {
      deckVisible = en.intersectionRatio > 0.35;
      if (anim && !reduced) (en.isIntersecting ? anim.play() : anim.pause());
      if (!en.isIntersecting) stop();
    }), { threshold: [0, 0.35, 0.6] }).observe(stage);

    go(0);
  }

  /* ============================================================= TIMELINE */
  function initTimeline() {
    const track = $("fdeTimeline");
    PHASES.forEach(p => {
      const logos = [...new Set(p.courses.flatMap(id => byId[id].logos))].slice(0, 6);
      const row = document.createElement("div");
      row.className = "fde-ph";
      row.innerHTML = `
        <span class="fde-ph-node" aria-hidden="true">${p.n}</span>
        <div class="fde-ph-card">
          <button class="fde-ph-btn" type="button" aria-expanded="false" aria-controls="fde-ph-${p.n}">
            <span class="wk">${esc(p.wk)} <i data-lucide="plus"></i></span>
            <span class="tt">${esc(p.title)}</span>
          </button>
          ${logos.length ? `<span class="fde-ph-logos">${logos.map(l => `<img src="${LOGO(l)}" alt="" loading="lazy">`).join("")}</span>` : ""}
          <div class="fde-ph-more" id="fde-ph-${p.n}"><div>
            <ul>${p.topics.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
            <p class="out"><b>Outcome</b>${esc(p.out)}</p>
            ${p.courses.length ? `<button class="go" type="button" data-phase="${p.n}">View these courses <i data-lucide="arrow-right"></i></button>`
              : p.link ? `<a class="go" href="${p.link.href}">${esc(p.link.label)} <i data-lucide="arrow-right"></i></a>` : ""}
          </div></div>
        </div>`;
      track.appendChild(row);
    });
    const rows = [...track.querySelectorAll(".fde-ph")];

    track.addEventListener("click", e => {
      const go = e.target.closest(".go[data-phase]");
      if (go) { openPhase(+go.dataset.phase); return; }
      if (e.target.closest("a")) return;
      const card = e.target.closest(".fde-ph-card");
      if (!card) return;
      // clicks inside the open details (e.g. selecting text) do not close the card
      if (e.target.closest(".fde-ph-more") && card.classList.contains("is-open")) return;
      const open = !card.classList.contains("is-open");
      track.querySelectorAll(".fde-ph-card").forEach(c => { c.classList.remove("is-open"); c.querySelector(".fde-ph-btn").setAttribute("aria-expanded", "false"); });
      card.classList.toggle("is-open", open);
      card.querySelector(".fde-ph-btn").setAttribute("aria-expanded", open);
    });

    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { threshold: 0.3 });
    rows.forEach(r => io.observe(r));

    const fill = $("fdeTlFill");
    let ticking = false;
    const update = () => {
      ticking = false;
      const r = track.getBoundingClientRect(), mid = window.innerHeight * 0.6;
      const p = Math.max(0, Math.min(1, (mid - r.top) / r.height));
      fill.style.setProperty("--p", (p * 100).toFixed(1) + "%");
      rows.forEach(row => { const n = row.querySelector(".fde-ph-node").getBoundingClientRect(); row.classList.toggle("is-reached", n.top + n.height / 2 < mid); });
    };
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ============================================================ DASHBOARD */
  const state = { tab: "learn", lf: { t: "all" }, course: null, af: "all", asg: null, proj: "cloud" };

  function initDashboard() {
    // KPI tiles
    const k = [["courses", "Courses across foundations, AI and core concepts"], ["assignments", "Weekly hands-on assignments"], ["projects", "Deployed portfolio projects"], ["tech", "Technologies used hands-on"]];
    $("fdeKpis").innerHTML = k.map(([key, lbl]) => `<div class="fde-kpi"><b data-k="${key}">0</b><span>${lbl}</span></div>`).join("");
    const kio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { fillCounts($("fdeKpis")); fillCounts(document.querySelector(".fde-tabs")); kio.disconnect(); } }), { threshold: 0.4 });
    kio.observe($("fdeKpis"));

    // tabs
    const tabs = [...document.querySelectorAll(".fde-tab")];
    tabs.forEach(t => t.addEventListener("click", () => setTab(t.dataset.tab)));
    document.querySelector(".fde-tabs").addEventListener("keydown", e => {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      const i = tabs.findIndex(t => t.dataset.tab === state.tab);
      const n = tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length];
      setTab(n.dataset.tab); n.focus(); e.preventDefault(); e.stopPropagation();
    });

    renderConcepts();
    renderLearnFilters(); renderCourses(); renderCourseDetail();
    renderAsgFilters(); renderAsgList(); renderAsgDetail();
    renderProjTabs(); renderProject();
    initOfferFullscreen();
  }

  /* ---- key concepts strip ---- */
  function renderConcepts() {
    const box = $("fdeConcepts");
    box.innerHTML = CONCEPTS.map((c, i) => `<button class="fde-concept" type="button" data-id="${c.id}" style="--i:${i}"
        aria-pressed="${state.lf.t === "concept" && state.lf.v === c.id}" title="${esc(c.desc)}">
        <span class="ic"><i data-lucide="${c.icon}"></i></span>
        <span class="nm">${esc(c.name)}</span>
        ${c.logos.length ? `<span class="lg">${c.logos.map(l => `<img src="${LOGO(l)}" alt="" loading="lazy">`).join("")}</span>` : ""}
      </button>`).join("");
    box.querySelectorAll(".fde-concept").forEach(b => b.onclick = () => openConcept(b.dataset.id));
    icons();
    const cio = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { box.classList.add("is-in"); cio.disconnect(); } }), { threshold: 0.3 });
    cio.observe(box);
  }
  function openConcept(id) {
    const off = state.lf.t === "concept" && state.lf.v === id;
    state.lf = off ? { t: "all" } : { t: "concept", v: id };
    if (!off) state.course = conceptById[id].courses[0];
    setTab("learn"); renderConcepts(); $("fdeConcepts").classList.add("is-in");
    renderLearnFilters(); renderCourses(); renderCourseDetail();
  }

  /* ---- full screen for the whole "What we offer" block ---- */
  function initOfferFullscreen() {
    const wrap = $("fdeOffer"), btn = $("fdeOfferFull");
    if (!wrap.requestFullscreen) { btn.hidden = true; return; }
    btn.onclick = () => document.fullscreenElement === wrap ? document.exitFullscreen() : wrap.requestFullscreen().catch(() => {});
    document.addEventListener("fullscreenchange", () => {
      const on = document.fullscreenElement === wrap;
      btn.innerHTML = `<i data-lucide="${on ? "minimize" : "maximize"}"></i><span>${on ? "Exit full screen" : "Full screen"}</span>`;
      btn.setAttribute("aria-label", on ? "Exit full screen" : "Show What we offer full screen");
      icons();
    });
  }

  function setTab(tab) {
    state.tab = tab;
    document.querySelectorAll(".fde-tab").forEach(t => { const on = t.dataset.tab === tab; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; });
    document.querySelectorAll(".fde-panel").forEach(p => p.classList.toggle("is-on", p.id === "pan-" + tab));
    if (tab === "proj") animateFlow();
  }
  function scrollToDash() {
    if (document.fullscreenElement === $("fdeOffer")) return; // stay put in full screen
    document.querySelector(".fde-dash").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" }); }

  /* ---- learning ---- */
  function renderLearnFilters() {
    const box = $("fdeLearnFilters");
    const opts = [["all", "All", COURSES.length], ...["found", "ai", "concepts"].map(g => [g, GROUPS[g], COURSES.filter(c => c.g === g).length])];
    let html = `<span class="lbl">Learning dashboard</span>` + opts.map(([v, l, n]) =>
      `<button class="fde-filter" type="button" data-f="${v}" aria-pressed="${state.lf.t === "group" ? state.lf.v === v : v === "all" && state.lf.t === "all"}">${esc(l)}<small>${n}</small></button>`).join("");
    if (state.lf.t === "phase") {
      const p = PHASES[state.lf.v - 1];
      html += `<button class="fde-filter" type="button" data-f="all" aria-pressed="true" title="Clear the timeline filter">${esc(p.wk)} · ${esc(p.title)} <small>✕</small></button>`;
    }
    if (state.lf.t === "concept") {
      const c = conceptById[state.lf.v];
      html += `<button class="fde-filter" type="button" data-f="all" aria-pressed="true" title="Clear the concept filter">${esc(c.name)} <small>✕</small></button>
        <p class="fde-cnote"><i data-lucide="${c.icon}"></i><span><b>${esc(c.name)}.</b> ${esc(c.desc)}
        ${c.href ? ` <a href="${c.href}">${esc(c.hrefLabel)} →</a>` : ""}</span></p>`;
    }
    box.innerHTML = html;
    box.querySelectorAll(".fde-filter").forEach(b => b.onclick = () => {
      const v = b.dataset.f; state.lf = v === "all" ? { t: "all" } : { t: "group", v };
      renderConcepts(); $("fdeConcepts").classList.add("is-in");
      renderLearnFilters(); renderCourses();
    });
    icons();
  }
  function visibleCourses() {
    if (state.lf.t === "group") return COURSES.filter(c => c.g === state.lf.v);
    if (state.lf.t === "phase") return PHASES[state.lf.v - 1].courses.map(id => byId[id]);
    if (state.lf.t === "concept") return conceptById[state.lf.v].courses.map(id => byId[id]);
    return COURSES;
  }
  function renderCourses() {
    const list = visibleCourses();
    $("fdeCourses").innerHTML = list.map(c => {
      const na = ASSIGNMENTS.filter(a => a.c.includes(c.id)).length;
      const np = PROJECTS.filter(p => p.uses.includes(c.id)).length;
      return `<button class="fde-cc" type="button" data-id="${c.id}" aria-pressed="${state.course === c.id}">
        <span class="top"><span class="lg">${c.logos.slice(0, 3).map(l => `<img src="${LOGO(l)}" alt="" loading="lazy">`).join("")}</span><span class="grp">${esc(GROUPS[c.g])}</span></span>
        <h4>${esc(c.name)}</h4><p>${esc(c.blurb)}</p>
        <span class="meta"><span>Wk ${esc(courseWeeks(c.id).map(w => w.replace(/^Weeks? /, "")).join(", "))}</span><span>${c.topics.length} topics</span><span>${na} asg</span><span>${np} proj</span></span>
      </button>`;
    }).join("");
    $("fdeCourses").querySelectorAll(".fde-cc").forEach(b => b.onclick = () => { state.course = b.dataset.id; renderCourses(); renderCourseDetail(); });
  }
  function renderCourseDetail() {
    const box = $("fdeCourseDetail"), c = byId[state.course];
    if (!c) { box.innerHTML = `<div class="fde-empty"><i data-lucide="mouse-pointer-click"></i><div><b>Pick a course</b><br>Its topics, assignments and projects appear here.</div></div>`; icons(); return; }
    const asg = ASSIGNMENTS.filter(a => a.c.includes(c.id)), prj = PROJECTS.filter(p => p.uses.includes(c.id));
    box.innerHTML = `<span class="fde-mono">${esc(GROUPS[c.g])} · ${esc(courseWeeks(c.id).join(", ") || "Throughout")}</span>
      <h3>${esc(c.name)}</h3><p>${esc(c.blurb)}</p>
      <h5>Topics</h5><ul class="fde-topics">${c.topics.map(t => `<li>${esc(t)}</li>`).join("")}</ul>
      ${(() => { const cs = CONCEPTS.filter(k => k.courses.includes(c.id)); return cs.length ? `<h5>Key concepts</h5><div class="fde-links">${cs.map(k => `<button class="fde-link" type="button" data-concept="${k.id}"><i data-lucide="${k.icon}"></i>${esc(k.name)}</button>`).join("")}</div>` : ""; })()}
      <h5>Practised in assignments</h5><div class="fde-links">${asg.length ? asg.map(a => `<button class="fde-link" type="button" data-asg="${a.id}">W${a.wk} · ${esc(a.title)}</button>`).join("") : `<span class="fde-hint">Covered in lessons</span>`}</div>
      <h5>Used in projects</h5><div class="fde-links">${prj.map(p => `<button class="fde-link" type="button" data-proj="${p.id}"><i data-lucide="${p.icon}"></i>${esc(p.name)}</button>`).join("") || `<span class="fde-hint">Supports all projects</span>`}</div>
      ${c.href ? `<h5>Course page</h5><div class="fde-links"><a class="fde-link is-solid" href="${c.href}">Open the ${esc(c.name)} course <i data-lucide="arrow-up-right"></i></a></div>` : ""}`;
    wireJumps(box); icons();
  }
  function openPhase(n) {
    state.lf = { t: "phase", v: n }; state.course = PHASES[n - 1].courses[0] || null;
    setTab("learn"); renderLearnFilters(); renderCourses(); renderCourseDetail(); scrollToDash();
  }

  /* ---- assignments ---- */
  const asgArea = a => a.c.length ? (a.wk >= 11 ? "fde" : byId[a.c[0]].g) : "fde";
  function renderAsgFilters() {
    const box = $("fdeAsgFilters");
    const opts = [["all", "All"], ["found", GROUPS.found], ["concepts", GROUPS.concepts], ["ai", GROUPS.ai], ["fde", GROUPS.fde]];
    box.innerHTML = `<span class="lbl">Filter by area</span>` + opts.map(([v, l]) => {
      const n = v === "all" ? ASSIGNMENTS.length : ASSIGNMENTS.filter(a => asgArea(a) === v).length;
      return `<button class="fde-filter" type="button" data-f="${v}" aria-pressed="${state.af === v}">${esc(l)}<small>${n}</small></button>`;
    }).join("");
    box.querySelectorAll(".fde-filter").forEach(b => b.onclick = () => { state.af = b.dataset.f; renderAsgFilters(); renderAsgList(); });
  }
  function renderAsgList() {
    const list = ASSIGNMENTS.filter(a => state.af === "all" || asgArea(a) === state.af);
    $("fdeAsgList").innerHTML = list.map(a => `<button class="fde-ar" type="button" data-id="${a.id}" aria-pressed="${state.asg === a.id}">
      <span class="w">Week<b>${a.wk}</b></span>
      <span><h4>${esc(a.title)}</h4><p>${esc(a.brief)}</p></span>
      <span class="tag">${esc(GROUPS[asgArea(a)])}</span></button>`).join("");
    $("fdeAsgList").querySelectorAll(".fde-ar").forEach(b => b.onclick = () => { state.asg = b.dataset.id; renderAsgList(); renderAsgDetail(); });
  }
  function renderAsgDetail() {
    const box = $("fdeAsgDetail"), a = ASSIGNMENTS.find(x => x.id === state.asg);
    if (!a) { box.innerHTML = `<div class="fde-empty"><i data-lucide="clipboard-list"></i><div><b>Pick an assignment</b><br>See the brief, the steps and what you hand in.</div></div>`; icons(); return; }
    const p = a.proj && projById[a.proj];
    box.innerHTML = `<span class="fde-mono">Week ${a.wk} · ${esc(GROUPS[asgArea(a)])}</span>
      <h3>${esc(a.title)}</h3><p>${esc(a.brief)}</p>
      <h5>Steps</h5><ol class="fde-steps">${a.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>
      <h5>You hand in</h5><div class="fde-deliv">${esc(a.deliv)}</div>
      <h5>FDE skill practised</h5><p style="font-size:.86rem">${esc(a.skill)}</p>
      ${a.c.length ? `<h5>Courses</h5><div class="fde-links">${a.c.map(id => `<button class="fde-link" type="button" data-course="${id}">${esc(byId[id].name)}</button>`).join("")}</div>` : ""}
      ${p ? `<h5>Feeds project</h5><div class="fde-links"><button class="fde-link is-solid" type="button" data-proj="${p.id}"><i data-lucide="${p.icon}"></i>${esc(p.name)}</button></div>` : ""}`;
    wireJumps(box); icons();
  }

  /* ---- projects ---- */
  function renderProjTabs() {
    $("fdePTabs").innerHTML = PROJECTS.map(p => `<button class="fde-pt" type="button" role="tab" data-id="${p.id}" aria-selected="${state.proj === p.id}">
      <i data-lucide="${p.icon}"></i><span style="color:inherit"><b>${esc(p.name)}</b><span>${esc(p.tag)}</span></span></button>`).join("");
    $("fdePTabs").querySelectorAll(".fde-pt").forEach(b => b.onclick = () => { state.proj = b.dataset.id; renderProjTabs(); renderProject(); });
    icons();
  }
  function renderProject() {
    const p = projById[state.proj];
    const asg = ASSIGNMENTS.filter(a => a.proj === p.id);
    const flow = p.flow.map(([t, s, l], i) => `${i ? '<span class="fde-arrow"></span>' : ""}<span class="fde-node"><img src="${LOGO(l)}" alt=""><span>${esc(t)}<small>${esc(s)}</small></span></span>`).join("");
    $("fdeProject").innerHTML = `
      <div class="fde-brief">
        <span class="fde-mono">Project · ${esc(p.name)}</span>
        <h3>${esc(p.title)}</h3>
        <blockquote><b>Customer brief.</b> ${esc(p.brief)}</blockquote>
        <h5 class="fde-mono" style="color:var(--muted);margin-bottom:6px">Architecture</h5>
        <div class="fde-flow">${flow}</div>
        <h5 class="fde-mono" style="color:var(--muted);margin:16px 0 6px">Milestones</h5>
        <ul class="fde-mile">${p.miles.map(([w, t]) => `<li><b>${esc(w)}</b><span>${esc(t)}</span></li>`).join("")}</ul>
      </div>
      <div class="fde-side">
        <div class="fde-box"><h5>Deliverables · tick them off</h5><div class="fde-checks">${p.deliv.map((d, i) => `<label><input type="checkbox" id="dl-${p.id}-${i}"><span>${esc(d)}</span></label>`).join("")}</div></div>
        <div class="fde-box"><h5>Stack</h5><div class="fde-logos">${p.stack.map(l => `<span><img src="${LOGO(l)}" alt="">${esc(l.replace(/-/g, " "))}</span>`).join("")}</div></div>
        <div class="fde-box"><h5>Built from these assignments</h5><div class="fde-links">${asg.map(a => `<button class="fde-link" type="button" data-asg="${a.id}">W${a.wk} · ${esc(a.title)}</button>`).join("")}</div>
          <h5 style="margin-top:12px">Courses used</h5><div class="fde-links">${p.uses.map(id => `<button class="fde-link" type="button" data-course="${id}">${esc(byId[id].name)}</button>`).join("")}</div></div>
      </div>`;
    wireJumps($("fdeProject")); icons(); animateFlow();
  }
  function animateFlow() {
    const els = [...$("fdeProject").querySelectorAll(".fde-node,.fde-arrow")];
    els.forEach(e => e.classList.remove("is-in"));
    els.forEach((e, i) => setTimeout(() => e.classList.add("is-in"), reduced ? 0 : 80 + i * 70));
  }

  // cross-links between courses, assignments and projects
  function wireJumps(root) {
    root.querySelectorAll("[data-asg]").forEach(b => b.onclick = () => { state.asg = b.dataset.asg; state.af = "all"; setTab("asg"); renderAsgFilters(); renderAsgList(); renderAsgDetail(); scrollToDash(); });
    root.querySelectorAll("[data-proj]").forEach(b => b.onclick = () => { state.proj = b.dataset.proj; setTab("proj"); renderProjTabs(); renderProject(); scrollToDash(); });
    root.querySelectorAll("[data-concept]").forEach(b => b.onclick = () => openConcept(b.dataset.concept));
    root.querySelectorAll("[data-course]").forEach(b => b.onclick = () => { state.course = b.dataset.course; state.lf = { t: "all" }; setTab("learn"); renderLearnFilters(); renderCourses(); renderCourseDetail(); scrollToDash(); });
  }

  /* ------------------------------------------------------- section nav */
  function initJumpNav() {
    const links = [...document.querySelectorAll(".fde-jump a")];
    const secs = links.map(a => document.querySelector(a.getAttribute("href")));
    const obs = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) links.forEach((a, i) => a.classList.toggle("is-on", secs[i] === en.target));
    }), { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(s => s && obs.observe(s));
  }

  document.addEventListener("DOMContentLoaded", () => {
    initDeck();
    initTimeline();
    initDashboard();
    initJumpNav();
    icons();
  });
})();
