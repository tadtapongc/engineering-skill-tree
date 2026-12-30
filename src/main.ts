import "@fontsource-variable/ibm-plex-sans";
import "./style.css";
import { createCamera } from "./camera.ts";
import { learningPath, MAJORS, nodes, requiredFor, specializations, topics, type Node, type Specialization } from "./data/index.ts";
import { sourcesOf, studySource } from "./data/sources.ts";
import type { Study } from "./data/study.ts";
import { isReady, missingBefore, parse, serialize, toMark } from "./progress.ts";
import layout from "./data/layout.json";
import specializationLayout from "./data/specialization-layout.json";
import type { MajorId } from "./data/types.ts";

type Details = {
  STUDY: Record<string, Study>;
  HELPFUL: Record<string, [string, string][]>;
  reasonsOf: (id: string) => string[];
};
let details: Details | null = null;
let detailsPromise: Promise<Details> | null = null;

function loadDetails() {
  if (details) return Promise.resolve(details);
  if (!detailsPromise) {
    detailsPromise = Promise.all([
      import("./data/study.ts"),
      import("./data/helpful.ts"),
      import("./reasons.ts"),
    ]).then(([studyModule, helpfulModule, reasonsModule]) => {
      details = { STUDY: studyModule.STUDY, HELPFUL: helpfulModule.HELPFUL, reasonsOf: reasonsModule.reasonsOf };
      if (selected) open(selected, false);
      if (search.value.trim()) showResults();
      return details;
    });
  }
  return detailsPromise;
}

const positions = { ...layout } as unknown as Record<string, [number, number]>;
const all = [...topics.values()];
const byId = <T extends Element>(id: string) => document.getElementById(id) as unknown as T;

const svg = byId<SVGSVGElement>("tree");
const popup = byId<HTMLElement>("popup");
const search = byId<HTMLInputElement>("search");
const results = byId<HTMLUListElement>("results");
const bar = byId<HTMLElement>("specializations");
const panel = byId<HTMLElement>("panel");
const go = byId<HTMLButtonElement>("go");
const phone = window.matchMedia("(max-width: 700px)");

function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> = {}, ...children: (Element | string)[]) {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
}

function draw<K extends keyof SVGElementTagNameMap>(tag: K, attributes: Record<string, string | number>, parent: Element) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  parent.append(element);
  return element;
}

// ---- Draw the tree ----

const treeRadius = Math.max(...[...nodes.keys()].map((id) => Math.hypot(...positions[id])));
const wedgeRadius = treeRadius + 200; // Room for the names below the outermost topics.
const rimRadius = wedgeRadius + 170; // The colored rim that carries the majors' names.
const badgeRadius = wedgeRadius + 270;
// How far the specialization names reach, up and down and to the sides.
let worldRadius = rimRadius;
let worldAcross = rimRadius;
let labelScale = 0;
const world = draw("g", {}, svg);
const camera = createCamera(svg, world, () => {
  placeFind();
  placeGo();
  if (camera.toScreen(0, 0).scale !== labelScale) placeLabels();
});

const sector = (2 * Math.PI) / MAJORS.length;
const wedges = new Map<MajorId, SVGGElement>();
MAJORS.forEach((major, i) => {
  const middle = i * sector - Math.PI / 2;
  const at = (angle: number, r: number) => `${r * Math.cos(angle)} ${r * Math.sin(angle)}`;
  const from = middle - sector / 2 + 0.012;
  const to = middle + sector / 2 - 0.012;
  const group = draw("g", { class: "wedge", "data-region": major.id }, world);
  draw("path", { d: `M${at(from, 420)} L${at(from, wedgeRadius)} A${wedgeRadius} ${wedgeRadius} 0 0 1 ${at(to, wedgeRadius)} L${at(to, 420)} A420 420 0 0 0 ${at(from, 420)}Z` }, group);
  draw("path", { class: "rim", d: `M${at(from, wedgeRadius + 12)} L${at(from, rimRadius)} A${rimRadius} ${rimRadius} 0 0 1 ${at(to, rimRadius)} L${at(to, wedgeRadius + 12)} A${wedgeRadius + 12} ${wedgeRadius + 12} 0 0 0 ${at(from, wedgeRadius + 12)}Z` }, group);
  // Names on the lower half run the other way so they are never upside down.
  const flip = Math.sin(middle) > 0.1;
  const radius = wedgeRadius + (flip ? 128 : 54);
  const arc = flip
    ? `M${at(to, radius)} A${radius} ${radius} 0 0 0 ${at(from, radius)}`
    : `M${at(from, radius)} A${radius} ${radius} 0 0 1 ${at(to, radius)}`;
  draw("path", { id: `arc-${major.id}`, d: arc, class: "arc" }, group);
  const text = draw("text", { class: "region-name" }, group);
  draw("textPath", { href: `#arc-${major.id}`, startOffset: "50%" }, text).textContent = major.name;
  wedges.set(major.id, group);
});

// ---- Specializations: a badge outside each major, and a small tree further out that stays hidden until opened ----

