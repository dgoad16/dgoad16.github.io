import {
  state,
  setNotifier,
  refresh,
  startPolling,
  toast,
  outboxDocument,
  agentById,
  decisionOf,
  stepDone,
  emailLocal,
  todoDone,
  approveItem,
  denyItem,
  undoDecision,
  setStep,
  setTodo,
  saveEmail,
  undoEmail,
  addTask,
} from "./store.js";
import { markup, paintDynamic } from "./render.js";
import { mountOrbit, highlight } from "./orbit.js";
import { num, money } from "./format.js";

const VIEWS = new Set(["command", "inbox", "clients", "social", "projects", "money", "team"]);
let recognition = null;
const ringShown = new Map();
const SCROLLERS = [".needs", ".projects-panel", ".alert-row", ".pills", ".agent-scroller", ".board", ".drawer", ".palette", ".chip-row", ".cal", ".strip"];
let lastOverlay = { drawer: "", palette: false, modal: "" };

function readHash() {
  const hash = location.hash.replace(/^#\/?/, "");
  return VIEWS.has(hash) ? hash : "command";
}

function capture() {
  const el = document.activeElement;
  if (!el?.dataset?.field) return null;
  return { field: el.dataset.field, start: el.selectionStart, end: el.selectionEnd };
}

function restore(snap) {
  if (!snap) return;
  const el = document.querySelector(`[data-field="${snap.field}"]`);
  if (!el) return;
  el.focus();
  if (typeof el.setSelectionRange === "function" && snap.start != null) {
    try { el.setSelectionRange(snap.start, snap.end); } catch { /* date inputs */ }
  }
}

function paintToasts() {
  const root = document.getElementById("toasts");
  if (!root) return;
  const ids = new Set(state.toasts.map((item) => item.id));
  for (const el of [...root.children]) if (!ids.has(el.dataset.id)) el.remove();
  for (const item of state.toasts) {
    if (root.querySelector(`[data-id="${CSS.escape(item.id)}"]`)) continue;
    const el = document.createElement("div");
    el.className = "toast";
    el.dataset.id = item.id;
    el.setAttribute("role", "status");
    el.textContent = item.text;
    root.appendChild(el);
  }
}

function paintRings() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const length = 2 * Math.PI * 18;
  document.querySelectorAll(".progress").forEach((circle) => {
    const ratio = Math.max(0, Math.min(1, Number(circle.dataset.progress) || 0));
    const target = length * (1 - ratio);
    const key = circle.closest("[data-id]")?.dataset.id || "";
    const before = ringShown.get(key);
    ringShown.set(key, ratio);
    circle.style.strokeDasharray = String(length);
    if (reduce || before === ratio) {
      circle.style.strokeDashoffset = String(target);
      return;
    }
    circle.style.strokeDashoffset = String(length * (1 - (before ?? 0)));
    requestAnimationFrame(() => {
      circle.style.transition = "stroke-dashoffset 900ms ease";
      circle.style.strokeDashoffset = String(target);
    });
  });
}

