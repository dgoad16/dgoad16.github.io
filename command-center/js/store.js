const KEY = "gwg-command-center-v1";
const POLL_MS = 60000;

function freshLocal() {
  return { v: 1, decisions: {}, steps: {}, tasks: [], emails: {}, todos: {}, outbox: [] };
}

function uid(prefix) {
  if (typeof crypto !== "undefined" && crypto.randomUUID) return prefix + crypto.randomUUID();
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function loadLocal() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshLocal();
    const data = JSON.parse(raw);
    if (!data || data.v !== 1) return freshLocal();
    return {
      v: 1,
      decisions: data.decisions || {},
      steps: data.steps || {},
      tasks: Array.isArray(data.tasks) ? data.tasks : [],
      emails: data.emails || {},
      todos: data.todos || {},
      outbox: Array.isArray(data.outbox) ? data.outbox : [],
    };
  } catch {
    return freshLocal();
  }
}

export const state = {
  remote: null,
  local: loadLocal(),
  fatal: "",
  syncError: "",
  syncWarned: false,
  lastSync: null,
  shown: {},
  toasts: [],
  view: "command",
  drawer: null,
  palette: null,
  modal: null,
  listening: false,
  clientSide: "all",
  inboxBucket: "all",
  socialId: "instagram",
  emailBuffer: null,
  focusTarget: null,
  writebackNote: "",
};

let notify = () => {};
let lastRaw = "";

export function setNotifier(fn) {
  notify = fn;
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state.local));
  } catch {
    notify("This browser blocked local storage. The change stays on screen until reload.");
  }
}

export function commit(kind, payload) {
  const entry = { id: uid("ob_"), kind, at: new Date().toISOString(), payload };
  state.local.outbox.push(entry);
  if (state.local.outbox.length > 200) {
    state.local.outbox.splice(0, state.local.outbox.length - 200);
  }
  persist();
  const hook = typeof window !== "undefined" ? window.GWG_WRITEBACK : null;
  if (typeof hook === "function") {
    try {
      Promise.resolve(hook(entry)).catch(() => {
        notify("Saved on this device. The write-back hook failed.");
      });
    } catch {
      notify("Saved on this device. The write-back hook failed.");
    }
  }
  return entry;
}

export function outboxDocument() {
  return {
    exportedAt: new Date().toISOString(),
    note: "Local outbox from this browser. Nothing was sent to a server.",
    outbox: state.local.outbox,
  };
}

export function toast(text) {
  state.toasts = state.toasts.filter((item) => item.text !== text);
  const item = { id: uid("t_"), text };
  state.toasts.push(item);
  notify("toast");
  setTimeout(() => {
    state.toasts = state.toasts.filter((t) => t.id !== item.id);
    notify("toast");
  }, 3600);
}

function cleanAgents(data) {
  if (!Array.isArray(data.agents)) return;
  data.agents = data.agents.filter((agent) => {
    const name = String(agent.name || "").toLowerCase();
    const id = String(agent.id || "").toLowerCase();
    return name !== "tester" && id !== "tester";
  });
}

export async function refresh() {
  try {
    const url = new URL("data.json", document.baseURI);
    url.searchParams.set("t", String(Date.now()));
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(String(res.status));
    const raw = await res.text();
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.agents)) throw new Error("shape");
    cleanAgents(data);
    const prev = state.remote?.updatedAt;
    const changed = raw !== lastRaw;
    const recovered = !!state.syncError;
    lastRaw = raw;
    if (changed) state.remote = data;
    state.lastSync = new Date();
    state.fatal = "";
    state.syncError = "";
    state.syncWarned = false;
    if (prev && data.updatedAt && prev !== data.updatedAt) toast("New update on the board.");
    return changed || recovered;
  } catch {
    state.syncError = "offline";
    if (!state.remote) state.fatal = "The board didn't load.";
    else if (!state.syncWarned) {
      state.syncWarned = true;
      toast("Couldn't refresh. Still showing the last copy.");
    }
    return false;
  }
}