interface Place { group: SVGGElement; badge: SVGGElement; box: (typeof badges)[number]; x: number; y: number; radius: number }
const places = new Map<Specialization, Place>();
/** Six names at the top stand in two rows: how far along the sector each one is. */
const sixAtTop = [-0.38, -0.35, 0, 0, 0.335, 0.38];
const badges: { x: number; y: number; width: number; height: number }[] = [];
const alignBadges: (() => void)[] = [];
for (const [i, major] of MAJORS.entries()) {
  const own = specializations.filter((specialization) => specialization.major === major.id);
  own.forEach((specialization, k) => {
    const place = i === 0 && own.length === 6 ? sixAtTop[k] : (k + 0.5) / own.length - 0.5;
    const angle = i * sector - Math.PI / 2 + place * sector;
    const [ux, uy] = [Math.cos(angle), Math.sin(angle)];
    const lines = wrap(specialization.name, 17);
    lines[0] = `+ ${lines[0]}`; // Marks where each name starts, so two stacked names do not read as one.
    const width = Math.max(...lines.map((line) => line.length)) * 40 + 70;
    const height = lines.length * 80 + 40;
    // Each name moves outward until it is clear of the rim and of the names before it.
    let out = rimRadius;
    const touchesRim = () => Math.hypot(Math.max(0, Math.abs(out * ux) - width / 2), Math.max(0, Math.abs(out * uy) - height / 2)) < rimRadius + 45;
    const touches = (other: (typeof badges)[number]) =>
      Math.abs(other.x - out * ux) < (other.width + width) / 2 + 20 && Math.abs(other.y - out * uy) < (other.height + height) / 2 + 35;
    while (touchesRim() || badges.some(touches)) out += 10;
    // A name that stands behind another one gets no line from the rim.
    const behind = badges.some((other) => {
      const along = other.x * ux + other.y * uy;
      return along > 0 && along < out && Math.abs(other.x - along * ux) < other.width / 2 && Math.abs(other.y - along * uy) < other.height / 2;
    });
    badges.push({ x: out * ux, y: out * uy, width, height });
    worldAcross = Math.max(worldAcross, Math.abs(out * ux) + width / 2 + 20);
    worldRadius = Math.max(worldRadius, Math.abs(out * uy) + height / 2 + 20);
    // The small tree starts past its badge.
    const inner = Math.max(badgeRadius + 460, out + (Math.abs(ux) * width + Math.abs(uy) * height) / 2 + 460);
    let [halfWidth, depth] = [0, 0];
    for (const { id } of specialization.topics) {
      const [across, outward] = (specializationLayout as unknown as Record<string, [number, number]>)[id];
      halfWidth = Math.max(halfWidth, Math.abs(across));
      depth = Math.max(depth, outward);
      const r = inner + outward;
      positions[id] = [r * ux - across * uy, r * uy + across * ux];
    }
    const group = draw("g", { class: "specialization", "data-region": major.id }, world);
    const [w, h] = [halfWidth + 110, depth + 230];
    const corner = `translate(${(inner - 110) * ux} ${(inner - 110) * uy}) rotate(${(angle * 180) / Math.PI - 90})`;
    draw("rect", { class: "plate", x: -w, y: 0, width: 2 * w, height: h, rx: 40, transform: corner }, group);

    // The line is part of the wedge, so it passes behind every name.
    if (!behind) draw("line", { class: "leader", x1: rimRadius * ux, y1: rimRadius * uy, x2: out * ux, y2: out * uy }, wedges.get(major.id)!);
    const badge = draw("g", {
      class: "badge",
      transform: `translate(${out * ux} ${out * uy})`,
      "data-region": major.id,
      "data-specialization": specialization.id,
      role: "button",
      tabindex: 0,
      "aria-pressed": "false",
      "aria-label": `${specialization.name} specialization`,
    }, world);
    draw("rect", { x: -width / 2, y: -height / 2, width, height, rx: 12 }, badge);
    const text = draw("text", { y: -height / 2 + 4 }, badge);
    const spans = lines.map((line) => draw("tspan", { dy: 80 }, text));
    spans.forEach((span, n) => (span.textContent = lines[n]));
    // Wrapped lines start under the first word, after the plus. Names at the sides stand against the rim.
    const indent = 60;
    const side = Math.abs(ux) < 0.5 ? 0 : Math.sign(ux);
    const align = () => {
      const long = Math.max(...spans.map((span, n) => span.getComputedTextLength() + (n ? indent : 0)));
      const start = side > 0 ? 35 - width / 2 : side < 0 ? width / 2 - 35 - long : -long / 2;
      spans.forEach((span, n) => span.setAttribute("x", String(start + (n ? indent : 0))));
    };
    align();
    alignBadges.push(align);

    const middle = inner - 110 + h / 2;
    places.set(specialization, { group, badge, box: badges.at(-1)!, x: middle * ux, y: middle * uy, radius: Math.max(w, h / 2 + 60) });
  });
}
document.fonts?.ready.then(() => alignBadges.forEach((align) => align()));

const links = all.flatMap((node) =>
  node.needs.map((need) => {
    const home = node.specialization;
    const other = topics.get(need)!.specialization;
    // Links into a specialization from outside it are long, so they show only for a selected topic.
    const reach = home !== undefined && other !== home;
    const parent = home && !reach ? places.get(home)!.group : world;
    const [x2, y2] = positions[node.id];
    // Only one small tree is open at a time, so a link from another specialization starts at the edge of its button.
    const [x1, y1] = other && reach ? badgeEdge(places.get(other)!.box, x2, y2) : positions[need];
    // Long links fade so they do not hide the local structure; selecting a topic brings its links back.
    const strength = Math.max(0.22, Math.min(1, 240 / Math.hypot(x2 - x1, y2 - y1))).toFixed(2);
    return { from: need, to: node.id, reach, line: draw("line", { class: reach ? "link reach" : "link", "data-region": node.region, x1, y1, x2, y2, "stroke-opacity": strength }, parent) };
  }),
);

/** Where a line from the middle of a specialization button to a point leaves the button. */
function badgeEdge({ x, y, width, height }: Place["box"], toX: number, toY: number): [number, number] {
  const part = Math.min(width / 2 / Math.abs(toX - x), height / 2 / Math.abs(toY - y));
  return [x + (toX - x) * part, y + (toY - y) * part];
}

/** Splits a name into short lines so labels do not run into their neighbors. */
function wrap(name: string, width = 15): string[] {
  const lines: string[] = [];
  for (const word of name.split(" ")) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= width) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

