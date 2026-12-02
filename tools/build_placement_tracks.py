"""Apply the soft-skills track layout to every placement page.

Placement is split into three tracks, each in its own folder with its own colour and
animated background:

    communication-skills/   red     dotted voice-ripple circles   (body.pa-track-comm)
    job-readiness/          yellow  lighting-up honeycomb         (body.pa-track-job)
    interview-prep/         green   low-poly triangle surface     (body.pa-track-int)

placement-assistance/index.html is the overview for all three (saffron, mixed shapes).
Shared styles and scripts live in placement-assistance/assets/: placement.css/js (guide
layout, action plans) and tracks.css/js (track colours, background canvas, track bar).

TRACKS below is the source of truth for which guides exist and in what order. After
adding, removing or reordering a guide, edit TRACKS and run from the repo root:

    python tools/build_placement_tracks.py

On every placement page this (re)writes: the body track class, the tracks.css/js
includes, the background <canvas>, the left sidebar, the track bar at the top of <main>,
the Previous/Next pager, the hero kicker ("Track · Guide i of n"), the overview roadmap and
the "data-overall" progress keys. Everything else on the page is left alone. Safe to re-run.
"""
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
OVERVIEW = "placement-assistance/index.html"

TRACKS = [
    {"id": "comm", "name": "Communication Skills", "short": "Communication", "folder": "communication-skills",
     "hub": "communication-skills/index.html", "tagline": "Speak clearly, confidently, in simple English",
     "guides": [
         ("index", "campaign", "Communication Skills", "Clear English beats fancy English"),
         ("communication-skill-prep", "mic", "Communication Skill Prep", "Read aloud and get an instant score"),
         ("technical-spoken-english", "translate", "Technical Spoken English", "Five short chapters with exercises"),
         ("interview-talking-skills", "record_voice_over", "Interview Talking Skills", "Answer out loud, clearly and calmly"),
         ("group-discussion", "groups", "Group Discussion", "Speak up, add value, stand out"),
         ("confidence-mindset", "self_improvement", "Confidence &amp; Mindset", "Your college doesn&#x27;t decide your future"),
     ]},
    {"id": "job", "name": "Job Readiness", "short": "Job Readiness", "folder": "job-readiness",
     "hub": "job-readiness/index.html", "tagline": "Build a profile recruiters notice, then apply smart",
     "guides": [
         ("resume-prep", "description", "Resume Prep", "A 1-page resume that gets shortlisted"),
         ("cover-letters", "mail", "Cover Letters", "Short letters that sound like you"),
         ("linkedin-naukri", "badge", "LinkedIn &amp; Naukri Profile", "Make recruiters find you"),
         ("job-applications", "send", "Job Applications", "Apply smart, not just more"),
         ("off-campus-jobs", "travel_explore", "Off-Campus Job Hunt", "Jobs outside campus placements"),
     ]},
    {"id": "int", "name": "Interview Prep", "short": "Interview Prep", "folder": "interview-prep",
     "hub": "interview-prep/index.html", "tagline": "Clear the rounds and win the offer",
     "guides": [
         ("interview-prep", "record_voice_over", "Interview Prep", "Tell me about yourself, STAR stories"),
         ("aptitude-coding", "calculate", "Aptitude &amp; Coding Rounds", "Clear the online tests"),
         ("before-interview", "event_upcoming", "Before the Interview", "Research, documents, the night before"),
         ("during-interview", "forum", "During the Interview", "First impressions and answers"),
         ("after-interview", "mark_email_read", "After the Interview", "Follow-ups and next steps"),
         ("hr-round-salary", "handshake", "HR Round &amp; Salary Talk", "Negotiate with confidence"),
         ("handling-competition", "emoji_events", "Handling Competition", "Stand out among thousands"),
     ]},
]
for t in TRACKS:
    t["items"] = [(f'{t["folder"]}/{slug}.html', slug, ic, name, sub) for slug, ic, name, sub in t["guides"]]
ORDER = [(t, it) for t in TRACKS for it in t["items"]]
TOTAL = len(ORDER)


def rel(frm, to):
    """Link from root-relative page `frm` to root-relative `to` (pages are one folder deep)."""
    fd, (td, tf) = frm.rsplit("/", 1)[0], to.rsplit("/", 1)
    return tf if fd == td else f"../{to}"


def plan_steps(path):
    """Action-plan step count for a guide (0 if it has no plan)."""
    s = (ROOT / path).read_text(encoding="utf-8")
    m = re.search(r'<div class="pa-check" data-key="([^"]+)">(.*?)<div class="pa-celebrate', s, re.S)
    return (m.group(1), m.group(2).count("<label>")) if m else (None, 0)


