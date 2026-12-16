import {
  state,
  agentById,
  decisionOf,
  stepDone,
  projectProgress,
  emailLocal,
  todoDone,
  davidTasks,
  tasksFor,
  inboxCount,
} from "./store.js";
import {
  esc,
  num,
  money,
  greeting,
  longDate,
  weekday,
  clock,
  whenLabel,
  age,
  countdown,
  syncLabel,
  prose,
} from "./format.js";

const NAV = [
  ["command", "Command", "core"],
  ["inbox", "Inbox", "inbox"],
  ["clients", "Clients", "users"],
  ["social", "Social", "pulse"],
  ["projects", "Projects", "check"],
  ["money", "Money", "coin"],
  ["team", "Team", "team"],
];

const DEPTS = [
  { id: "marketing", label: "Marketing", short: "Marketing", color: "#49d96c", blurb: "Brand, content, social, video, search", ids: ["echo", "amp", "reel", "rank", "atlas"] },
  { id: "sales", label: "Sales and Clients", short: "Sales", color: "#6ee7a0", blurb: "Leads and past clients", ids: ["radar", "keeper"] },
  { id: "operations", label: "Operations", short: "Ops", color: "#8fd3c0", blurb: "Transactions and systems", ids: ["closer", "loop", "stack"] },
  { id: "money", label: "Money", short: "Money", color: "#b6f09a", blurb: "Books and investments", ids: ["ledger", "yield"] },
  { id: "office", label: "Office", short: "Office", color: "#a9c2b2", blurb: "Compliance, research, library, courses, intake, product", ids: ["shield", "scout", "index", "mentor", "triage", "blueprint"] },
];

const ACTIVITY = { active: 1, waiting: 0.6, blocked: 0.4, idle: 0.15 };
const DEAL_STAGES = ["offer", "contract", "inspection", "appraisal", "clear"];
const LOGO = "data:image/png;base64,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";

const BUYER = [["lead", "Lead"], ["consult", "Consult"], ["search", "Active search"], ["showing", "Showing"], ["offer", "Offer"], ["contract", "Under contract"], ["inspection", "Inspection"], ["appraisal", "Appraisal"], ["clear", "Clear to close"], ["closed", "Closed"]];
const SELLER = [["lead", "Lead"], ["consult", "Consult"], ["prep", "Listing prep"], ["live", "Live"], ["offer", "Offer"], ["contract", "Under contract"], ["inspection", "Inspection"], ["appraisal", "Appraisal"], ["clear", "Clear to close"], ["closed", "Closed"]];
const ALL = [["lead", "Lead"], ["consult", "Consult"], ["search", "Active search"], ["prep", "Listing prep"], ["showing", "Showing"], ["live", "Live"], ["offer", "Offer"], ["contract", "Under contract"], ["inspection", "Inspection"], ["appraisal", "Appraisal"], ["clear", "Clear to close"], ["closed", "Closed"]];

const STAGE_NAME = Object.fromEntries([...ALL, ["search", "Active search"], ["prep", "Listing prep"], ["showing", "Showing"], ["live", "Live"], ["contract", "Under contract"], ["clear", "Clear to close"]]);

function icon(name) {
  const paths = {
    core: '<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    inbox: '<path d="M3 12h5l2 3h4l2-3h5v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-6z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12l2.5-7h13L21 12" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    users: '<circle cx="9" cy="9" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="16" cy="10" r="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 18c.8-2.4 2.6-3.6 5-3.6s4.2 1.2 5 3.6M13 18c.4-1.6 1.5-2.6 3.2-2.6 1.6 0 2.7.8 3.3 2.2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    pulse: '<path d="M3 12h4l2-5 4 10 2-5h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',
    check: '<rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 12l2.5 2.5L16 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
    coin: '<ellipse cx="12" cy="7" rx="7" ry="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5 7v10c0 1.7 3.1 3 7 3s7-1.3 7-3V7" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    team: '<circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="6" cy="7" r="1.4" fill="currentColor"/><circle cx="18" cy="7" r="1.4" fill="currentColor"/><circle cx="6" cy="17" r="1.4" fill="currentColor"/><circle cx="18" cy="17" r="1.4" fill="currentColor"/>',
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name] || ""}</svg>`;
}

function seal(size) {
  return `<img class="seal" src="${LOGO}" width="${size}" height="${size}" alt="" decoding="async">`;
}

function statusWord(status) {
  return { active: "Active", waiting: "Waiting", blocked: "Blocked", idle: "Idle" }[status] || status || "";
}

function counter(key, value, asMoney = false) {
  const prev = state.shown[key];
  const from = prev == null ? 0 : prev;
  state.shown[key] = value;
  const shown = asMoney ? money(from) : num(from);
  return `<span data-count="${Number(value)}" data-from="${from}" ${asMoney ? 'data-money="1"' : ""}>${shown}</span>`;
}

function spark(values) {
  if (!values || values.length < 2) return "";
  const w = 120;
  const h = 28;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => {
    const x = (i / (values.length - 1)) * w;
    const y = h - 3 - ((v - min) / span) * (h - 6);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts}"></polyline></svg>`;
}