const shapes = new Map<string, SVGGElement>();
const labels = new Map<string, { lines: number; chars: number }>();
for (const node of all) {
  const [x, y] = positions[node.id];
  const group = draw("g", {
    class: node.core ? "node core" : "node",
    transform: `translate(${x} ${y})`,
    "data-region": node.region,
    "data-id": node.id,
    role: "button",
    tabindex: 0,
    "aria-label": node.name,
  }, node.specialization ? places.get(node.specialization)!.group : world);
  const radius = node.core ? 19 : 10;
  draw("circle", { class: "halo", r: radius + 7 }, group);
  draw("circle", { class: "dot", r: radius }, group);
  const k = radius / 10;
  draw("path", { class: "check", d: `M${-4.5 * k} ${0.5 * k} L${-1.5 * k} ${3.5 * k} L${4.5 * k} ${-3.5 * k}` }, group);
  const label = draw("text", { y: radius + 4 }, group);
  const lines = wrap(node.name);
  labels.set(node.id, { lines: lines.length, chars: Math.max(...lines.map((line) => line.length)) });
  for (const line of lines) draw("tspan", { x: 0, dy: "1.05em" }, label).textContent = line;
  shapes.set(node.id, group);
}

// ---- Progress ----

const STORAGE_KEY = "engineering-skill-tree-progress";
const message = byId<HTMLElement>("message");
const progress = byId<HTMLElement>("progress");
const about = byId<HTMLDetailsElement>("about");
const progressToggle = byId<HTMLButtonElement>("progress-toggle");
const method = byId<HTMLElement>("method");
const methodToggle = byId<HTMLButtonElement>("method-toggle");
function load() {
  try {
    return parse(localStorage.getItem(STORAGE_KEY) ?? "") ?? new Set<string>();
  } catch {
    return new Set<string>(); // The browser blocks storage.
  }
}
let learned = load();
let messageTimer = 0;

function say(text: string, undo?: () => void) {
  message.replaceChildren(el("span", { textContent: text }));
  if (undo) message.append(el("button", { type: "button", textContent: "Undo", onclick: undo }));
  message.hidden = false;
  clearTimeout(messageTimer);
  messageTimer = window.setTimeout(() => (message.hidden = true), 10_000);
}

function setLearned(next: Set<string>, text: string, canUndo = true) {
  const before = learned;
  learned = next;
  try {
    localStorage.setItem(STORAGE_KEY, serialize(learned));
  } catch {
    text += " This browser could not save it, so export a file to keep it.";
  }
  say(text, canUndo ? () => setLearned(before, "Undone.", false) : undefined);
  showProgress();
}

function showProgress() {
  if (!selected) return refresh();
  open(selected);
  popup.querySelector<HTMLElement>(".mark button")!.focus({ preventScroll: true });
}

const plural = (count: number) => `${count} ${count === 1 ? "topic" : "topics"}`;
const topicsOf = (major: MajorId) => [...nodes.values()].filter((node) => node.majors.has(major)).map((node) => node.id);
const learnedIn = (ids: Iterable<string>) => [...ids].filter((id) => learned.has(id)).length;

/** The popup's controls for marking or unmarking this topic, with an optional shortcut to mark its whole path. */
function markButton(node: Node) {
  const done = learned.has(node.id);
  const missing = missingBefore(learned, node.id);
  const button = el("button", { type: "button", textContent: done ? "Unmark" : "Mark as learned" });
  button.addEventListener("click", () => {
    const next = new Set(learned);
    done ? next.delete(node.id) : next.add(node.id);
    setLearned(next, done ? `${node.name} unmarked.` : `${node.name} marked as learned.`);
  });
  const status = done
    ? (missing.length ? `✓ Learned (${plural(missing.length)} below unmarked)` : "✓ Learned")
    : (missing.length ? `Not ready yet: ${plural(missing.length)} to learn first` : "Ready to learn");
  const extra = missing.length ? [el("button", {
    type: "button",
    className: "path-mark",
    textContent: done ? `Also mark ${plural(missing.length)} below` : `Mark with its path (${missing.length + 1})`,
    onclick: () => {
      const next = new Set(learned);
      for (const id of [...missing, node.id]) next.add(id);
      setLearned(next, `${plural(done ? missing.length : missing.length + 1)} marked as learned.`);
    },
  })] : [];
  return el("div", { className: done ? "mark done" : "mark" }, el("span", { textContent: status }), button, ...extra);
}

const specializationIds = specializations.flatMap((specialization) => specialization.topics.map((node) => node.id));
const usedInSpecializations = new Map<string, Specialization[]>();
for (const specialization of specializations) {
  for (const node of specialization.topics) {
    for (const need of node.needs) {
      if (topics.get(need)!.specialization === specialization) continue;
      const list = usedInSpecializations.get(need) ?? [];
      if (!list.includes(specialization)) list.push(specialization);
      usedInSpecializations.set(need, list);
    }
  }
}

function drawProgress() {
  progressToggle.textContent = `Progress: ${learnedIn(topics.keys())} of ${topics.size}`;
  progressToggle.setAttribute("aria-expanded", String(!progress.hidden));
  const row = (label: string, ids: string[], region: string) => {
    const count = learnedIn(ids);
    const bar = el("progress", { max: ids.length, value: count });
    bar.setAttribute("aria-label", label);
    const item = el("li", {}, el("span", { textContent: label }), el("span", { textContent: `${count} of ${ids.length}` }), bar);
    item.dataset.region = region;
    return item;
  };
  byId<HTMLElement>("progress-list").replaceChildren(
    ...MAJORS.map((major) => row(major.name, topicsOf(major.id), major.id)),
    row("Specializations", specializationIds, "foundation"),
  );
}

