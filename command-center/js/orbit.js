const TURN_SECONDS = 260;
const CHIP_TURN_SECONDS = 190;
const LABEL_GAP = 8;
const EDGE = 6;

let current = null;
let frame = 0;
let observer = null;

const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

function nowSeconds() {
  return performance.now() / 1000;
}

function polar(cx, cy, radius, deg) {
  const rad = (deg * Math.PI) / 180;
  return [cx + radius * Math.sin(rad), cy - radius * Math.cos(rad)];
}

function arcPath(cx, cy, radius, from, to) {
  const [x1, y1] = polar(cx, cy, radius, from);
  const [x2, y2] = polar(cx, cy, radius, to);
  const large = to - from > 180 ? 1 : 0;
  return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${radius.toFixed(2)} ${radius.toFixed(2)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

/**
 * Nodes keep fixed angles in the rotating frame, ordered by department with a wider
 * gap between departments. Labels sit radially outside their orb at a distance that
 * clears the orb for the label's own width and height, so neighbours never touch.
 */
function baseAngles(depts) {
  const count = depts.reduce((sum, dept) => sum + dept.size, 0);
  const gapUnits = 1.6;
  const unit = 360 / (count - depts.length + depts.length * gapUnits);
  const first = depts[0]?.size || 1;
  let angle = -((first - 1) * unit) / 2;
  const out = [];
  depts.forEach((dept) => {
    const start = angle;
    for (let i = 0; i < dept.size; i += 1) {
      out.push(angle);
      if (i < dept.size - 1) angle += unit;
    }
    dept.from = start - unit / 2 + 2.2;
    dept.to = angle + unit / 2 - 2.2;
    angle += unit * gapUnits;
  });
  return { angles: out, unit };
}

function measure(stage) {
  const nodes = [...stage.querySelectorAll(".node")];
  const labels = nodes.map((node) => node.querySelector(".node-name"));
  const orb = nodes[0]?.querySelector(".orb");
  return {
    nodes,
    labels,
    widths: labels.map((label) => label?.offsetWidth || 0),
    heights: labels.map((label) => label?.offsetHeight || 0),
    orbR: orb ? orb.offsetWidth / 2 : 18,
  };
}

function layout(stage) {
  const panel = stage.closest(".orbit-panel");
  const mode = stage.dataset.mode;
  const width = stage.clientWidth;
  let height = stage.clientHeight;
  if (!width || !height) return null;
  const cx = width / 2;
  let cy = height / 2;
  const svg = stage.querySelector(".orbit-svg");
  svg?.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg?.setAttribute("width", String(width));
  svg?.setAttribute("height", String(height));
  const core = stage.querySelector(".core");
  const powered = stage.querySelector(".powered");
  const chips = [...stage.querySelectorAll(".chip-orb")];
  const deptEls = [...stage.querySelectorAll(".dept-arc")];
  const depts = deptEls.map((el) => ({ el, id: el.dataset.dept, size: Number(el.dataset.size) || 1 }));

  if (mode === "compact") {
    const coreR = Math.min(62, (height - 34) / 2 - 10);
    const segR = coreR + 9;
    panel?.classList.add("chips-static");
    placeCore(core, powered, cx, cy - 12, coreR, segR, true);
    const { unit } = baseAngles(depts);
    depts.forEach((dept) => dept.el.setAttribute("d", arcPath(cx, cy - 12, segR, dept.from, dept.to)));
    svg?.querySelector(".segs")?.setAttribute("data-cx", `${cx}`);
    return { stage, panel, mode, cx, cy: cy - 12, coreR, segR, unit, nodes: [], chips: [], chipOrbit: false, depts, svg };
  }

  const chipW = chips.reduce((max, chip) => Math.max(max, chip.offsetWidth), 0);
  const chipH = chips.reduce((max, chip) => Math.max(max, chip.offsetHeight), 0);
  stage.style.setProperty("--name-size", "13.5px");
  let nameSize = 13.5;
  let m = measure(stage);
  let fit = null;
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const maxW = Math.max(40, ...m.widths);
    const maxH = Math.max(12, ...m.heights);
    let h = stage.clientHeight;
    let midY = h / 2;
    const geometry = (boxH, centerY) => {
      const radius = Math.max(
        110,
        Math.min(centerY - (m.orbR + LABEL_GAP + maxH + EDGE), cx - (m.orbR + LABEL_GAP + maxW + EDGE))
      );
      const coreR = Math.max(44, Math.min(86, radius * 0.3));
      const segR = coreR + 9;
      const chipReach = Math.hypot(chipW / 2, chipH / 2);
      const labelW = powered?.offsetWidth || 0;
      const labelH = powered?.offsetHeight || 0;
      const labelReach = Math.hypot(labelW / 2, coreR + labelH + 6);
      const innerMin = Math.max(segR + 8 + chipReach, labelReach + chipReach + 4);
      const outerMax = radius - m.orbR - 6 - chipReach;
      return { radius, coreR, segR, innerMin, outerMax, fits: chips.length > 0 && innerMin + 4 <= outerMax };
    };
    let g = geometry(h, midY);
    if (!g.fits && panel?.classList.contains("chips-static")) {
      const stats = panel.querySelector(".orbit-stats");
      const freed = stats ? stats.offsetHeight + (parseFloat(getComputedStyle(panel).rowGap) || 0) : 0;
      const grown = geometry(h + freed, (h + freed) / 2);
      if (grown.fits && freed) {
        panel.classList.remove("chips-static");
        h = stage.clientHeight;
        midY = h / 2;
        g = geometry(h, midY);
      }
    }
    const placed = baseAngles(depts);
    const crowded = labelsCollide(cx, midY, g.radius, placed.angles, m.widths, m.heights, m.orbR, width, h);
    fit = { g, h, midY, angles: placed.angles, unit: placed.unit, m };
    if (!crowded || nameSize <= 10.5) break;
    nameSize -= 0.5;
    stage.style.setProperty("--name-size", `${nameSize}px`);
    m = measure(stage);
  }
  const { g, midY, angles, unit } = fit;
  const { radius, coreR, segR } = g;
  cy = midY;
  height = fit.h;
  m = fit.m;
  svg?.setAttribute("viewBox", `0 0 ${width} ${height}`);
  svg?.setAttribute("height", String(height));
  placeCore(core, powered, cx, cy, coreR, segR, false);
  const chipOrbit = g.fits;
  panel?.classList.toggle("chips-static", !chipOrbit);
  const chipR = chipOrbit ? (g.innerMin + g.outerMax) / 2 : 0;

  depts.forEach((dept) => dept.el.setAttribute("d", arcPath(cx, cy, segR, dept.from, dept.to)));
  const track = svg?.querySelector(".node-track");
  if (track) {
    track.setAttribute("cx", String(cx));
    track.setAttribute("cy", String(cy));
    track.setAttribute("r", String(radius));
  }
  const chipTrack = svg?.querySelector(".chip-track");
  if (chipTrack) {
    chipTrack.setAttribute("cx", String(cx));
    chipTrack.setAttribute("cy", String(cy));
    chipTrack.setAttribute("r", String(chipOrbit ? chipR : 0));
  }

  return { stage, panel, mode, cx, cy, radius, coreR, segR, chipR, chipOrbit, unit, angles, depts, svg, chips, ...m };
}

function placeCore(core, powered, cx, cy, coreR, segR, pinLabel) {
  if (core) {
    core.style.width = `${coreR * 2}px`;
    core.style.height = `${coreR * 2}px`;
    core.style.left = `${cx - coreR}px`;
    core.style.top = `${cy - coreR}px`;
  }
  const halo = core?.parentElement?.querySelector(".halo");
  if (halo) {
    const size = coreR * 3.1;
    halo.style.width = `${size}px`;
    halo.style.height = `${size}px`;
    halo.style.left = `${cx - size / 2}px`;
    halo.style.top = `${cy - size / 2}px`;
  }
  if (powered) {
    powered.style.left = `${cx}px`;
    powered.style.top = `${cy + coreR + 4}px`;
  }
}

function phase(seconds, turn) {
  if (reduceQuery.matches && typeof window.__orbitSeconds !== "number") return 0;
  const t = typeof window.__orbitSeconds === "number" ? window.__orbitSeconds : seconds;
  return ((t % turn) / turn) * 360;
}

function labelBox(cx, cy, radius, deg, w, h, orbR) {
  const rad = (deg * Math.PI) / 180;
  const sin = Math.sin(rad);
  const cos = Math.cos(rad);
  const dist = orbR + LABEL_GAP + (Math.abs(sin) * w) / 2 + (Math.abs(cos) * h) / 2;
  const x = cx + Math.sin(rad) * radius + sin * dist - w / 2;
  const y = cy - Math.cos(rad) * radius - cos * dist - h / 2;
  return { x, y, w, h };
}

/** True when any upright label would touch another, or leave the stage, during a full turn. */
function labelsCollide(cx, cy, radius, angles, widths, heights, orbR, stageW, stageH) {
  const gap = 2;
  for (let turn = 0; turn < 360; turn += 5) {
    const boxes = angles.map((ang, i) => labelBox(cx, cy, radius, ang + turn, widths[i], heights[i], orbR));
    for (let i = 0; i < boxes.length; i += 1) {
      const a = boxes[i];
      if (a.x < 1 || a.y < 1 || a.x + a.w > stageW - 1 || a.y + a.h > stageH - 1) return true;
      for (let j = i + 1; j < boxes.length; j += 1) {
        let delta = Math.abs(angles[i] - angles[j]);
        delta = Math.min(delta, 360 - delta);
        if (delta > 50) continue;
        const b = boxes[j];
        if (a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y) return true;
      }
    }
  }
  return false;
}

function paint(state) {
  if (!state || !state.stage.isConnected) return;
  const t = nowSeconds();
  const turn = phase(t, TURN_SECONDS);
  const { cx, cy } = state;
  const segs = state.svg?.querySelector(".segs");
  segs?.setAttribute("transform", `rotate(${turn.toFixed(3)} ${cx} ${cy})`);
  if (state.mode === "compact") return;

  state.nodes.forEach((node, i) => {
    const deg = state.angles[i] + turn;
    const [x, y] = polar(cx, cy, state.radius, deg);
    node.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    const label = state.labels[i];
    if (label) {
      const rad = (deg * Math.PI) / 180;
      const sin = Math.sin(rad);
      const cos = Math.cos(rad);
      const w = state.widths[i];
      const h = state.heights[i];
      const dist = state.orbR + LABEL_GAP + (Math.abs(sin) * w) / 2 + (Math.abs(cos) * h) / 2;
      const lx = sin * dist - w / 2;
      const ly = -cos * dist - h / 2;
      label.style.transform = `translate3d(${lx.toFixed(2)}px, ${ly.toFixed(2)}px, 0)`;
    }
    node.dataset.x = x.toFixed(1);
    node.dataset.y = y.toFixed(1);
  });

  if (state.chipOrbit) {
    const chipTurn = -phase(t, CHIP_TURN_SECONDS);
    state.chips.forEach((chip, i) => {
      const deg = chipTurn + 60 + (360 / state.chips.length) * i;
      const [x, y] = polar(cx, cy, state.chipR, deg);
      chip.style.transform = `translate3d(${(x - chip.offsetWidth / 2).toFixed(2)}px, ${(y - chip.offsetHeight / 2).toFixed(2)}px, 0)`;
    });
  }

  const line = state.svg?.querySelector(".connector");
  const target = state.highlightNode ? state.stage.querySelector(`.node[data-id="${CSS.escape(state.highlightNode)}"]`) : null;
  if (line) {
    if (target) {
      const x = Number(target.dataset.x);
      const y = Number(target.dataset.y);
      const angle = Math.atan2(x - cx, cy - y);
      const sx = cx + Math.sin(angle) * (state.segR + 4);
      const sy = cy - Math.cos(angle) * (state.segR + 4);
      const ex = x - Math.sin(angle) * (state.orbR + 2);
      const ey = y + Math.cos(angle) * (state.orbR + 2);
      line.setAttribute("x1", sx.toFixed(2));
      line.setAttribute("y1", sy.toFixed(2));
      line.setAttribute("x2", ex.toFixed(2));
      line.setAttribute("y2", ey.toFixed(2));
      line.classList.add("on");
    } else line.classList.remove("on");
  }
}

function loop() {
  frame = 0;
  if (!current || !current.stage.isConnected) return;
  paint(current);
  if (reduceQuery.matches || document.hidden) return;
  frame = requestAnimationFrame(loop);
}

function start() {
  if (frame) cancelAnimationFrame(frame);
  frame = requestAnimationFrame(loop);
}

export function highlight(dept, nodeId) {
  if (!current) return;
  current.stage.dataset.hl = dept || "";
  current.panel?.querySelectorAll("[data-dept-key]").forEach((el) => {
    el.classList.toggle("is-hl", !!dept && el.dataset.deptKey === dept);
  });
  current.highlightNode = nodeId || null;
  paint(current);
}

export function mountOrbit() {
  const stage = document.querySelector(".stage");
  if (observer) observer.disconnect();
  if (!stage) {
    current = null;
    return;
  }
  const keepNode = current?.highlightNode || null;
  const keepDept = current?.stage?.dataset.hl || "";
  current = layout(stage);
  if (current && keepDept) highlight(keepDept, keepNode);
  observer = new ResizeObserver(() => {
    const fresh = layout(stage);
    if (fresh) {
      fresh.highlightNode = current?.highlightNode || null;
      current = fresh;
      start();
    }
  });
  observer.observe(stage);
  paint(current);
  start();
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) start();
});
reduceQuery.addEventListener("change", () => start());