function areaChart(values, label) {
  if (!values || values.length < 2) return "";
  const w = 640;
  const h = 180;
  const pad = 12;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const coords = values.map((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - pad * 2);
    const y = pad + (1 - (v - min) / span) * (h - pad * 2);
    return [x, y];
  });
  const line = coords.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" ");
  const area = `${pad},${h - pad} ${line} ${(w - pad).toFixed(1)},${h - pad}`;
  const last = coords[coords.length - 1];
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
    <polygon points="${area}" fill="rgba(73,217,108,0.18)"></polygon>
    <polyline points="${line}" fill="none" stroke="#49d96c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>
    <circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="4.5" fill="#fafaf7"></circle>
  </svg>`;
}

function ring(ratio) {
  const pct = Math.round(ratio * 100);
  return `<span class="pr"><svg viewBox="0 0 44 44" aria-hidden="true"><circle class="track" cx="22" cy="22" r="18"></circle><circle class="progress" cx="22" cy="22" r="18" data-progress="${ratio}" transform="rotate(-90 22 22)"></circle></svg><span class="pr-pct">${pct}%</span></span>`;
}

function followerHistory() {
  const platforms = state.remote.social?.platforms || [];
  if (!platforms.length || platforms.some((p) => !p.history?.length)) return null;
  const n = Math.min(...platforms.map((p) => p.history.length));
  return Array.from({ length: n }, (_, i) => platforms.reduce((sum, p) => sum + p.history[i], 0));
}

function growth(history, back) {
  if (!history?.length) return 0;
  const last = history[history.length - 1];
  const prev = history[Math.max(0, history.length - 1 - back)];
  return last - prev;
}

function navButtons() {
  return NAV.map(([id, label]) => {
    const current = state.view === id ? ' aria-current="page"' : "";
    let badge = "";
    if (id === "inbox" && inboxCount()) badge = `<span class="badge">${inboxCount()}</span>`;
    if (id === "team" && davidTasks().length) badge = `<span class="badge">${davidTasks().length}</span>`;
    return `<button type="button" class="nav-btn" data-action="nav" data-view="${id}"${current}>${icon(id === "command" ? "core" : id === "clients" ? "users" : id === "social" ? "pulse" : id === "projects" ? "check" : id === "money" ? "coin" : id === "team" ? "team" : "inbox")}${badge}<span>${label}</span></button>`;
  }).join("");
}

function top() {
  const apple = /Mac|iPhone|iPad|iPod/.test(navigator.platform || "");
  const count = state.local.outbox.length;
  return `<header class="top">
    <div class="brand">${seal(42)}<h1>Go With Goad <span>Command Center</span></h1></div>
    <button type="button" class="prompt" data-action="open-palette"><span class="mic-dot" aria-hidden="true"></span><span class="hint">What do you need, David?</span><kbd>${apple ? "⌘K" : "Ctrl K"}</kbd></button>
    <div class="greet">
      <p class="hello">${esc(greeting())}</p>
      <p class="when">${esc(longDate())}</p>
      <p class="sync"><span class="live-dot"></span><span data-sync-label>${esc(syncLabel(state.lastSync, !!state.syncError))}</span>${state.remote.demo ? '<span class="demo-tag">Demo data</span>' : ""}<button type="button" class="text-btn" data-action="copy-json">Copy JSON${count ? " · " + count : ""}</button></p>
    </div>
  </header>`;
}

function stepButton(project, step) {
  const done = stepDone(project, step);
  return `<button type="button" class="step" role="checkbox" aria-checked="${done ? "true" : "false"}" data-action="toggle-step" data-project="${esc(project.id)}" data-step="${esc(step.id)}"><span class="box">${done ? "✓" : ""}</span><span>${esc(step.label)}</span></button>`;
}

function approvalCard(item) {
  const owner = agentById(item.owner);
  const decision = decisionOf(item.id);
  const actions = decision
    ? `<p class="decision" data-state="${esc(decision.state)}">${decision.state === "approved" ? "Approved" : "Denied"}${decision.reason ? " · " + esc(decision.reason) : ""}</p><button type="button" class="btn btn-ghost" data-action="undo-decision" data-id="${esc(item.id)}">Undo</button>`
    : `<div class="actions"><button type="button" class="btn btn-primary" data-action="approve" data-id="${esc(item.id)}">Approve</button><button type="button" class="btn btn-deny" data-action="deny" data-id="${esc(item.id)}">Deny</button></div>`;
  return `<article class="card${decision ? " is-done" : ""}">
    <button type="button" class="card-hit" data-action="open" data-type="approval" data-id="${esc(item.id)}">
      <span class="card-kicker"><span class="mini-dot" data-status="${esc(owner?.status || "active")}"></span>${esc(owner?.name || item.from)} · ${esc(item.kind)}</span>
      <span class="card-title">${esc(item.title)}</span>
      <span class="card-sum">${esc(item.summary)}</span>
    </button>
    ${actions}
  </article>`;
}

function projectCard(project) {
  const owner = agentById(project.owner);
  const ratio = projectProgress(project);
  const done = (project.steps || []).filter((step) => stepDone(project, step)).length;
  return `<article class="project">
    <button type="button" class="project-open" data-action="open" data-type="project" data-id="${esc(project.id)}">
      ${ring(ratio)}
      <span><span class="card-kicker">${esc(owner?.name || "")} · ${done}/${(project.steps || []).length}</span><span class="pr-title">${esc(project.title)}</span><span class="card-sum">${esc(project.summary)}</span></span>
    </button>
    <div class="steps">${(project.steps || []).map((step) => stepButton(project, step)).join("")}</div>
  </article>`;
}

function agentWaitsOnDavid(agent) {
  const owned = (state.remote.approvals || []).filter((item) => item.owner === agent.id);
  if (owned.length) return owned.some((item) => !decisionOf(item.id));
  return agent.waitingOn === "david";
}

function deptStats() {
  return DEPTS.map((dept) => {
    const agents = dept.ids.map((id) => agentById(id)).filter(Boolean);
    const activity = agents.length ? agents.reduce((sum, agent) => sum + (ACTIVITY[agent.status] ?? 0.3), 0) / agents.length : 0;
    const waiting = agents.filter(agentWaitsOnDavid);
    return { ...dept, agents, activity, waiting };
  });
}

function orbitChips() {
  const active = (state.remote.agents || []).filter((agent) => agent.id !== "jarvis" && agent.status === "active").length;
  const deals = (state.remote.clients || []).filter((client) => DEAL_STAGES.includes(client.stage)).length;
  return [
    { key: "wait", label: "Waiting on you", value: inboxCount(), view: "inbox" },
    { key: "agents", label: "Active agents", value: active, view: "team" },
    { key: "deals", label: "Deals in progress", value: deals, view: "clients" },
  ];
}

function chip(item, cls) {
  return `<button type="button" class="${cls}" data-action="nav" data-view="${item.view}" data-chip="${item.key}"${item.key === "wait" && item.value ? ' data-hot="1"' : ""}><b>${num(item.value)}</b><span>${esc(item.label)}</span></button>`;
}

function nodeButton(agent, dept) {
  const waits = agentWaitsOnDavid(agent);
  return `<button type="button" class="node" data-dept="${dept.id}" data-action="open" data-type="agent" data-id="${esc(agent.id)}" data-status="${esc(agent.status)}"${waits ? ' data-waits="1"' : ""} aria-label="${esc(agent.name + ", " + agent.role + ". " + statusWord(agent.status) + (waits ? ", waiting on you" : "") + ". " + agent.currentTask)}">
    <span class="orb" data-status="${esc(agent.status)}">${esc(agent.name.slice(0, 1))}</span><span class="node-name" aria-hidden="true">${esc(agent.name)}</span>
  </button>`;
}

function orbit() {
  const compact = window.matchMedia("(max-width: 759px)").matches;
  const depts = deptStats();
  const chips = orbitChips();
  const segs = depts.map((dept) => `<path class="dept-arc" data-dept="${dept.id}" data-size="${dept.ids.length}"${dept.waiting.length ? ' data-wait="1"' : ""} style="--c:${dept.color};--act:${dept.activity.toFixed(2)}"></path>`).join("");
  const nodes = compact ? "" : depts.map((dept) => dept.agents.map((agent) => nodeButton(agent, dept)).join("")).join("");
  const legend = depts.map((dept) => `<button type="button" class="dept-key" aria-label="${esc(dept.label + ", " + dept.agents.length + " agents" + (dept.waiting.length ? ", " + dept.waiting.length + " waiting on you" : ""))}" data-dept="${dept.id}" data-dept-key="${dept.id}" data-action="nav" data-view="team" style="--c:${dept.color}"${dept.waiting.length ? ' data-wait="1"' : ""}><i></i><span>${esc(compact ? dept.short : dept.label)}</span>${dept.waiting.length ? `<em>${dept.waiting.length}</em>` : ""}</button>`).join("");
  const scroller = compact
    ? `<div class="agent-scroller" aria-label="Agents by department">${depts.map((dept) => dept.agents.map((agent) => `<button type="button" class="agent-pill" data-dept="${dept.id}" data-action="open" data-type="agent" data-id="${esc(agent.id)}" style="--c:${dept.color}"${agentWaitsOnDavid(agent) ? ' data-waits="1"' : ""}><span class="orb" data-status="${esc(agent.status)}">${esc(agent.name.slice(0, 1))}</span><span><strong>${esc(agent.name)}</strong><em>${esc(statusWord(agent.status))} · ${esc(dept.short)}</em></span></button>`).join("")).join("")}</div>`
    : "";
  const waitingDepts = depts.filter((dept) => dept.waiting.length).map((dept) => dept.label);
  return `<section class="orbit-panel" data-mode="${compact ? "compact" : "full"}">
    <h2 class="sr">Agents by department</h2>
    <div class="stage" data-mode="${compact ? "compact" : "full"}" data-hl="">
      <svg class="orbit-svg" aria-hidden="true"><circle class="node-track"></circle><circle class="chip-track"></circle><g class="segs">${segs}</g><line class="connector"></line></svg>
      <span class="halo" aria-hidden="true"></span>
      <button type="button" class="core" data-action="jarvis" aria-label="Go With Goad. Open the Jarvis brief and command bar"><img src="${LOGO}" alt="" decoding="async" draggable="false"></button>
      <p class="powered">Powered by <b>Jarvis</b></p>
      ${compact ? "" : chips.map((item) => chip(item, "chip-orb")).join("")}
      ${nodes}
    </div>
    <div class="orbit-stats">${chips.map((item) => chip(item, "stat-chip")).join("")}</div>
    <div class="dept-legend">${legend}</div>
    <p class="sr" aria-live="polite">${waitingDepts.length ? "Waiting on you in " + esc(waitingDepts.join(", ")) : "Nothing is waiting on you."}</p>
    ${scroller}
  </section>`;
}

function commandView() {
  const featured = (state.remote.projects || []).filter((project) => project.featured);
  const openApprovals = (state.remote.approvals || []).filter((item) => !decisionOf(item.id));
  const decided = (state.remote.approvals || []).filter((item) => decisionOf(item.id));
  const tasks = davidTasks().slice(0, 3);
  const bullets = state.remote.brief?.bullets || [];
  const events = state.remote.today || [];
  const deadlines = state.remote.deadlines || [];
  const alerts = state.remote.alerts || [];
  const briefBits = bullets.map((item, i) => `<span class="brief-bit"><b>${String(i + 1).padStart(2, "0")}</b>${esc(item)}</span>`).join("");
  return `<div class="view view-command" id="main" tabindex="-1">
    <div class="cmd-top">
    <section class="brief">
      <button type="button" class="brief-line" data-action="jarvis" aria-label="Open the Jarvis brief"><span class="kicker">Brief</span>${briefBits}</button>
      <div class="brief-full"><div class="panel-h"><p class="kicker">Jarvis brief · Today</p><button type="button" class="text-btn" data-action="jarvis">Ask Jarvis</button></div><ol class="brief-list">${bullets.map((item, i) => `<li><span>${String(i + 1).padStart(2, "0")}</span><p>${esc(item)}</p></li>`).join("")}</ol></div>
    </section>
    <section class="alerts"><h2 class="kicker">Alerts</h2><div class="alert-row">${alerts.map((item) => `<button type="button" class="alert" data-level="${esc(item.level)}" data-action="open" data-type="agent" data-id="${esc(item.agent)}" title="${esc(item.text)}"><span class="kicker">${esc(item.level)}</span><span class="alert-text">${esc(item.text)}</span></button>`).join("")}</div></section>
    </div>
    <section class="ticker" aria-label="Today and deadlines"><div class="pills">
      ${events.map((ev) => `<button type="button" class="pill-btn" data-action="open" data-type="today" data-id="${esc(ev.id)}"><span>${esc(clock(ev.date, ev.time))}</span> ${esc(ev.title)}</button>`).join("")}
      ${deadlines.map((dl) => {
        const client = (state.remote.clients || []).find((item) => item.id === dl.clientId);
        const left = countdown(dl.dueAt);
        return `<button type="button" class="pill-btn warn" data-action="open" data-type="client" data-id="${esc(dl.clientId)}">${esc(dl.label)} · <span data-deadline="${esc(dl.dueAt)}">${esc(left.label)}</span>${client ? " · " + esc(client.name) : ""}</button>`;
      }).join("")}
    </div></section>
    <div class="command-grid">
      ${orbit()}
      <section class="panel needs"><div class="panel-h"><h2>Needs you</h2><button type="button" class="text-btn" data-action="nav" data-view="inbox">Inbox</button></div>
        ${tasks.length ? `<div class="cards">${tasks.map((task) => `<button type="button" class="assigned-item" data-action="open" data-type="task" data-id="${esc(task.id)}"><span class="card-kicker">Assigned · ${esc(task.agentName)}</span><span class="card-title">${esc(task.title)}</span></button>`).join("")}</div>` : ""}
        <div class="cards">${[...openApprovals, ...decided].map(approvalCard).join("") || '<p class="empty">You are clear. Nothing is waiting on a yes.</p>'}</div>
      </section>
      <section class="panel projects-panel"><div class="panel-h"><h2>Projects</h2><button type="button" class="text-btn" data-action="nav" data-view="projects">All projects</button></div>
        <div class="cards">${featured.map(projectCard).join("")}</div>
      </section>
    </div>
    ${scoreboard()}
  </div>`;
}

function scoreboard() {
  const hist = followerHistory();
  const metrics = (state.remote.scoreboard?.metrics || []).map((metric) => {
    if (metric.id === "followers" && hist) {
      const last = hist[hist.length - 1];
      const prev = hist[Math.max(0, hist.length - 8)];
      return { ...metric, value: last, delta: prev ? ((last - prev) / prev) * 100 : metric.delta, history: hist.slice(-14) };
    }
    return metric;
  });
  const funnelSteps = [
    ["Followers", metrics.find((m) => m.id === "followers")?.value || 0],
    ["Engaged", metrics.find((m) => m.id === "engaged")?.value || 0],
    ["Leads", metrics.find((m) => m.id === "leads")?.value || 0],
    ["Appointments", metrics.find((m) => m.id === "appointments")?.value || 0],
    ["Closings", metrics.find((m) => m.id === "closings")?.value || 0],
  ];
  const top = Math.max(1, funnelSteps[0][1]);
  const byId = Object.fromEntries(funnelSteps.map(([label, value], i) => {
    const prev = i ? funnelSteps[i - 1][1] : 0;
    const rate = i && prev ? (value / prev) * 100 : null;
    const share = value > 0 ? Math.log10(value + 1) / Math.log10(top + 1) : 0;
    return [label.toLowerCase(), { width: Math.max(8, Math.round(share * 100)), rate }];
  }));
  return `<section class="scoreboard" aria-label="Scoreboard. Show up, say it plain, close.">
    <div class="score-head"><h2 class="kicker">Scoreboard</h2><p class="funnel-caption">Show up · Say it plain · Close</p></div>
    <ul class="metrics">${metrics.map((metric, i) => {
      const down = Number(metric.delta) < 0;
      const bar = byId[String(metric.label).toLowerCase()] || { width: 8, rate: null };
      const step = bar.rate == null ? "Top of funnel" : `${bar.rate < 1 ? bar.rate.toFixed(1) : Math.round(bar.rate)}% of the previous step`;
      return `<li class="metric" style="--w:${bar.width}%;--i:${i}"><p class="label">${esc(metric.label)}</p><p class="value">${counter("score-" + metric.id, metric.value)}</p><p class="delta ${down ? "down" : ""}">${down ? "↓" : "↑"} ${Math.abs(Number(metric.delta)).toFixed(1)}%</p><span class="f-bar" role="img" aria-label="${esc(step)}"><i></i></span>${spark(metric.history)}</li>`;
    }).join("")}</ul>
  </section>`;
}

function inboxView() {
  const bucket = state.inboxBucket;
  const chips = [["all", "All"], ["decisions", "Decisions"], ["needs_reply", "Needs reply"], ["waiting", "Waiting"], ["fyi", "FYI"]];
  const approvals = state.remote.approvals || [];
  const emails = (state.remote.emails || []).filter((email) => bucket === "all" || bucket === email.bucket);
  const showDecisions = bucket === "all" || bucket === "decisions";
  const showMail = bucket !== "decisions";
  return `<div class="view" id="main" tabindex="-1"><header class="page-head"><h2>Inbox</h2><p class="dek">Demo notes only. Approving a reply queues it on this device. Nothing is emailed.</p></header>
    <div class="chips">${chips.map(([id, label]) => `<button type="button" class="chip" data-action="bucket" data-bucket="${id}" aria-pressed="${bucket === id ? "true" : "false"}">${label}</button>`).join("")}</div>
    ${showDecisions ? `<section><h3 class="kicker">Decisions</h3><div class="cards">${approvals.map(approvalCard).join("")}</div></section>` : ""}
    ${showMail ? `<section><h3 class="kicker">Email</h3><div class="cards">${emails.map(emailCard).join("") || '<p class="empty">Nothing in this pile.</p>'}</div></section>` : ""}
  </div>`;
}

function emailCard(email) {
  const local = emailLocal(email.id);
  const label = local?.state === "sent" ? "Queued to send" : local?.state === "edited" ? "Draft edited" : "";
  return `<article class="card${local?.state === "sent" ? " is-done" : ""}"><button type="button" class="card-hit" data-action="open" data-type="email" data-id="${esc(email.id)}">
    <span class="card-kicker"><span class="pill">${esc(email.fromType)}</span><span class="pill${email.priority === "high" ? " hot" : ""}">${esc(email.priority)}</span><span>${esc(age(email.receivedAt))}</span>${email.waitingOn ? `<span>Waiting · ${esc(email.waitingOn)}</span>` : ""}</span>
    <span class="card-title">${esc(email.subject)}</span>
    <span class="card-sum">${esc(email.fromName)} · ${esc(email.preview)}</span>
    ${label ? `<span class="decision" data-state="${local.state === "sent" ? "sent" : "approved"}">${label}</span>` : ""}
  </button></article>`;
}

function clientsView() {
  const side = state.clientSide;
  const stages = side === "buyer" ? BUYER : side === "seller" ? SELLER : ALL;
  const people = (state.remote.clients || []).filter((client) => side === "all" || client.side === side);
  return `<div class="view" id="main" tabindex="-1"><header class="page-head"><h2>Clients</h2><p class="dek">Fake names. These are not real clients, and this link is public.</p></header>
    <div class="chips">
      ${[["all", "All"], ["buyer", "Buyers"], ["seller", "Sellers"]].map(([id, label]) => `<button type="button" class="chip" data-action="side" data-side="${id}" aria-pressed="${side === id ? "true" : "false"}">${label}</button>`).join("")}
    </div>
    <section class="ticker" aria-label="Transaction deadlines"><div class="pills">${(state.remote.deadlines || []).map((dl) => {
      const client = (state.remote.clients || []).find((item) => item.id === dl.clientId);
      const left = countdown(dl.dueAt);
      return `<button type="button" class="pill-btn warn" data-action="open" data-type="client" data-id="${esc(dl.clientId)}">${esc(dl.label)} · <span data-deadline="${esc(dl.dueAt)}">${esc(left.label)}</span>${client ? " · " + esc(client.city) : ""}</button>`;
    }).join("")}</div></section>
    <div class="board">${stages.map(([id, label]) => {
      const cards = people.filter((client) => client.stage === id);
      return `<section class="col"><h3>${esc(label)} <span>${cards.length}</span></h3>${cards.map(clientCard).join("") || '<p class="empty">Clear</p>'}</section>`;
    }).join("")}</div></div>`;
}

function clientCard(client) {
  const openTodo = (client.todos || []).find((todo) => todo.who === "david" && !todoDone(client, todo)) || (client.todos || []).find((todo) => !todoDone(client, todo));
  return `<button type="button" class="client" data-action="open" data-type="client" data-id="${esc(client.id)}">
    <span class="card-kicker">${esc(client.side)} · ${esc(client.city)}</span>
    <strong>${esc(client.name)}</strong>
    <span class="where">${esc(client.property)}</span>
    <span class="next">${esc(client.next?.label || "")}${client.next?.at ? " · " + esc(whenLabel(client.next.at)) : ""}</span>
    ${openTodo ? `<span class="task-line">${esc(openTodo.who)} · ${esc(openTodo.label)}</span>` : ""}
  </button>`;
}

function socialView() {
  const platforms = state.remote.social?.platforms || [];
  const current = platforms.find((item) => item.id === state.socialId) || platforms[0];
  if (!current) return `<div class="view" id="main" tabindex="-1"><h2>Social</h2></div>`;
  const handle = current.id === "x" ? "@" + current.handle : current.handle;
  return `<div class="view" id="main" tabindex="-1"><header class="page-head"><h2>Social</h2><p class="dek">Demo counts. The handles are the public accounts. The numbers are not live.</p></header>
    <div class="platform-row">${platforms.map((item) => {
      const followers = item.history.at(-1);
      return `<button type="button" class="platform" data-action="platform" data-id="${esc(item.id)}" aria-pressed="${item.id === current.id ? "true" : "false"}"><span class="card-kicker">${esc(item.name)}</span><span class="card-title">${counter("soc-" + item.id, followers)}</span><span class="card-sum">${esc(item.id === "x" ? "@" + item.handle : item.handle)}</span><span class="delta">7d ${growth(item.history, 7) >= 0 ? "+" : "−"}${num(Math.abs(growth(item.history, 7)))} · 30d ${growth(item.history, item.history.length - 1) >= 0 ? "+" : "−"}${num(Math.abs(growth(item.history, item.history.length - 1)))}</span></button>`;
    }).join("")}</div>
    <section class="panel"><p class="kicker">${esc(current.name)} · ${esc(handle)} · 30 days</p>${areaChart(current.history, current.name + " followers, 30 days")}</section>
    <section><h3 class="kicker">Top posts this week</h3><div class="cards">${(current.posts || []).map((post) => `<button type="button" class="post" data-action="open" data-type="post" data-id="${esc(post.id)}"><span class="card-kicker">${esc(whenLabel(post.postedAt))}</span><span class="card-title">${esc(post.title)}</span><span class="card-sum">${num(post.reach)} reach · ${num(post.likes)} likes · ${num(post.comments)} comments</span></button>`).join("")}</div></section>
  </div>`;
}

function projectsView() {
  const content = state.remote.content || [];
  return `<div class="view" id="main" tabindex="-1"><header class="page-head"><h2>Projects</h2><p class="dek">Checklists save on this device. The week below is a demo calendar.</p></header>
    <section><h3 class="kicker">This week</h3><div class="cards">${content.map((item) => `<button type="button" class="cal-item" data-action="open" data-type="content" data-id="${esc(item.id)}"><span class="card-kicker">${esc(weekday(item.date))} · ${esc(item.time)} · ${esc(item.channel)} · ${esc(item.status)}</span><span class="card-title">${esc(item.title)}</span><span class="card-sum">${esc(agentById(item.owner)?.name || item.owner)}</span></button>`).join("")}</div></section>
    <section><h3 class="kicker">Checklists</h3><div class="cards">${(state.remote.projects || []).map(projectCard).join("")}</div></section>
  </div>`;
}

function moneyView() {
  const book = state.remote.money;
  const pending = (book.pending || []).reduce((sum, item) => sum + item.amount, 0);
  const net = book.mtdIncome - book.mtdExpenses;
  const maxPending = Math.max(...book.pending.map((item) => item.amount), 1);
  const maxExpense = Math.max(...book.expenses.map((item) => item.amount), 1);
  return `<div class="view" id="main" tabindex="-1"><header class="page-head"><h2>Money</h2><p class="dek">${esc(book.note)}</p></header>
    <div class="stat-row">
      <article class="stat"><span class="kicker">Pending pipeline</span><b>${counter("money-pending", pending, true)}</b></article>
      <article class="stat"><span class="kicker">Month income</span><b>${counter("money-in", book.mtdIncome, true)}</b></article>
      <article class="stat"><span class="kicker">Month expenses</span><b>${counter("money-out", book.mtdExpenses, true)}</b></article>
      <article class="stat"><span class="kicker">Month net</span><b>${counter("money-net", net, true)}</b></article>
    </div>
    <section class="panel"><h2>Commissions in motion</h2><div class="cards">${book.pending.map((item) => `<button type="button" class="money-line" data-action="open" data-type="money" data-id="${esc(item.id)}"><span class="row-between"><span>${esc(item.label)}</span><strong>${money(item.amount)}</strong></span><span class="card-sum">${esc(item.city)} · ${esc(item.side)} · ${esc(item.stage)} · est ${esc(item.expected)}</span><span class="bar"><span style="width:${Math.round((item.amount / maxPending) * 100)}%"></span></span></button>`).join("")}</div></section>
    <section class="panel"><h2>Expenses, month to date</h2><div class="cards">${book.expenses.map((item) => `<button type="button" class="money-line" data-action="open" data-type="money" data-id="${esc(item.id)}"><span class="row-between"><span>${esc(item.label)}</span><strong>${money(item.amount)}</strong></span><span class="bar"><span style="width:${Math.round((item.amount / maxExpense) * 100)}%"></span></span></button>`).join("")}</div></section>
  </div>`;
}

function teamView() {
  const tasks = davidTasks();
  const jarvis = agentById("jarvis");
  return `<div class="view" id="main" tabindex="-1"><header class="page-head"><h2>Team</h2><p class="dek">${(state.remote.agents || []).length} agents. No one named Tester is on this board.</p></header>
    <button type="button" class="client jarvis-card" data-action="open" data-type="agent" data-id="jarvis"><span class="orb" data-status="${esc(jarvis?.status || "active")}">J</span><span><span class="card-kicker">Chief of Staff</span><strong>Jarvis</strong><span class="task-line">${esc(jarvis?.currentTask || "")}</span></span></button>
    <section><div class="panel-h"><h3 class="kicker">Assigned by David</h3><button type="button" class="text-btn" data-action="copy-json">Copy JSON</button></div>
      ${tasks.length ? tasks.map((task) => `<button type="button" class="assigned-item" data-action="open" data-type="task" data-id="${esc(task.id)}"><span class="card-kicker">${esc(task.agentName)} · ${esc(task.priority)}${task.due ? " · due " + esc(task.due) : ""}</span><span class="card-title">${esc(task.title)}</span></button>`).join("") : '<p class="empty">Nothing assigned from this phone or laptop yet.</p>'}
    </section>
    ${DEPTS.map((dept) => `<section class="dept-block"><h3>${esc(dept.label)}</h3><p class="dek">${esc(dept.blurb)}</p>${dept.ids.map((id) => {
      const agent = agentById(id);
      if (!agent) return "";
      const extra = tasksFor(id).length;
      return `<button type="button" class="agent-row" data-action="open" data-type="agent" data-id="${esc(agent.id)}"><span class="orb" data-status="${esc(agent.status)}">${esc(agent.name.slice(0, 1))}</span><span><strong>${esc(agent.name)}</strong><em>${esc(agent.role)} · ${esc(agent.title)}</em><span class="task-line">${esc(agent.currentTask)}</span></span><span class="status-pill" data-status="${esc(agent.status)}">${esc(statusWord(agent.status))}${extra ? " · " + extra : ""}</span></button>`;
    }).join("")}</section>`).join("")}
  </div>`;
}

function sheet(kicker, title, sub, body, extra) {
  return `<div class="scrim drawer-back" data-action="close-drawer"><div class="drawer" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
    <header class="drawer-h"><div><p class="kicker">${kicker}</p><h2 id="drawer-title">${title}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}</div><button type="button" class="icon-btn" data-field="drawer-close" data-action="close-drawer" aria-label="Close">×</button></header>
    <div class="drawer-b">${body}</div>
    <footer class="drawer-f">${extra || ""}<button type="button" class="btn btn-ghost" data-action="assign-context">Assign task</button></footer>
  </div></div>`;
}

function drawer() {
  const d = state.drawer;
  if (!d || !state.remote) return "";
  if (d.type === "agent") return agentDrawer(d.id);
  if (d.type === "approval") return approvalDrawer(d.id);
  if (d.type === "project") return projectDrawer(d.id);
  if (d.type === "email") return emailDrawer(d.id);
  if (d.type === "client") return clientDrawer(d.id);
  if (d.type === "post") return postDrawer(d.id);
  if (d.type === "content") return contentDrawer(d.id);
  if (d.type === "today") return todayDrawer(d.id);
  if (d.type === "money") return moneyDrawer(d.id);
  if (d.type === "task") return taskDrawer(d.id);
  return "";
}

function agentDrawer(id) {
  const agent = agentById(id);
  if (!agent) return "";
  const dept = DEPTS.find((item) => item.ids.includes(id));
  const assigned = tasksFor(id);
  const alerts = (state.remote.alerts || []).filter((item) => item.agent === id).map((item) => `<li><span>${esc(item.level)}</span><span>${esc(item.text)}</span></li>`).join("");
  const updates = (agent.updates || []).map((item) => `<li><span>${esc(whenLabel(item.at))}</span><span>${esc(item.text)}</span></li>`).join("");
  const queue = (agent.queue || []).map((item) => `<li><span>${esc(item.title)}</span><span>${esc(item.status)}${item.due ? " · " + esc(item.due) : ""}</span></li>`).join("");
  const mine = assigned.map((task) => `<li><button type="button" data-action="open" data-type="task" data-id="${esc(task.id)}">${esc(task.title)}</button></li>`).join("");
  return sheet(
    esc(agent.role),
    esc(agent.name),
    esc(agent.title + (dept ? " · " + dept.label : " · Command")),
    `<p class="status-pill" data-status="${esc(agent.status)}">${esc(statusWord(agent.status))}</p><p>${esc(agent.currentTask)}</p>${alerts ? `<h3 class="kicker">On the board</h3><ul class="timeline">${alerts}</ul>` : ""}<h3 class="kicker">Assigned by David</h3>${mine ? `<ul class="files">${mine}</ul>` : "<p class='empty'>None yet.</p>"}<h3 class="kicker">Queue</h3>${queue ? `<ul class="files">${queue}</ul>` : "<p class='empty'>Queue is clear.</p>"}<h3 class="kicker">Recent updates</h3><ul class="timeline">${updates}</ul>`,
    ""
  );
}

function approvalDrawer(id) {
  const item = (state.remote.approvals || []).find((entry) => entry.id === id);
  if (!item) return "";
  const decision = decisionOf(id);
  const files = (item.attachments || []).map((file) => `<li><span>${esc(file.name)}</span><span>${esc(file.note || "")}</span></li>`).join("");
  const actions = decision
    ? `<p class="decision" data-state="${esc(decision.state)}">${decision.state === "approved" ? "Approved" : "Denied"}${decision.reason ? " · " + esc(decision.reason) : ""}</p><button type="button" class="btn btn-ghost" data-action="undo-decision" data-id="${esc(item.id)}">Undo</button>`
    : `<button type="button" class="btn btn-primary" data-action="approve" data-id="${esc(item.id)}">Approve</button><button type="button" class="btn btn-deny" data-action="deny" data-id="${esc(item.id)}">Deny</button>`;
  return sheet(esc(item.kind), esc(item.title), `From ${esc(item.from)}`, `<p>${esc(item.context || "")}</p><p class="prose">${prose(item.body)}</p>${files ? `<ul class="files">${files}</ul>` : ""}`, actions);
}

function projectDrawer(id) {
  const project = (state.remote.projects || []).find((entry) => entry.id === id);
  if (!project) return "";
  const owner = agentById(project.owner);
  return sheet(esc(owner?.name || ""), esc(project.title), `${Math.round(projectProgress(project) * 100)}%`, `<p>${esc(project.detail || project.summary)}</p><div class="steps">${(project.steps || []).map((step) => stepButton(project, step)).join("")}</div>`, "");
}

function emailDrawer(id) {
  const email = (state.remote.emails || []).find((entry) => entry.id === id);
  if (!email) return "";
  const local = emailLocal(id);
  const body = state.emailBuffer?.id === id ? state.emailBuffer.body : (local?.body || email.suggestedReply || "");
  const dirty = body.trim() !== (local?.body || email.suggestedReply || "").trim();
  const sent = local?.state === "sent";
  const actions = sent
    ? `<p class="decision" data-state="sent">Queued on this device. Nothing was emailed.</p><button type="button" class="btn btn-ghost" data-action="undo-email" data-id="${esc(email.id)}">Undo</button>`
    : `<button type="button" class="btn btn-primary" data-action="send-email" data-id="${esc(email.id)}">Approve & send</button><button type="button" class="btn btn-ghost" data-role="email-edit" data-action="email-edit" data-id="${esc(email.id)}">${dirty ? "Save edit" : "Edit"}</button>`;
  return sheet(
    esc(email.fromType) + " · " + esc(email.priority),
    esc(email.subject),
    `${esc(email.fromName)} · ${esc(age(email.receivedAt))}`,
    `<p class="prose">${prose(email.body)}</p><div class="reply"><p class="kicker">Suggested reply</p><label class="field"><span>Draft in David's voice</span><textarea data-field="email-body" ${sent ? "readonly" : ""}>${esc(body)}</textarea></label></div>`,
    actions
  );
}