function toggleProgress(show = progress.hidden === true) {
  progress.hidden = !show;
  if (show) {
    about.open = false;
    toggleMethod(false);
  }
  progressToggle.setAttribute("aria-expanded", String(show));
}

function toggleMethod(show = method.hidden === true) {
  method.hidden = !show;
  if (show) {
    about.open = false;
    progress.hidden = true;
    progressToggle.setAttribute("aria-expanded", "false");
    if (selected || openPanel) close();
    const title = byId<HTMLElement>("method-title");
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
  }
  methodToggle.setAttribute("aria-expanded", String(show));
}

progressToggle.addEventListener("click", () => toggleProgress());
methodToggle.addEventListener("click", () => toggleMethod());
method.querySelector<HTMLButtonElement>(".method-close")!.addEventListener("click", () => {
  toggleMethod(false);
  methodToggle.focus();
});
about.addEventListener("toggle", () => {
  if (!about.open) return;
  toggleProgress(false);
  toggleMethod(false);
});

byId<HTMLButtonElement>("export").addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob([serialize(learned)], { type: "application/json" }));
  el("a", { href: url, download: "skill-tree-progress.json" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const importFile = byId<HTMLInputElement>("import-file");
byId<HTMLButtonElement>("import").addEventListener("click", () => importFile.click());
importFile.addEventListener("change", async () => {
  const file = importFile.files?.[0];
  if (!file) return;
  const next = parse(await file.text());
  importFile.value = ""; // Lets the same file be chosen again.
  if (next) setLearned(next, `Progress replaced with the file: ${plural([...next].filter((id) => topics.has(id)).length)} learned.`);
  else say("That is not a progress file from this app. Nothing was changed.");
});

byId<HTMLButtonElement>("reset").addEventListener("click", () => {
  if (learned.size && confirm("Unmark every learned topic?")) setLearned(new Set(), "Progress reset.");
});

// Keeps two open tabs from overwriting each other.
window.addEventListener("storage", (event) => {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  learned = load();
  message.hidden = true; // Its Undo would also remove what the other tab just changed.
  if (selected) open(selected);
  else refresh();
});

// ---- Selection and major filter ----

let selected: Node | null = null;
let activeMajor: MajorId | null = null;
let activeSpecialization: Specialization | null = null;
/** Which list is open under the bar. */
let openPanel: "path" | "also" | null = null;
/** The specialization the bar was last scrolled to. */
let barShows: Specialization | null = null;
/** The main tree, plus the open specialization. */
let shown = [...nodes.values()];

/** Where each visible name is, in world units. */
const nameBoxes = new Map<Node, { x: number; y: number; w: number; h: number }>();

/**
 * Shows as many names as fit at the current zoom: the selected topic first, then lit topics, then core subjects.
 * Names never overlap, and a name may not cover another dot, except that core names may cover small ones.
 */
function placeLabels() {
  labelScale = camera.toScreen(0, 0).scale;
  const size = Math.max(13, 10.5 / labelScale); // Matches the font size in style.css.
  const rank = (node: Node) => {
    const shape = shapes.get(node.id)!.classList;
    return (node === selected ? 8 : 0) + (shape.contains("lit") ? 4 : 0) + (shape.contains("dim") ? 0 : 2) + (node.core ? 1 : 0);
  };
  nameBoxes.clear();
  for (const node of [...shown].sort((a, b) => rank(b) - rank(a))) {
    const { lines, chars } = labels.get(node.id)!;
    const [x, y] = positions[node.id];
    const w = chars * size * (node.core ? 0.6 : 0.55);
    const box = { x: x - w / 2, y: y + (node.core ? 23 : 14), w, h: (lines * 1.05 + 0.25) * size };
    const covers = (other: Node) => {
      const [ox, oy] = positions[other.id];
      const r = other.core ? 19 : 10;
      return ox + r > box.x && ox - r < box.x + box.w && oy + r > box.y && oy - r < box.y + box.h;
    };
    const dim = shapes.get(node.id)!.classList.contains("dim");
    const important = node === selected || shapes.get(node.id)!.classList.contains("lit");
    const clear = important || !shown.some((other) => other !== node && (other.core || !node.core) && covers(other));
    const free = !(dim && labelScale < 0.6) && clear && [...nameBoxes.values()].every((p) => box.x > p.x + p.w || p.x > box.x + box.w || box.y > p.y + p.h || p.y > box.y + box.h);
    if (free) nameBoxes.set(node, box);
    shapes.get(node.id)!.classList.toggle("named", free);
  }
}

function refresh() {
  const lit = selected
    ? requiredFor(selected.id).add(selected.id)
    : activeSpecialization && new Set(activeSpecialization.topics.flatMap(({ id }) => [id, ...requiredFor(id)]));
  const visible = (node: Node) => (lit ? lit.has(node.id) : !activeMajor || node.majors.has(activeMajor));
  const adds = new Set(selected ? toMark(learned, selected.id) : []);
  svg.classList.toggle("tracing", lit !== null);
  for (const node of all) {
    const shape = shapes.get(node.id)!;
    shape.classList.toggle("dim", !visible(node));
    shape.setAttribute("tabindex", visible(node) ? "0" : "-1");
    shape.classList.toggle("lit", lit !== null && visible(node));
    shape.classList.toggle("selected", node === selected);
    const done = learned.has(node.id);
    const ready = isReady(learned, node.id);
    shape.classList.toggle("learned", done);
    shape.classList.toggle("ready", ready);
    shape.classList.toggle("adds", learned.size > 0 && adds.has(node.id));
    shape.setAttribute("aria-description", done ? "Learned" : ready ? "Ready to learn" : "Not ready yet");
  }
  for (const { from, to, reach, line } of links) {
    // A path may run through a closed specialization, where its topics are hidden.
    const on = visible(topics.get(from)!) && visible(topics.get(to)!) && (!reach || (selected !== null && topics.get(to)!.specialization === activeSpecialization));
    line.classList.toggle("dim", !on);
    line.classList.toggle("lit", lit !== null && on);
    line.classList.toggle("learned", learned.has(from) && learned.has(to));
  }
  for (const [id, wedge] of wedges) wedge.classList.toggle("dim", activeMajor !== null && id !== activeMajor);
  for (const button of byId<HTMLElement>("majors").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.region === activeMajor));
  }
  for (const [specialization, { group, badge }] of places) {
    const open = specialization === activeSpecialization;
    group.classList.toggle("open", open);
    badge.setAttribute("aria-pressed", String(open));
    const first = badge.querySelector("tspan")!;
    first.textContent = `${open ? "−" : "+"}${first.textContent!.slice(1)}`;
    const needed = selected !== null && !open && specialization.topics.some(({ id }) => lit!.has(id));
    badge.classList.toggle("needed", needed);
    const faded = activeMajor !== null && specialization.major !== activeMajor && !needed;
    badge.classList.toggle("dim", faded);
    badge.setAttribute("tabindex", faded ? "-1" : "0");
  }
  drawBar(lit);
  drawProgress();
  placeLabels();
}