function paintNumbers() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll("[data-count]").forEach((el) => {
    const target = Number(el.dataset.count);
    const from = Number(el.dataset.from);
    const asMoney = el.dataset.money === "1";
    const text = (value) => (asMoney ? money(value) : num(value));
    if (reduce || !Number.isFinite(from) || from === target) {
      el.textContent = text(target);
      return;
    }
    const started = performance.now();
    const tick = (now) => {
      const k = Math.min(1, (now - started) / 800);
      const eased = 1 - (1 - k) ** 3;
      el.textContent = text(Math.round(from + (target - from) * eased));
      if (k < 1 && el.isConnected) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function scrollKey() {
  return state.view + "|" + (state.drawer ? state.drawer.type + ":" + state.drawer.id : "") + "|" + (state.palette ? "p" : "");
}

function saveScroll() {
  const out = { key: scrollKey(), y: window.scrollY, view: document.querySelector(".view")?.scrollTop || 0, els: {} };
  for (const sel of SCROLLERS) {
    out.els[sel] = [...document.querySelectorAll(sel)].map((el) => [el.scrollLeft, el.scrollTop]);
  }
  return out;
}

function restoreScroll(saved, before) {
  const sameView = saved.key.split("|")[0] === state.view;
  if (!sameView) return;
  window.scrollTo(0, saved.y);
  const view = document.querySelector(".view");
  if (view) view.scrollTop = saved.view;
  for (const sel of SCROLLERS) {
    const overlay = sel === ".drawer" || sel === ".palette";
    if (overlay && before !== saved.key) continue;
    document.querySelectorAll(sel).forEach((el, i) => {
      const pos = saved.els[sel]?.[i];
      if (pos) { el.scrollLeft = pos[0]; el.scrollTop = pos[1]; }
    });
  }
}

function render() {
  const snap = capture();
  const scroll = saveScroll();
  const overlay = { drawer: state.drawer ? state.drawer.type + ":" + state.drawer.id : "", palette: !!state.palette, modal: state.modal?.type || "" };
  document.documentElement.style.setProperty("--t", `${(performance.now() / 1000).toFixed(3)}s`);
  document.getElementById("app").innerHTML = markup();
  if (overlay.drawer && overlay.drawer !== lastOverlay.drawer && !lastOverlay.drawer) document.querySelector(".drawer-back")?.classList.add("enter");
  if (overlay.palette && !lastOverlay.palette) document.querySelector(".palette-back")?.classList.add("enter");
  if (overlay.modal && overlay.modal !== lastOverlay.modal) document.querySelector(".modal-back")?.classList.add("enter");
  lastOverlay = overlay;
  restoreScroll(scroll, scrollKey());
  mountOrbit();
  paintRings();
  paintNumbers();
  paintDynamic();
  paintToasts();
  document.body.classList.toggle("lock", !!(state.drawer || state.palette || state.modal));
  if (state.focusTarget) {
    document.querySelector(`[data-field="${state.focusTarget}"]`)?.focus();
    state.focusTarget = null;
  } else restore(snap);
}

function mentioned(text) {
  const match = String(text || "").match(/@([A-Za-z][\w-]*)/);
  if (!match || !state.remote) return null;
  const query = match[1].toLowerCase();
  return state.remote.agents.find((agent) => agent.name.toLowerCase() === query || agent.id === query) || null;
}

function contextPrefill() {
  const drawer = state.drawer;
  const blank = { agentId: "jarvis", text: "", due: "", priority: "normal", related: null, hint: "" };
  if (!drawer || !state.remote) return blank;
  const data = state.remote;
  if (drawer.type === "agent") {
    const agent = agentById(drawer.id);
    return { ...blank, agentId: drawer.id, related: { type: "agent", id: drawer.id, label: agent?.name || drawer.id } };
  }
  if (drawer.type === "approval") {
    const item = data.approvals.find((entry) => entry.id === drawer.id);
    return { ...blank, agentId: item?.owner || "jarvis", related: { type: "approval", id: drawer.id, label: item?.title || "" } };
  }
  if (drawer.type === "project") {
    const item = data.projects.find((entry) => entry.id === drawer.id);
    return { ...blank, agentId: item?.owner || "jarvis", related: { type: "project", id: drawer.id, label: item?.title || "" } };
  }
  if (drawer.type === "email") {
    const item = data.emails.find((entry) => entry.id === drawer.id);
    return {
      ...blank,
      agentId: "triage",
      priority: item?.priority === "high" ? "high" : "normal",
      text: item ? `Handle the email: ${item.subject}` : "",
      related: { type: "email", id: drawer.id, label: item?.subject || "" },
      hint: "Suggested owner is Triage.",
    };
  }
  if (drawer.type === "client") {
    const item = data.clients.find((entry) => entry.id === drawer.id);
    return {
      ...blank,
      agentId: "closer",
      text: item ? `${item.name} (${item.side}, ${item.city}). ` : "",
      related: { type: "client", id: drawer.id, label: item?.name || "" },
      hint: "Usual hands: Closer, Loop, or Keeper.",
    };
  }
  if (drawer.type === "content") {
    const item = data.content.find((entry) => entry.id === drawer.id);
    return { ...blank, agentId: item?.owner || "echo", related: { type: "content", id: drawer.id, label: item?.title || "" } };
  }
  if (drawer.type === "post") return { ...blank, agentId: "amp", related: { type: "post", id: drawer.id, label: "Social post" } };
  if (drawer.type === "today") {
    const item = data.today.find((entry) => entry.id === drawer.id);
    return { ...blank, related: { type: "today", id: drawer.id, label: item?.title || "" } };
  }
  if (drawer.type === "money") return { ...blank, agentId: "ledger", related: { type: "money", id: drawer.id, label: "Money line" } };
  if (drawer.type === "task") {
    const task = state.local.tasks.find((entry) => entry.id === drawer.id);
    return { ...blank, agentId: task?.agentId || "jarvis", related: { type: "task", id: drawer.id, label: task?.title || "" } };
  }
  return blank;
}

function openPalette(prefill) {
  state.palette = {
    agentId: "jarvis",
    text: "",
    due: "",
    priority: "normal",
    related: null,
    hint: "",
    baseText: "",
    ...(prefill || {}),
  };
  state.focusTarget = "palette-text";
  render();
}

function openDrawer(type, id) {
  state.drawer = { type, id };
  if (type === "email") {
    const email = state.remote.emails.find((item) => item.id === id);
    const local = emailLocal(id);
    state.emailBuffer = { id, body: local?.body || email?.suggestedReply || "" };
  }
  state.focusTarget = type === "email" ? "email-body" : "drawer-close";
  render();
}

function closeTop() {
  if (state.modal) state.modal = null;
  else if (state.palette) state.palette = null;
  else if (state.drawer) state.drawer = null;
  else return;
  render();
}

async function copyJson() {
  const text = JSON.stringify(outboxDocument(), null, 2);
  try {
    await navigator.clipboard.writeText(text);
    toast(state.local.outbox.length ? "Outbox JSON copied." : "Copied an empty outbox.");
  } catch {
    state.modal = { type: "json", text };
    state.focusTarget = "json-out";
    render();
  }
}

function sendTask() {
  if (!state.palette) return;
  const text = (document.querySelector("[data-field=palette-text]")?.value ?? state.palette.text).trim();
  const agentId = document.querySelector("[data-field=palette-agent]")?.value || state.palette.agentId;
  const due = document.querySelector("[data-field=palette-due]")?.value || "";
  if (text.length < 3) {
    toast("Write the task first.");
    return;
  }
  const agent = agentById(agentId);
  if (!agent) {
    toast("Pick an agent.");
    return;
  }
  const task = {
    id: "task_" + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36)),
    agentId: agent.id,
    agentName: agent.name,
    title: text.split("\n")[0].slice(0, 80),
    instructions: text,
    due: due || null,
    priority: state.palette.priority || "normal",
    status: "assigned",
    source: "david",
    createdAt: new Date().toISOString(),
    related: state.palette.related || null,
  };
  addTask(task);
  state.palette = null;
  toast(`Assigned to ${agent.name}. Saved on this device.`);
  render();
}

function toggleMic() {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) {
    toast("Dictation isn't available in this browser. Type the task instead.");
    return;
  }
  if (recognition) {
    recognition.stop();
    return;
  }
  if (!state.palette) openPalette();
  recognition = new Speech();
  recognition.lang = "en-US";
  recognition.interimResults = true;
  recognition.continuous = false;
  state.listening = true;
  state.palette.baseText = state.palette?.text || "";
  render();
  recognition.onresult = (event) => {
    let said = "";
    for (const result of event.results) said += result[0].transcript;
    if (!state.palette) return;
    state.palette.text = `${state.palette.baseText || ""} ${said}`.trim();
    const hit = mentioned(state.palette.text);
    if (hit) state.palette.agentId = hit.id;
    const box = document.querySelector("[data-field=palette-text]");
    if (box) box.value = state.palette.text;
    const select = document.querySelector("[data-field=palette-agent]");
    if (select && hit) select.value = hit.id;
    const send = document.querySelector("[data-action=send-task]");
    if (send && hit) send.textContent = `Send to ${hit.name}`;
  };
  recognition.onerror = () => {
    toast("Mic didn't catch that. Type it instead.");
  };
  recognition.onend = () => {
    state.listening = false;
    recognition = null;
    render();
  };
  try {
    recognition.start();
  } catch {
    state.listening = false;
    recognition = null;
    toast("Mic didn't start. Type the task instead.");
    render();
  }
}