function clientDrawer(id) {
  const client = (state.remote.clients || []).find((entry) => entry.id === id);
  if (!client) return "";
  const timeline = (client.timeline || []).map((item) => `<li><span>${esc(whenLabel(item.at))}</span><span>${esc(item.label)}</span></li>`).join("");
  const docs = (client.documents || []).map((doc) => `<li><span>${esc(doc.label)}</span><span>${esc(doc.status)}</span></li>`).join("");
  const todos = (client.todos || []).map((todo) => {
    const done = todoDone(client, todo);
    return `<button type="button" class="step" role="checkbox" aria-checked="${done ? "true" : "false"}" data-action="toggle-todo" data-client="${esc(client.id)}" data-todo="${esc(todo.id)}"><span class="box">${done ? "✓" : ""}</span><span>${esc(todo.who)} · ${esc(todo.label)}</span></button>`;
  }).join("");
  return sheet(
    esc(client.side),
    esc(client.name),
    `${esc(STAGE_NAME[client.stage] || client.stage)} · ${esc(client.city)} ${esc(client.property)}`,
    `<p class="next">${esc(client.next?.label || "")}${client.next?.at ? " · " + esc(whenLabel(client.next.at)) : ""}</p><h3 class="kicker">Timeline</h3><ul class="timeline">${timeline}</ul><h3 class="kicker">Documents</h3><ul class="docs">${docs}</ul><h3 class="kicker">To-dos</h3><div class="steps">${todos}</div><p class="note">Usual hands on a file: Closer, Loop, or Keeper.</p>`,
    ""
  );
}