/** Lists the highlighted major's specializations, its learning path, and what the open specialization builds on. */
function drawBar(lit: Set<string> | null) {
  const own = specializations.filter((specialization) => specialization.major === activeMajor);
  // Keep keyboard focus when a button in the bar was just used.
  const focused = bar.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.key : undefined;
  const scrolled = bar.scrollLeft;
  const buttons = own.map((specialization) => {
    const button = el("button", { type: "button", textContent: specialization.name });
    button.dataset.key = specialization.id;
    button.dataset.region = specialization.major;
    button.setAttribute("aria-pressed", String(specialization === activeSpecialization));
    button.addEventListener("click", () => toggleSpecialization(specialization));
    return button;
  });
  bar.replaceChildren(...(own.length ? [el("strong", { textContent: "Specializations" }), ...buttons] : []));
  const panelButton = (kind: "path" | "also", text: string) => {
    const button = el("button", { type: "button", className: "show", textContent: text });
    button.dataset.key = kind;
    button.setAttribute("aria-expanded", String(openPanel === kind));
    button.setAttribute("aria-controls", "panel");
    button.addEventListener("click", () => {
      openPanel = openPanel === kind ? null : kind;
      if (openPanel) {
        toggleProgress(false);
        toggleMethod(false);
        about.open = false;
      }
      refresh();
    });
    return button;
  };
  if (activeMajor && !selected) {
    const major = activeMajor;
    const ids = activeSpecialization && lit ? [...lit] : topicsOf(major);
    bar.append(el("span", { className: "count", textContent: `${learnedIn(ids)} of ${ids.length} learned` }), panelButton("path", "Learning path"));
    if (openPanel === "path") {
      const steps = learningPath(ids);
      const name = activeSpecialization?.name ?? MAJORS.find(({ id }) => id === major)!.name;
      panel.setAttribute("aria-label", "Learning path");
      panel.replaceChildren(el("h2", { textContent: `${name}: ${steps.flat().length} topics in ${steps.length} steps` }), pathList(steps));
    }
  }
  if (activeSpecialization && !selected && lit) {
    const exam = activeSpecialization.url !== undefined;
    const label = exam ? "Extra topics for the PE exam" : "About the sources";
    bar.append(panelButton("also", label));
    if (openPanel === "also") {
      // Leave out what is already lit as something to learn first.
      const others = activeSpecialization.alsoOnExam.filter((id) => !lit.has(id));
      panel.setAttribute("aria-label", label);
      panel.replaceChildren(
        ...(activeSpecialization.note ? [el("p", { textContent: activeSpecialization.note })] : []),
        ...(exam ? [
          el("p", { textContent: `You can learn every ${activeSpecialization.name} topic without the topics below. They are not highlighted, because no topic here needs them first.` }),
          el("p", { textContent: "They are listed because the exam also asks about them. Learn them if you will take the exam. Many are also useful at work." }),
          topicList("In other specializations", others.filter((id) => !nodes.has(id)), "None."),
          topicList("In the main tree", others.filter((id) => nodes.has(id)), "None."),
        ] : []),
      );
    }
  }
  bar.hidden = bar.childElementCount === 0;
  panel.hidden = openPanel === null || selected !== null;
  placePanel();
  placeGo();
  if (focused) bar.querySelector<HTMLElement>(`[data-key="${focused}"]`)?.focus({ preventScroll: true });
  // On phones the bar scrolls sideways, so bring the open specialization into view.
  const pressed = bar.querySelector<HTMLElement>('[aria-pressed="true"]');
  bar.scrollLeft = activeSpecialization === barShows ? scrolled : (pressed?.offsetLeft ?? 0) - 8;
  barShows = activeSpecialization;
}

/** Keeps the open list beside the bar, or below it on phones. */
function placePanel() {
  const { left, top } = barRoom();
  panel.style.left = `${left}px`;
  panel.style.top = `${top}px`;
  panel.style.setProperty("--room", `calc(100% - ${top}px)`);
}

function setSpecialization(specialization: Specialization | null) {
  activeSpecialization = specialization;
  if (specialization) activeMajor = specialization.major;
  shown = [...nodes.values(), ...(specialization?.topics ?? [])];
}

function toggleSpecialization(specialization: Specialization) {
  const { group, badge } = places.get(specialization)!;
  const hidesFocus = specialization === activeSpecialization && group.contains(document.activeElement);
  setSpecialization(specialization === activeSpecialization ? null : specialization);
  close();
  if (hidesFocus) badge.focus({ preventScroll: true });
}