export function startPolling() {
  setInterval(() => {
    refresh().then((changed) => notify(changed ? "render" : "sync"));
  }, POLL_MS);
}

export function agentById(id) {
  return state.remote?.agents?.find((agent) => agent.id === id) || null;
}

export function decisionOf(id) {
  return state.local.decisions[id] || null;
}

export function stepDone(project, step) {
  const key = project.id + ":" + step.id;
  if (Object.prototype.hasOwnProperty.call(state.local.steps, key)) return !!state.local.steps[key];
  return !!step.done;
}

export function projectProgress(project) {
  const steps = project.steps || [];
  if (!steps.length) return 0;
  const done = steps.filter((step) => stepDone(project, step)).length;
  return done / steps.length;
}

export function emailLocal(id) {
  return state.local.emails[id] || null;
}

export function todoDone(client, todo) {
  const key = client.id + ":" + todo.id;
  if (Object.prototype.hasOwnProperty.call(state.local.todos, key)) return !!state.local.todos[key];
  return !!todo.done;
}

export function davidTasks() {
  const remote = (state.remote?.tasks || []).filter((task) => task.source === "david");
  const ids = new Set(state.local.tasks.map((task) => task.id));
  return [...state.local.tasks, ...remote.filter((task) => !ids.has(task.id))].sort((a, b) =>
    String(b.createdAt).localeCompare(String(a.createdAt))
  );
}

export function tasksFor(agentId) {
  return davidTasks().filter((task) => task.agentId === agentId);
}

export function inboxCount() {
  if (!state.remote) return 0;
  const approvals = state.remote.approvals.filter((item) => !decisionOf(item.id)).length;
  const emails = state.remote.emails.filter(
    (item) => item.bucket === "needs_reply" && emailLocal(item.id)?.state !== "sent"
  ).length;
  return approvals + emails;
}

export function setStep(project, step, done) {
  state.local.steps[project.id + ":" + step.id] = done;
  commit("project.step", { projectId: project.id, stepId: step.id, label: step.label, done });
}

export function setTodo(client, todo, done) {
  state.local.todos[client.id + ":" + todo.id] = done;
  commit("client.todo", { clientId: client.id, todoId: todo.id, label: todo.label, done });
}

export function approveItem(item) {
  state.local.decisions[item.id] = { state: "approved", reason: "", at: new Date().toISOString() };
  if (item.completesStep) {
    const key = item.completesStep.projectId + ":" + item.completesStep.stepId;
    state.local.steps[key] = true;
  }
  commit("approval.approve", {
    id: item.id,
    title: item.title,
    completesStep: item.completesStep || null,
  });
}

export function denyItem(item, reason) {
  state.local.decisions[item.id] = {
    state: "denied",
    reason: reason || "",
    at: new Date().toISOString(),
  };
  commit("approval.deny", { id: item.id, title: item.title, reason: reason || "" });
}

export function undoDecision(item) {
  const prev = state.local.decisions[item.id];
  delete state.local.decisions[item.id];
  if (prev?.state === "approved" && item.completesStep) {
    delete state.local.steps[item.completesStep.projectId + ":" + item.completesStep.stepId];
  }
  commit("approval.undo", { id: item.id, previous: prev?.state || null });
  persist();
}

export function saveEmail(email, body, mode) {
  state.local.emails[email.id] = { state: mode, body, at: new Date().toISOString() };
  commit(mode === "sent" ? "email.send" : "email.edit", {
    id: email.id,
    subject: email.subject,
    body,
  });
}

export function undoEmail(email) {
  delete state.local.emails[email.id];
  commit("email.undo", { id: email.id, subject: email.subject });
  persist();
}

export function addTask(task) {
  state.local.tasks.unshift(task);
  commit("task.assign", { task });
}

export const POLL_SECONDS = POLL_MS / 1000;