function postDrawer(id) {
  let found = null;
  for (const platform of state.remote.social?.platforms || []) {
    const post = (platform.posts || []).find((item) => item.id === id);
    if (post) found = { post, platform };
  }
  if (!found) return "";
  const { post, platform } = found;
  return sheet(esc(platform.name), esc(post.title), esc(whenLabel(post.postedAt)), `<p>${num(post.reach)} reach · ${num(post.likes)} likes · ${num(post.comments)} comments</p><p>${esc(post.note || "")}</p>`, "");
}

function contentDrawer(id) {
  const item = (state.remote.content || []).find((entry) => entry.id === id);
  if (!item) return "";
  const owner = agentById(item.owner);
  return sheet(esc(item.channel), esc(item.title), `${esc(weekday(item.date))} · ${esc(item.time)} · ${esc(item.status)}`, `<p>Owner ${esc(owner?.name || item.owner)}.</p><p>${esc(item.note || "")}</p>`, "");
}

function todayDrawer(id) {
  const item = (state.remote.today || []).find((entry) => entry.id === id);
  if (!item) return "";
  const extra = item.clientId ? `<button type="button" class="btn btn-ghost" data-action="open" data-type="client" data-id="${esc(item.clientId)}">Open the client file</button>` : "";
  return sheet(esc(item.kind), esc(item.title), `${esc(clock(item.date, item.time))} · ${esc(item.place || "")}`, `<p>${esc(item.detail || "")}</p>`, extra);
}