/** How much of the view the bar covers: the left side, or the top on phones. */
const barRoom = () => (phone.matches ? { left: 0, top: bar.offsetHeight } : { left: bar.offsetWidth, top: 0 });

/** Offers to go to the open specialization when it is not fully in view, because opening it never moves the view. */
function placeGo() {
  go.hidden = true;
  if (!activeSpecialization || selected || openPanel) return;
  const { x, y, radius } = places.get(activeSpecialization)!;
  const at = camera.toScreen(x, y);
  const { left, top } = barRoom();
  // When it is larger than the view, seeing its middle is enough.
  const inside = (middle: number, from: number, to: number) => {
    const reach = radius * at.scale;
    return 2 * reach > to - from ? middle > from && middle < to : middle - reach > from - 1 && middle + reach < to + 1;
  };
  go.hidden = inside(at.x, left, svg.clientWidth) && inside(at.y, top, svg.clientHeight);
  go.textContent = `Go to ${activeSpecialization.name}`;
  go.dataset.region = activeSpecialization.major;
  go.style.left = `${left + 12}px`;
  go.style.top = `${top + 12}px`;
}
go.addEventListener("click", () => {
  const { x, y, radius } = places.get(activeSpecialization!)!;
  camera.reveal(x, y, radius + 100, barRoom()); // Leaves room for names, which look bigger when zoomed out.
});

/** Shows everything: the main tree and, if one is open, the specialization beside it. */
function fit() {
  if (!activeSpecialization) return camera.frame(0, 0, worldRadius, 0, worldAcross);
  const { x, y, radius } = places.get(activeSpecialization)!;
  const distance = Math.hypot(x, y);
  const middle = (distance + radius - worldRadius) / 2 / distance;
  camera.frame(x * middle, y * middle, (distance + radius + worldRadius) / 2, 30); // The outermost names reach past the circle.
}

for (const major of MAJORS) {
  const button = el("button", { type: "button", textContent: major.name });
  button.dataset.region = major.id;
  button.addEventListener("click", () => {
    setSpecialization(null);
    activeMajor = activeMajor === major.id ? null : major.id;
    close();
  });
  byId<HTMLElement>("majors").append(button);
}

// ---- Popup ----

function topicButton(node: Node) {
  const button = el("button", { type: "button", textContent: node.name });
  button.dataset.region = node.region;
  if (learned.has(node.id)) {
    button.classList.add("learned");
    button.setAttribute("aria-label", `${node.name}, learned`);
  }
  button.addEventListener("click", () => open(node));
  return button;
}

function pathList(steps: Node[][]) {
  const title = (step: Node[], i: number) => {
    const count = learnedIn(step.map((node) => node.id));
    return `Step ${i + 1}${count === step.length ? " ✓" : count ? `: ${count} of ${step.length} learned` : ""}`;
  };
  return el("div", { className: "path topics" },
    el("p", { textContent: "Learn one step at a time. Topics in the same step can be learned in any order." }),
    el("ol", {}, ...steps.map((step, i) => el("li", {}, el("strong", { textContent: title(step, i) }), ...step.map(pathButton)))),
  );
}

/** Names the specialization of a topic that is not in the main tree or the open small tree. */
function pathButton(node: Node) {
  const button = topicButton(node);
  if (node.specialization && node.specialization !== activeSpecialization) button.append(el("small", { textContent: ` (${node.specialization.name})` }));
  return button;
}

function topicList(title: string, ids: string[], empty: string) {
  const section = el("div", { className: "topics" }, el("h3", { textContent: title }));
  if (ids.length === 0) section.append(el("p", { textContent: empty }));
  section.append(...ids.map((id) => pathButton(topics.get(id)!)));
  return section;
}

/** Links every list, book and course that "What to learn" was taken from. */
function basis({ learn }: Study) {
  const sources = new Map(learn.map(([, , from]) => studySource(from)!).map(({ name, url }) => [name, url]));
  return el("p", { className: "basis" }, "What to learn comes from: ",
    ...[...sources].flatMap(([name, url], i) => [i ? "; " : "", el("a", { href: url, target: "_blank", rel: "noreferrer", textContent: name })]), ".");
}

function sourceLine(id: string) {
  const sources = sourcesOf(id);
  if (!sources.length) return el("p", { className: "source", textContent: "Source: added for this tree. It is not an item on the published lists." });
  return el("p", { className: "source" }, sources.length > 1 ? "Sources: " : "Source: ",
    ...sources.flatMap(({ text, url }, i) => [i ? "; " : "", el("a", { href: url, target: "_blank", rel: "noreferrer", textContent: text })]));
}