PLANS = {p: plan_steps(p) for _, (p, *_rest) in ORDER}


def plan_attr(path):
    key, n = PLANS.get(path, (None, 0))
    return f"{key}:{n}" if key else ""


def track_plans(t):
    return ",".join(a for a in (plan_attr(p) for p, *_ in t["items"]) if a)


# ---------------------------------------------------------------- generated blocks
def sidebar(page, cur=None):
    """Track pages list only their own track; the overview lists all three."""
    on = lambda p: " on" if p == page else ""
    title = "In this track" if cur else "Placement Guides"
    out = [f'<aside class="pa-side" aria-label="{title}"><div class="pa-side-title">{title}</div>',
           f'<a class="pa-topic{on(OVERVIEW)}" href="{rel(page, OVERVIEW)}"><span class="msr">home</span>Placement overview</a>']
    for t in ([cur] if cur else TRACKS):
        out.append(f'<div class="pa-phase trk-head trk-{t["id"]}"><a href="{rel(page, t["hub"])}">'
                   f'<span class="trk-shape" aria-hidden="true"></span>{t["name"]}</a></div>')
        for p, _slug, ic, name, _sub in t["items"]:
            cur = ' aria-current="page"' if p == page else ""
            out.append(f'<a class="pa-topic trk-{t["id"]}{on(p)}" href="{rel(page, p)}"{cur}><span class="msr">{ic}</span>{name}</a>')
    out.append("</aside>")
    return "".join(out)


def trackbar(page, cur):
    tabs = []
    for t in TRACKS:
        on = " on" if cur is t else ""
        tabs.append(
            f'<a class="trk-tab trk-{t["id"]}{on}" href="{rel(page, t["hub"])}" data-plans="{track_plans(t)}">'
            f'<span class="trk-shape" aria-hidden="true"></span>'
            f'<span class="trk-tab-txt"><b>{t["short"]}</b><small>{len(t["items"])} guides</small></span>'
            f'<span class="trk-pct" title="Action-plan progress"><em>0%</em></span></a>')
    steps = ""
    if cur:
        lis = []
        for i, (p, _slug, ic, name, _sub) in enumerate(cur["items"], 1):
            on = " on" if p == page else ""
            ac = ' aria-current="page"' if p == page else ""
            pa = plan_attr(p)
            lis.append(f'<li><a class="trk-step{on}" href="{rel(page, p)}"{ac}{f" data-plan=\"{pa}\"" if pa else ""}>'
                       f'<span class="n">{i}</span><span class="t">{name}</span></a></li>')
        steps = f'<ol class="trk-steps" aria-label="{cur["name"]} guides">{"".join(lis)}</ol>'
    return (f'<!-- TRACKBAR:START --><nav class="trk-bar" aria-label="Soft-skills tracks">'
            f'<div class="trk-tabs">{"".join(tabs)}</div>{steps}</nav><!-- TRACKBAR:END -->')


def pager(page):
    i = next(k for k, (_, it) in enumerate(ORDER) if it[0] == page)
    arrow = lambda d: f'<span class="msr" style="font-size:16px;">arrow_{d}</span>'
    if i == 0:
        prev = f'<a href="{rel(page, OVERVIEW)}"><small>{arrow("back")}Back to</small>All guides</a>'
    else:
        prev = f'<a href="{rel(page, ORDER[i-1][1][0])}"><small>{arrow("back")}Previous</small>{ORDER[i-1][1][3]}</a>'
    if i == TOTAL - 1:
        nxt = f'<a class="next" href="../why-tinitiate.html"><small>Next{arrow("forward")}</small>Why TinitiateAI</a>'
    else:
        t_next, it = ORDER[i + 1]
        label = it[3] if t_next is ORDER[i][0] else f'{t_next["name"]}: {it[3]}'
        nxt = f'<a class="next" href="{rel(page, it[0])}"><small>Next{arrow("forward")}</small>{label}</a>'
    return f'<nav class="pa-pager">{prev}{nxt}</nav>'


def roadmap(page):
    cols = []
    for k, t in enumerate(TRACKS, 1):
        tiles = "".join(f'<a class="pa-tile" href="{rel(page, p)}"><span class="ic"><span class="msr">{ic}</span></span>'
                        f'<span><b>{name}</b><small>{sub}</small></span></a>' for p, _s, ic, name, sub in t["items"])
        cols.append(f'<div class="pa-phase-col pa-reveal trk-col trk-{t["id"]}"><h3><span class="n">{k}</span>{t["name"]}</h3>'
                    f'<p>{t["tagline"]}</p>{tiles}<a class="trk-open" href="{rel(page, t["hub"])}">Open the {t["short"]} track'
                    f'<span class="msr">arrow_forward</span></a></div>')
    return ('<section class="pa-section pa-reveal" id="roadmap"><div class="pa-section-head"><span class="pa-ico">'
            '<span class="msr">route</span></span><h2>Three tracks: resume to offer letter</h2></div>'
            f'<div class="pa-phase-grid trk-roadmap">{"".join(cols)}</div></section>')