function moneyDrawer(id) {
  const book = state.remote.money;
  const pending = (book.pending || []).find((item) => item.id === id);
  const expense = (book.expenses || []).find((item) => item.id === id);
  if (pending) return sheet("Pending", esc(pending.label), money(pending.amount), `<p>${esc(pending.city)} · ${esc(pending.side)} · ${esc(pending.stage)}</p><p>Estimated ${esc(pending.expected)}. Demo figure, not a real commission.</p>`, "");
  if (expense) return sheet("Expense", esc(expense.label), money(expense.amount), `<p>${esc(book.note)}</p>`, "");
  return "";
}

function taskDrawer(id) {
  const task = davidTasks().find((item) => item.id === id);
  if (!task) return "";
  return sheet(esc(task.agentName), esc(task.title), `${esc(task.priority)}${task.due ? " · due " + esc(task.due) : ""}`, `<p class="prose">${prose(task.instructions)}</p>${task.related?.label ? `<p class="note">About ${esc(task.related.label)}</p>` : ""}<p class="note">Saved on this device. Copy JSON to hand it to Jarvis.</p>`, "");
}

function palette() {
  if (!state.palette) return "";
  const p = state.palette;
  const groups = [["Command", ["jarvis"]], ...DEPTS.map((dept) => [dept.label, dept.ids])];
  const options = groups.map(([label, ids]) => {
    const opts = ids.map((id) => {
      const agent = agentById(id);
      if (!agent) return "";
      return `<option value="${esc(agent.id)}"${agent.id === p.agentId ? " selected" : ""}>${esc(agent.name)} · ${esc(agent.role)}</option>`;
    }).join("");
    return `<optgroup label="${esc(label)}">${opts}</optgroup>`;
  }).join("");
  const name = agentById(p.agentId)?.name || "agent";
  const priorities = ["low", "normal", "high"];
  const bullets = p.brief ? state.remote.brief?.bullets || [] : [];
  const recent = davidTasks().slice(0, 4).map((task) => `<li><span>${esc(task.agentName)}</span><span>${esc(task.title)}</span></li>`).join("");
  return `<div class="scrim palette-back" data-action="close-palette"><div class="palette${p.brief ? " is-jarvis" : ""}" role="dialog" aria-modal="true" aria-labelledby="palette-title">
    <header class="drawer-h"><div class="palette-id">${p.brief ? `<img src="${LOGO}" alt="" width="44" height="44">` : ""}<div><p class="kicker">${p.brief ? "Powered by Jarvis" : "Jarvis · Command bar"}</p><h2 id="palette-title">What do you need, David?</h2></div></div><button type="button" class="icon-btn" data-field="palette-close" data-action="close-palette" aria-label="Close">×</button></header>
    ${bullets.length ? `<section class="palette-brief"><p class="kicker">Today's brief</p><ol class="brief-list">${bullets.map((item, i) => `<li><span>${String(i + 1).padStart(2, "0")}</span><p>${esc(item)}</p></li>`).join("")}</ol></section>` : ""}
    <div class="composer"><button type="button" class="mic" data-action="mic" aria-pressed="${state.listening ? "true" : "false"}" aria-label="Dictate a task"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6 11a6 6 0 0 0 12 0M12 17v4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>
      <textarea data-field="palette-text" rows="3" placeholder="Tell Jarvis who and what. Try @Echo…">${esc(p.text || "")}</textarea></div>
    <label class="field"><span>Agent</span><select data-field="palette-agent">${options}</select></label>
    ${p.hint ? `<p class="note">${esc(p.hint)}</p>` : ""}
    ${p.related?.label ? `<p class="note">About ${esc(p.related.label)}</p>` : ""}
    <div class="field"><span class="seg-label">Priority</span><div class="seg" role="radiogroup" aria-label="Priority">${priorities.map((level) => `<button type="button" role="radio" data-action="priority" data-value="${level}" aria-checked="${p.priority === level ? "true" : "false"}">${level}</button>`).join("")}</div></div>
    <label class="field"><span>Due, optional</span><input data-field="palette-due" type="date" value="${esc(p.due || "")}"></label>
    <footer class="palette-f"><button type="button" class="btn btn-primary" data-action="send-task">Send to ${esc(name)}</button><button type="button" class="btn btn-ghost" data-action="copy-json">Copy as JSON</button><button type="button" class="btn btn-ghost" data-action="open-selected-agent">Open agent</button></footer>
    ${recent ? `<h3 class="kicker">Assigned by David</h3><ul class="files">${recent}</ul>` : ""}
    <p class="note">Ctrl or ⌘ Enter sends. Nothing leaves this browser until a write-back is connected.</p>
  </div></div>`;
}

function modal() {
  if (!state.modal) return "";
  if (state.modal.type === "json") {
    return `<div class="scrim modal-back" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="json-title"><h2 id="json-title">Outbox JSON</h2><p class="note">Clipboard was blocked. Select the text and copy it.</p><textarea readonly data-field="json-out">${esc(state.modal.text)}</textarea><button type="button" class="btn btn-primary" data-action="close-modal">Done</button></div></div>`;
  }
  if (state.modal.type === "deny") {
    const item = (state.remote.approvals || []).find((entry) => entry.id === state.modal.id);
    return `<div class="scrim modal-back" data-action="close-modal"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="deny-title"><p class="kicker">Deny</p><h2 id="deny-title">${esc(item?.title || "This item")}</h2><label class="field"><span>Reason, optional</span><textarea data-field="deny-reason" placeholder="Tell the agent what to change.">${esc(state.modal.reason || "")}</textarea></label><div class="actions"><button type="button" class="btn btn-deny" data-action="confirm-deny">Deny</button><button type="button" class="btn btn-ghost" data-action="close-modal">Back</button></div></div></div>`;
  }
  return "";
}

function view() {
  if (state.view === "inbox") return inboxView();
  if (state.view === "clients") return clientsView();
  if (state.view === "social") return socialView();
  if (state.view === "projects") return projectsView();
  if (state.view === "money") return moneyView();
  if (state.view === "team") return teamView();
  return commandView();
}

export function markup() {
  if (!state.remote) {
    if (state.fatal) {
      return `<div class="boot-error"><h1>The board didn't load</h1><p>data.json didn't come back. Serve the docs folder instead of opening the file directly.</p><button type="button" class="btn btn-primary" data-action="retry">Try again</button></div>`;
    }
    return `<p class="boot"><span class="live-dot"></span> Bringing the board up…</p>`;
  }
  return `<div class="shell"><aside class="rail">${seal(36)}<nav aria-label="Sections">${navButtons()}</nav><p class="rail-foot"><a href="https://offmarketmindset.com" target="_blank" rel="noopener noreferrer">offmarketmindset.com</a></p></aside><div class="main">${top()}${view()}</div><nav class="tabbar" aria-label="Sections">${navButtons()}</nav>${drawer()}${palette()}${modal()}</div>`;
}

export function paintDynamic() {
  const sync = document.querySelector("[data-sync-label]");
  if (sync) sync.textContent = syncLabel(state.lastSync, !!state.syncError);
  document.querySelectorAll("[data-deadline]").forEach((el) => {
    const left = countdown(el.getAttribute("data-deadline"));
    el.textContent = left.label;
    el.classList.toggle("is-past", left.past);
  });
}