function onClick(event) {
  const el = event.target.closest("[data-action]");
  if (!el) return;
  if (el.classList.contains("scrim") && event.target !== el) return;
  const action = el.dataset.action;
  const id = el.dataset.id;
  if (action === "nav") {
    const view = el.dataset.view;
    if (location.hash.replace(/^#\/?/, "") === view) {
      state.view = view;
      state.drawer = null;
      state.palette = null;
      state.modal = null;
      render();
    } else location.hash = view;
    return;
  }
  if (action === "open") return openDrawer(el.dataset.type, id);
  if (action === "close-drawer") { state.drawer = null; render(); return; }
  if (action === "close-palette") { state.palette = null; state.listening = false; render(); return; }
  if (action === "close-modal") { state.modal = null; render(); return; }
  if (action === "open-palette") return openPalette();
  if (action === "jarvis") return openPalette({ brief: true });
  if (action === "assign-context") return openPalette(contextPrefill());
  if (action === "approve") {
    const item = state.remote.approvals.find((entry) => entry.id === id);
    if (!item || decisionOf(id)) return;
    approveItem(item);
    toast("Approved. Saved on this device.");
    render();
    return;
  }
  if (action === "deny") {
    state.modal = { type: "deny", id, reason: "" };
    state.focusTarget = "deny-reason";
    render();
    return;
  }
  if (action === "confirm-deny") {
    const item = state.remote.approvals.find((entry) => entry.id === state.modal?.id);
    if (!item) return;
    const reason = (document.querySelector("[data-field=deny-reason]")?.value || "").trim();
    denyItem(item, reason);
    state.modal = null;
    toast("Denied. Saved on this device.");
    render();
    return;
  }
  if (action === "undo-decision") {
    const item = state.remote.approvals.find((entry) => entry.id === id);
    if (!item) return;
    undoDecision(item);
    toast("Decision cleared on this device.");
    render();
    return;
  }
  if (action === "toggle-step") {
    const project = state.remote.projects.find((entry) => entry.id === el.dataset.project);
    const step = project?.steps?.find((entry) => entry.id === el.dataset.step);
    if (!project || !step) return;
    setStep(project, step, !stepDone(project, step));
    toast("Checklist saved on this device.");
    render();
    return;
  }
  if (action === "toggle-todo") {
    const client = state.remote.clients.find((entry) => entry.id === el.dataset.client);
    const todo = client?.todos?.find((entry) => entry.id === el.dataset.todo);
    if (!client || !todo) return;
    setTodo(client, todo, !todoDone(client, todo));
    toast("To-do saved on this device.");
    render();
    return;
  }
  if (action === "side") { state.clientSide = el.dataset.side; render(); return; }
  if (action === "bucket") { state.inboxBucket = el.dataset.bucket; render(); return; }
  if (action === "platform") { state.socialId = id; render(); return; }
  if (action === "priority") {
    if (!state.palette) return;
    state.palette.priority = el.dataset.value;
    el.parentElement?.querySelectorAll("[role=radio]").forEach((item) => item.setAttribute("aria-checked", item === el ? "true" : "false"));
    return;
  }
  if (action === "send-task") return sendTask();
  if (action === "mic") return toggleMic();
  if (action === "copy-json") return copyJson();
  if (action === "retry") { refresh().then(() => render()); return; }
  if (action === "open-selected-agent") {
    const agentId = document.querySelector("[data-field=palette-agent]")?.value || state.palette?.agentId;
    state.palette = null;
    openDrawer("agent", agentId);
    return;
  }
  if (action === "send-email") {
    const email = state.remote.emails.find((entry) => entry.id === id);
    if (!email) return;
    const body = document.querySelector("[data-field=email-body]")?.value ?? state.emailBuffer?.body ?? "";
    saveEmail(email, body, "sent");
    state.emailBuffer = { id, body };
    toast("Reply queued on this device. Nothing was emailed.");
    render();
    return;
  }
  if (action === "undo-email") {
    const email = state.remote.emails.find((entry) => entry.id === id);
    if (!email) return;
    undoEmail(email);
    state.emailBuffer = { id, body: email.suggestedReply || "" };
    toast("Email action cleared on this device.");
    render();
    return;
  }
  if (action === "email-edit") {
    const email = state.remote.emails.find((entry) => entry.id === id);
    const box = document.querySelector("[data-field=email-body]");
    const body = box?.value ?? "";
    const local = emailLocal(id);
    const baseline = (local?.body || email?.suggestedReply || "").trim();
    if (body.trim() === baseline) { box?.focus(); return; }
    saveEmail(email, body, "edited");
    state.emailBuffer = { id, body };
    toast("Edit saved on this device.");
    render();
  }
}

function onInput(event) {
  const el = event.target;
  const field = el.dataset?.field;
  if (!field) return;
  if (field === "palette-text" && state.palette) {
    state.palette.text = el.value;
    const hit = mentioned(el.value);
    if (hit) {
      state.palette.agentId = hit.id;
      const select = document.querySelector("[data-field=palette-agent]");
      if (select) select.value = hit.id;
      const send = document.querySelector("[data-action=send-task]");
      if (send) send.textContent = `Send to ${hit.name}`;
    }
  }
  if (field === "palette-due" && state.palette) state.palette.due = el.value;
  if (field === "palette-agent" && state.palette) {
    state.palette.agentId = el.value;
    const send = document.querySelector("[data-action=send-task]");
    if (send) send.textContent = `Send to ${agentById(el.value)?.name || "agent"}`;
  }
  if (field === "deny-reason" && state.modal) state.modal.reason = el.value;
  if (field === "email-body" && state.emailBuffer) {
    state.emailBuffer.body = el.value;
    const email = state.remote.emails.find((item) => item.id === state.emailBuffer.id);
    const local = email ? emailLocal(email.id) : null;
    const baseline = (local?.body || email?.suggestedReply || "").trim();
    const button = document.querySelector("[data-role=email-edit]");
    if (button) button.textContent = el.value.trim() === baseline ? "Edit" : "Save edit";
  }
}

function trapTab(event) {
  if (event.key !== "Tab") return;
  const root = document.querySelector(".palette-back, .modal-back, .drawer-back");
  if (!root) return;
  const items = [...root.querySelectorAll("button, a, input, textarea, select")].filter((el) => !el.disabled && el.offsetParent !== null);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
  else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
}

document.addEventListener("click", onClick);
document.addEventListener("input", onInput);
document.addEventListener("change", onInput);
document.addEventListener("keydown", (event) => {
  const meta = event.metaKey || event.ctrlKey;
  if (meta && event.key.toLowerCase() === "k") {
    event.preventDefault();
    if (state.palette) { state.palette = null; state.listening = false; render(); }
    else openPalette();
    return;
  }
  if (meta && event.key === "Enter" && state.palette) {
    event.preventDefault();
    sendTask();
    return;
  }
  if (event.key === "Escape") closeTop();
  trapTab(event);
});
window.addEventListener("hashchange", () => {
  state.view = readHash();
  state.drawer = null;
  state.palette = null;
  state.modal = null;
  render();
});
window.matchMedia("(max-width: 759px)").addEventListener("change", () => render());

function hoverTarget(event) {
  return event.target.closest?.("[data-dept]") || null;
}

function lightUp(el) {
  if (!el) return highlight("", null);
  highlight(el.dataset.dept, el.classList.contains("node") || el.classList.contains("agent-pill") ? el.dataset.id : null);
}

document.addEventListener("pointerover", (event) => {
  if (event.pointerType === "touch") return;
  const el = hoverTarget(event);
  if (el) lightUp(el);
});
document.addEventListener("pointerout", (event) => {
  if (event.pointerType === "touch") return;
  const el = hoverTarget(event);
  if (el && !el.contains(event.relatedTarget)) lightUp(document.activeElement?.closest?.("[data-dept]") || null);
});
document.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "touch") return;
  lightUp(hoverTarget(event));
});
document.addEventListener("focusin", (event) => {
  const el = hoverTarget(event);
  if (el && el.matches(":focus-visible")) lightUp(el);
});
document.addEventListener("focusout", (event) => {
  if (hoverTarget(event) && !event.relatedTarget?.closest?.("[data-dept]")) lightUp(null);
});

/**
 * Write-back seam. Assign window.GWG_WRITEBACK = (entry) => fetch(...)
 * entry is { id, kind, at, payload }. The board saves locally either way.
 */
setNotifier((msg) => {
  if (msg === "toast") paintToasts();
  else if (msg === "render") render();
  else if (msg === "sync") paintDynamic();
  else if (msg) toast(msg);
});

state.view = readHash();
refresh().then(() => {
  render();
  startPolling();
  setInterval(paintDynamic, 15000);
});