function open(node: Node, pushHistory = true) {
  openPanel = null;
  toggleProgress(false);
  toggleMethod(false);
  about.open = false;
  if (node.specialization && node.specialization !== activeSpecialization) setSpecialization(node.specialization);
  const another = node !== selected;
  selected = node;
  if (pushHistory && location.hash !== `#${node.id}`) history.pushState(null, "", `#${node.id}`);
  if (!details) void loadDetails();
  const steps = learningPath([...requiredFor(node.id), node.id]);
  const reasons = details?.reasonsOf(node.id) ?? [];
  const helpful = details?.HELPFUL[node.id] ?? [];
  const study = details?.STUDY[node.id];
  const closeButton = el("button", { type: "button", className: "close", textContent: "×" });
  closeButton.setAttribute("aria-label", "Close");
  closeButton.addEventListener("click", () => close(true));
  const title = el("h2", { id: "popup-title", textContent: node.name, tabIndex: -1 });
  const majors = MAJORS.filter((major) => node.majors.has(major.id)).map((major) => {
    const item = el("li", { textContent: major.name });
    item.dataset.region = major.id;
    return item;
  });
  const usedInSpecs = (usedInSpecializations.get(node.id) ?? []).map((specialization) => {
    const item = el("li", { textContent: specialization.name });
    item.dataset.region = specialization.major;
    return item;
  });
  popup.replaceChildren(
    closeButton,
    el("div", { className: "title" }, el("p", { className: "kind", textContent: node.specialization ? `${node.specialization.name} specialization` : node.core ? "Core subject" : "Topic" }), title),
    el("p", { textContent: study?.what ?? node.description }),
    el("p", { className: "use" }, el("strong", { textContent: "In practice: " }), node.use),
    findButton(node),
    markButton(node),
    ...(study ? [
      el("details", { ontoggle: placeFind }, el("summary", { textContent: `What to learn: ${study.learn.length} items` }),
        el("ul", { className: "learn" }, ...study.learn.map(([term, meaning]) => el("li", {}, el("strong", { textContent: term }), `: ${meaning}`)))),
      el("details", { ontoggle: placeFind }, el("summary", { textContent: `You know it when you can: ${study.goals.length} ${study.goals.length === 1 ? "skill" : "skills"}` }),
        el("p", { className: "note", textContent: "Self-check examples written for this app, not official exam criteria." }),
        el("ul", { className: "learn" }, ...study.goals.map((goal) => el("li", { textContent: goal })))),
    ] : []),
    ...(node.needs.length ? [el("details", { ontoggle: placeFind }, el("summary", { textContent: `Learn first: ${plural(node.needs.length)}` }),
      el("p", { className: "note", textContent: "Direct prerequisites and why this topic builds on them." }),
      el("ul", { className: "learn reasons topics" }, ...node.needs.map((need, i) =>
        el("li", {}, pathButton(topics.get(need)!), el("span", { textContent: reasons[i] ?? "" })))))] : []),
    ...(steps.length > 1 ? [el("details", { ontoggle: placeFind }, el("summary", { textContent: `Learning path: ${steps.flat().length} topics in ${steps.length} steps` }), pathList(steps))] : []),
    ...(helpful.length ? [el("details", { ontoggle: placeFind }, el("summary", { textContent: `Helpful background: ${plural(helpful.length)}` }),
      el("p", { className: "note", textContent: "Useful context, not a required step on the learning path." }),
      el("ul", { className: "learn helpful topics" }, ...helpful.map(([target, reason]) =>
        el("li", {}, pathButton(topics.get(target)!), el("span", { textContent: reason })))))] : []),
    el("details", { ontoggle: placeFind }, el("summary", { textContent: "Majors and sources" }),
      el("h3", { textContent: majors.length === MAJORS.length ? "Used in all seven majors" : "Used in" }),
      ...(majors.length === MAJORS.length ? [] : [el("ul", { className: "used" }, ...majors)]),
      ...(usedInSpecs.length ? [el("h3", { textContent: node.specialization ? "Used in other specializations" : "Used in specializations" }), el("ul", { className: "used" }, ...usedInSpecs)] : []),
      ...(study ? [basis(study)] : []),
      sourceLine(node.id),
    ),
  );
  popup.dataset.region = node.region;
  popup.hidden = false;
  if (another) {
    // It opens on the right, or on the left when it would cover its own topic.
    popup.classList.remove("left");
    const { x } = camera.toScreen(...positions[node.id]);
    popup.classList.toggle("left", x > clearOfPopup().to && x > popup.offsetWidth);
  }
  popup.scrollTop = 0;
  refresh();
  placeFind();
  title.focus({ preventScroll: true });
}

/** Moves the view to the popup's topic. It shows only while the topic is out of sight, because opening a topic never moves the view. */
function findButton(node: Node) {
  const button = el("button", { type: "button", className: "find", textContent: "Show on the tree", hidden: true });
  button.addEventListener("click", () => {
    const { from, to } = clearOfPopup();
    camera.focus(...positions[node.id], (from + to) / 2, phone.matches ? 0.2 : 0.5);
    byId<HTMLElement>("popup-title").focus({ preventScroll: true }); // This button is now hidden.
  });
  return button;
}

function close(returnFocus = false, pushHistory = true) {
  const shape = selected && shapes.get(selected.id);
  selected = null;
  openPanel = null;
  popup.hidden = true;
  if (pushHistory && location.hash) history.pushState(null, "", location.pathname + location.search);
  refresh();
  if (returnFocus) shape?.focus({ preventScroll: true });
}

/** The part of the view, from left to right, that the popup leaves free. */
function clearOfPopup() {
  const W = svg.clientWidth;
  if (phone.matches) return { from: 0, to: W };
  return popup.classList.contains("left") ? { from: popup.offsetWidth, to: W } : { from: 0, to: W - popup.offsetWidth };
}

/** Offers to show the popup's topic when it is out of sight. */
function placeFind() {
  if (!selected || popup.hidden) return;
  const at = camera.toScreen(...positions[selected.id]);
  const { from, to } = clearOfPopup();
  const bottom = phone.matches ? popup.offsetTop : svg.clientHeight;
  popup.querySelector<HTMLElement>(".find")!.hidden = at.x > from && at.x < to && at.y > 0 && at.y < bottom;
}

/** The topic whose dot or name is under the pointer, or else the closest one, so dots stay easy to hit when zoomed out. */
function pointedAt(event: MouseEvent): Node | null {
  // A name that is drawn over another topic's dot wins, because the name is what people see.
  if ((event.target as Element).closest(".node text")) return nodeAt(event.target);
  const at = camera.toWorld(event);
  let best: Node | null = null;
  let reach = Math.max(28, 16 / at.scale);
  for (const node of shown) {
    const [x, y] = positions[node.id];
    const distance = Math.hypot(x - at.x, y - at.y);
    if (distance < reach) [best, reach] = [node, distance];
  }
  if (best && reach <= (best.core ? 19 : 10)) return best;
  for (const [node, { x, y, w, h }] of nameBoxes) {
    if (at.x >= x && at.x <= x + w && at.y >= y && at.y <= y + h) return node;
  }
  return best;
}