# ---------------------------------------------------------------- apply
SIDE_RE = re.compile(r'<aside class="pa-side".*?</aside>', re.S)
PAGER_RE = re.compile(r'<nav class="pa-pager">.*?</nav>', re.S)
BAR_RE = re.compile(r'<!-- TRACKBAR:START -->.*?<!-- TRACKBAR:END -->', re.S)
ROADMAP_RE = re.compile(r'<section class="pa-section pa-reveal" id="roadmap">.*?</section>', re.S)
KICKER_RE = re.compile(r'(<header class="pa-hero[^"]*">.*?<span class="pa-kicker"><span class="msr"[^>]*>[a-z_]+</span>)[^<]*(</span>)', re.S)


def apply(page, cur):
    path = ROOT / page
    s = path.read_text(encoding="utf-8")
    o = s

    # body classes
    def body(m):
        cls = [c for c in m.group(1).split() if not c.startswith("pa-track-") and c != "trk-anim"]
        cls += ["trk-anim"] + ([f'pa-track-{cur["id"]}'] if cur else [])
        return f'<body class="{" ".join(cls)}">'
    s = re.sub(r'<body class="([^"]*)">', body, s, count=1)

    # header badge names the track
    badge = cur["name"] if cur else "Placement Assistance"
    s = re.sub(r'<span class="master-brand-badge">[^<]*</span>', f'<span class="master-brand-badge">{badge}</span>', s, count=1)

    # includes + canvas
    if "tracks.css" not in s:
        s = re.sub(r'(<link rel="stylesheet" href="[^"]*placement\.css">)',
                   lambda m: m.group(1) + f'\n  <link rel="stylesheet" href="{rel(page, "placement-assistance/assets/css/tracks.css")}">', s, count=1)
    if "tracks.js" not in s:
        s = s.replace("</body>", f'<script src="{rel(page, "placement-assistance/assets/js/tracks.js")}"></script>\n</body>', 1)
    if 'class="trk-bg"' not in s:
        s = re.sub(r'(<body class="[^"]*">)', r'\1\n  <canvas class="trk-bg" aria-hidden="true"></canvas>', s, count=1)

    if SIDE_RE.search(s):
        s = SIDE_RE.sub(lambda m: sidebar(page, cur), s, count=1)

    bar = trackbar(page, cur)
    if BAR_RE.search(s):
        s = BAR_RE.sub(lambda m: bar, s, count=1)
    else:
        s = re.sub(r'(<main[^>]*>)', lambda m: m.group(1) + bar, s, count=1)

    item = next((it for _, it in ORDER if it[0] == page), None)
    if item and PAGER_RE.search(s):
        s = PAGER_RE.sub(lambda m: pager(page), s, count=1)
    if item and 'class="pa-shell"' in s:
        i = [it[0] for it in cur["items"]].index(page) + 1
        s = KICKER_RE.sub(lambda m: f'{m.group(1)}{cur["name"]} · Guide {i} of {len(cur["items"])}{m.group(2)}', s, count=1)

    if page == OVERVIEW:
        s = ROADMAP_RE.sub(lambda m: roadmap(page), s, count=1)
        s = re.sub(r'data-overall="[^"]*"', f'data-overall="{",".join(track_plans(t) for t in TRACKS)}"', s, count=1)
        s = re.sub(r"\d+ step-by-step guides(?: in three tracks)? that take you", f"{TOTAL} step-by-step guides in three tracks that take you", s)
        s = s.replace("Four clear phases, from getting ready to winning the offer.", "Three clear tracks, from speaking well to winning the offer.")
    elif cur and page == cur["hub"] and 'data-overall="' in s:
        s = re.sub(r'data-overall="[^"]*"', f'data-overall="{track_plans(cur)}"', s, count=1)

    if s != o:
        path.write_text(s, encoding="utf-8", newline="\n")
        return True
    return False


def main():
    pages = [(OVERVIEW, None)]
    for t in TRACKS:
        pages += [(p.relative_to(ROOT).as_posix(), t) for p in sorted((ROOT / t["folder"]).glob("*.html"))]
    changed = [p for p, t in pages if apply(p, t)]
    print(f"updated {len(changed)} of {len(pages)} placement page(s)")


if __name__ == "__main__":
    main()