let hovered: Node | null = null;
function hover(node: Node | null) {
  if (node === hovered) return;
  if (hovered) shapes.get(hovered.id)!.classList.remove("hover");
  if (node) shapes.get(node.id)!.classList.add("hover");
  svg.classList.toggle("over-topic", node !== null);
  hovered = node;
}
svg.addEventListener("pointermove", (event) => hover(event.pointerType === "mouse" && event.buttons === 0 ? pointedAt(event) : null));
svg.addEventListener("pointerleave", () => hover(null));

const nodeAt = (target: EventTarget | null) => {
  const id = (target as Element | null)?.closest<SVGGElement>(".node")?.dataset.id;
  return id ? topics.get(id)! : null;
};

const badgeAt = (target: EventTarget | null) => {
  const badge = (target as Element | null)?.closest(".badge");
  return [...places].find(([, place]) => place.badge === badge)?.[0];
};

svg.addEventListener("click", (event) => {
  if (camera.wasDragged()) return;
  const specialization = badgeAt(event.target);
  if (specialization) return toggleSpecialization(specialization);
  const node = pointedAt(event);
  if (node && node !== selected) open(node);
  else close();
});

svg.addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const node = nodeAt(event.target);
  const specialization = badgeAt(event.target);
  if (!node && !specialization) return;
  event.preventDefault();
  if (node) open(node);
  else toggleSpecialization(specialization!);
});

window.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!method.hidden) {
    toggleMethod(false);
    methodToggle.focus();
  } else if (!progress.hidden) {
    toggleProgress(false);
    progressToggle.focus();
  } else if (about.open) {
    about.open = false;
    about.querySelector("summary")!.focus();
  } else if (!popup.hidden) close(true);
  else if (openPanel) {
    const key = openPanel;
    close();
    bar.querySelector<HTMLElement>(`[data-key="${key}"]`)?.focus({ preventScroll: true });
  }
  else if (activeSpecialization) toggleSpecialization(activeSpecialization);
});

// ---- Search ----

let matches: Node[] = [];
let active = 0;

function showResults() {
  const query = search.value.trim().toLowerCase();
  if (query && !details) void loadDetails();
  const rank = (node: Node) => {
    const name = node.name.toLowerCase();
    return name.startsWith(query) ? 0 : name.includes(` ${query}`) ? 1 : name.includes(query) ? 2 : 3;
  };
  const termIn = (node: Node) => details?.STUDY[node.id]?.learn.find(([term]) => term.toLowerCase().includes(query))?.[0];
  matches = query ? all.filter((n) => n.name.toLowerCase().includes(query) || termIn(n)).sort((a, b) => rank(a) - rank(b)).slice(0, 8) : [];
  active = Math.min(active, Math.max(0, matches.length - 1));
  results.replaceChildren(
    ...matches.map((node, i) => {
      const item = el("li", { id: `result-${i}`, role: "option", textContent: node.name });
      if (node.specialization) item.append(el("small", { textContent: node.specialization.name }));
      if (!node.name.toLowerCase().includes(query)) item.append(el("small", { textContent: `Includes: ${termIn(node)}` }));
      item.dataset.region = node.region;
      item.setAttribute("aria-selected", String(i === active));
      // Pointer down, not click: the input's blur would hide the list first.
      item.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        choose(node);
      });
      return item;
    }),
  );
  if (query && matches.length === 0) results.append(el("li", { className: "none", textContent: "No topic with that name" }));
  results.hidden = !query;
  search.setAttribute("aria-expanded", String(!results.hidden));
  if (matches.length) search.setAttribute("aria-activedescendant", `result-${active}`);
  else search.removeAttribute("aria-activedescendant");
}

function hideResults() {
  results.hidden = true;
  search.setAttribute("aria-expanded", "false");
}

function choose(node: Node) {
  search.value = "";
  hideResults();
  open(node);
}

search.addEventListener("input", () => {
  active = 0;
  showResults();
});
search.addEventListener("focus", showResults);
search.addEventListener("blur", hideResults);
search.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !results.hidden && matches[active]) choose(matches[active]);
  else if (event.key === "Escape" && !results.hidden) {
    // Escape closes only the list here, not the popup as well.
    event.stopPropagation();
    hideResults();
  } else if ((event.key === "ArrowDown" || event.key === "ArrowUp") && matches.length) {
    event.preventDefault();
    active = (active + (event.key === "ArrowDown" ? 1 : -1) + matches.length) % matches.length;
    showResults();
  }
});

// ---- Start ----

byId<HTMLButtonElement>("zoom-in").addEventListener("click", () => camera.zoomBy(1.4));
byId<HTMLButtonElement>("zoom-out").addEventListener("click", () => camera.zoomBy(1 / 1.4));
byId<HTMLButtonElement>("zoom-fit").addEventListener("click", fit);
window.addEventListener("resize", () => {
  placeFind();
  placePanel();
  placeGo();
});

function topicFromHash() {
  try {
    return topics.get(decodeURIComponent(location.hash.slice(1)));
  } catch {
    return undefined;
  }
}

window.addEventListener("popstate", () => {
  const node = topicFromHash();
  if (node) open(node, false);
  else if (selected || !popup.hidden) close(false, false);
});

fit();
refresh();
// The whole tree is too small to read on a phone, so start closer in.
if (phone.matches) camera.zoomBy(0.42 / labelScale);
const initial = topicFromHash();
if (initial) open(initial, false);
// Load study notes and link reasons right after first paint so the map opens fast.
setTimeout(() => { void loadDetails(); }, 0);
