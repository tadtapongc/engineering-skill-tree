import "./style.css";
import { createCamera } from "./camera.ts";
import { learningPath, MAJORS, nodes, requiredFor, specializations, topics, type Node, type Specialization } from "./data/index.ts";
import { sourcesOf, studySource } from "./data/sources.ts";
import { STUDY, type Study } from "./data/study.ts";
import { isReady, parse, serialize, toMark, toUnmark } from "./progress.ts";
import layout from "./data/layout.json";
import specializationLayout from "./data/specialization-layout.json";
import type { MajorId } from "./data/types.ts";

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
const badgeRadius = wedgeRadius + 270;
const badgeRoom = 260; // How far a badge may move outward to clear its neighbors.
const worldRadius = badgeRadius + badgeRoom + 70;
let worldAcross = worldRadius; // Wide badges at the sides reach further than the circle.
let labelScale = 0;
const world = draw("g", {}, svg);
const camera = createCamera(svg, world, () => {
  placePopup();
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
  const r = wedgeRadius + 55;
  // Names on the lower half run the other way so they are never upside down.
  const flip = Math.sin(middle) > 0.1;
  const radius = flip ? r + 34 : r;
  const arc = flip
    ? `M${at(to, radius)} A${radius} ${radius} 0 0 0 ${at(from, radius)}`
    : `M${at(from, radius)} A${radius} ${radius} 0 0 1 ${at(to, radius)}`;
  draw("path", { id: `arc-${major.id}`, d: arc, class: "arc" }, group);
  const text = draw("text", { class: "region-name" }, group);
  // At the sides, a wide button in the middle would cover the name, so the name goes a third of the way along, between the first two of three buttons.
  // A long name with a short button in the middle starts a little earlier, to clear the wide last button.
  const own = specializations.filter((specialization) => specialization.major === major.id);
  const wide = own.length % 2 === 1 && own[(own.length - 1) / 2].name.length > 8;
  // A very wide last button of two would cover the end of the name, so the name moves toward the first button.
  const crowded = own.length === 2 && own[1].name.length > 25;
  const beside = crowded ? 42 : own.length % 2 === 0 || Math.abs(Math.cos(middle)) < 0.5 ? 50 : wide ? 100 / Math.max(own.length, 3) : 43;
  draw("textPath", { href: `#arc-${major.id}`, startOffset: `${flip ? 100 - beside : beside}%` }, text).textContent = major.name;
  wedges.set(major.id, group);
});

// ---- Specializations: a badge outside each major, and a small tree further out that stays hidden until opened ----

interface Place { group: SVGGElement; badge: SVGGElement; x: number; y: number; radius: number }
const places = new Map<Specialization, Place>();
/** Six buttons at the top stand in two rows of three: how far along the sector, and how much further out. */
const sixAtTop = [[-0.38, 15], [-0.35, 180], [0, 25], [0, 210], [0.335, 265], [0.38, 15]];
for (const [i, major] of MAJORS.entries()) {
  const own = specializations.filter((specialization) => specialization.major === major.id);
  const badges: { x: number; y: number; width: number; height: number }[] = [];
  own.forEach((specialization, k) => {
    const place = i === 0 && own.length === 6 ? sixAtTop[k] : undefined;
    const angle = i * sector - Math.PI / 2 + (place ? place[0] : (k + 0.5) / own.length - 0.5) * sector;
    const [ux, uy] = [Math.cos(angle), Math.sin(angle)];
    const lines = wrap(specialization.name, 17);
    const width = Math.max(...lines.map((line) => line.length)) * 42.5 + 70;
    const height = lines.length * 80 + 40;
    // Four buttons leave no gap wide enough for a long name, so the middle two stand further out, clear of it.
    // Under a short name all four start a little further out, clear of the next major's last button.
    const clearsName = major.name.length > 20 ? (k === 1 || k === 2 ? 130 : 0) : 30;
    let out = badgeRadius + (own.length === 4 ? clearsName : place ? place[1] : 0);
    const touches = (other: (typeof badges)[number]) =>
      Math.abs(other.x - out * ux) < (other.width + width) / 2 + 20 && Math.abs(other.y - out * uy) < (other.height + height) / 2 + 20;
    while (out < badgeRadius + badgeRoom && badges.some(touches)) out += 10;
    badges.push({ x: out * ux, y: out * uy, width, height });
    worldAcross = Math.max(worldAcross, Math.abs(out * ux) + width / 2 + 20);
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
    draw("rect", { x: -width / 2, y: -height / 2, width, height, rx: 32 }, badge);
    const text = draw("text", { y: -height / 2 + 4 }, badge);
    for (const line of lines) draw("tspan", { x: 0, dy: 80 }, text).textContent = line;

    const middle = inner - 110 + h / 2;
    places.set(specialization, { group, badge, x: middle * ux, y: middle * uy, radius: Math.max(w, h / 2 + 60) });
  });
}

const links = all.flatMap((node) =>
  node.needs.map((need) => {
    const home = node.specialization;
    // Links from the main tree out to a specialization are long, so they show only for a selected topic.
    const reach = home !== undefined && topics.get(need)!.specialization === undefined;
    const parent = home && !reach ? places.get(home)!.group : world;
    const [x1, y1] = positions[need];
    const [x2, y2] = positions[node.id];
    // Long links fade so they do not hide the local structure; selecting a topic brings its links back.
    const strength = Math.max(0.22, Math.min(1, 240 / Math.hypot(x2 - x1, y2 - y1))).toFixed(2);
    return { from: need, to: node.id, reach, line: draw("line", { class: reach ? "link reach" : "link", x1, y1, x2, y2, "stroke-opacity": strength }, parent) };
  }),
);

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
const progressToggle = byId<HTMLButtonElement>("progress-toggle");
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

/** The popup's button for marking or unmarking its topic, with everything that has to change with it. */
function markButton(node: Node) {
  const done = learned.has(node.id);
  const changed = done ? toUnmark(learned, node.id) : toMark(learned, node.id);
  const others = changed.length - 1;
  const button = el("button", { type: "button" });
  if (done) button.textContent = others ? `Unmark with ${others} later ${others === 1 ? "topic" : "topics"}` : "Unmark";
  else button.textContent = others ? `Mark as learned (${plural(changed.length)})` : "Mark as learned";
  button.addEventListener("click", () => {
    const next = new Set(learned);
    for (const id of changed) done ? next.delete(id) : next.add(id);
    const what = others ? plural(changed.length) : node.name;
    setLearned(next, done ? `${what} unmarked.` : `${what} marked as learned.`);
  });
  const status = done ? "✓ Learned" : others ? `Not ready yet: ${plural(others)} to learn first` : "Ready to learn";
  return el("div", { className: done ? "mark done" : "mark" }, el("span", { textContent: status }), button);
}

function drawProgress() {
  progressToggle.textContent = `Progress: ${learnedIn(topics.keys())} of ${topics.size}`;
  progressToggle.setAttribute("aria-expanded", String(!progress.hidden));
  byId<HTMLElement>("progress-list").replaceChildren(...MAJORS.map((major) => {
    const ids = topicsOf(major.id);
    const count = learnedIn(ids);
    const bar = el("progress", { max: ids.length, value: count });
    bar.setAttribute("aria-label", major.name);
    const item = el("li", {}, el("span", { textContent: major.name }), el("span", { textContent: `${count} of ${ids.length}` }), bar);
    item.dataset.region = major.id;
    return item;
  }));
}

function toggleProgress(show = progress.hidden === true) {
  progress.hidden = !show;
  progressToggle.setAttribute("aria-expanded", String(show));
}
progressToggle.addEventListener("click", () => toggleProgress());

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
    const on = visible(topics.get(from)!) && visible(topics.get(to)!) && (!reach || selected !== null);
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
    const faded = activeMajor !== null && specialization.major !== activeMajor;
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
    const count = [...lit].filter((id) => nodes.has(id)).length;
    const show = el("button", { type: "button", className: "show", textContent: `Show the ${count} main-tree topics to learn first` });
    show.dataset.key = "show";
    show.addEventListener("click", fit);
    const exam = activeSpecialization.url !== undefined;
    const label = exam ? "Also on this exam" : "About the sources";
    bar.append(show, panelButton("also", label));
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

/** Keeps the open list below the bar and inside the window. */
function placePanel() {
  const top = bar.offsetTop + bar.offsetHeight + 6;
  panel.style.top = `${top}px`;
  panel.style.setProperty("--room", `calc(100% - ${top + 14}px)`);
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

/** Offers to go to the open specialization when it is not fully in view, because opening it never moves the view. */
function placeGo() {
  go.hidden = true;
  if (!activeSpecialization || selected || openPanel) return;
  const { x, y, radius } = places.get(activeSpecialization)!;
  const at = camera.toScreen(x, y);
  const top = bar.offsetTop + bar.offsetHeight;
  // When it is larger than the view, seeing its middle is enough.
  const inside = (middle: number, from: number, to: number) => {
    const reach = radius * at.scale;
    return 2 * reach > to - from ? middle > from && middle < to : middle - reach > from - 1 && middle + reach < to + 1;
  };
  go.hidden = inside(at.x, 0, svg.clientWidth) && inside(at.y, top, svg.clientHeight);
  go.textContent = `Go to ${activeSpecialization.name}`;
  go.dataset.region = activeSpecialization.major;
  go.style.top = `${top + 6}px`;
}
go.addEventListener("click", () => {
  const { x, y, radius } = places.get(activeSpecialization!)!;
  camera.reveal(x, y, radius + 100, bar.offsetTop + bar.offsetHeight); // Leaves room for names, which look bigger when zoomed out.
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
    el("ol", {}, ...steps.map((step, i) => el("li", {}, el("strong", { textContent: title(step, i) }), ...step.map(topicButton)))),
  );
}

function topicList(title: string, ids: string[], empty: string) {
  const section = el("div", { className: "topics" }, el("h3", { textContent: title }));
  if (ids.length === 0) section.append(el("p", { textContent: empty }));
  section.append(...ids.map((id) => topicButton(topics.get(id)!)));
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

function open(node: Node) {
  openPanel = null;
  toggleProgress(false);
  if (node.specialization && node.specialization !== activeSpecialization) setSpecialization(node.specialization);
  selected = node;
  const steps = learningPath([...requiredFor(node.id), node.id]);
  const study = STUDY[node.id];
  const closeButton = el("button", { type: "button", className: "close", textContent: "×" });
  closeButton.setAttribute("aria-label", "Close");
  closeButton.addEventListener("click", () => close(true));
  const title = el("h2", { id: "popup-title", textContent: node.name, tabIndex: -1 });
  const majors = MAJORS.filter((major) => node.majors.has(major.id)).map((major) => {
    const item = el("li", { textContent: major.name });
    item.dataset.region = major.id;
    return item;
  });
  popup.replaceChildren(
    closeButton,
    el("p", { className: "kind", textContent: node.specialization ? `${node.specialization.name} specialization` : node.core ? "Core subject" : "Topic" }),
    title,
    el("p", { textContent: study?.what ?? node.description }),
    el("p", { className: "use" }, el("strong", { textContent: "In practice: " }), node.use),
    findButton(node),
    markButton(node),
    ...(study ? [
      el("h3", { textContent: "What to learn" }),
      el("ul", { className: "learn" }, ...study.learn.map(([term, meaning]) => el("li", {}, el("strong", { textContent: term }), `: ${meaning}`))),
      el("h3", { textContent: "You know it when you can" }),
      el("ul", { className: "learn" }, ...study.goals.map((goal) => el("li", { textContent: goal }))),
    ] : []),
    topicList("Learn first", node.needs, "Nothing. You can start here."),
    topicList("Leads to", node.unlocks, node.specialization ? "Nothing further in this specialization." : "Nothing further on this tree."),
    ...(steps.length > 1 ? [el("details", { ontoggle: placePopup }, el("summary", { textContent: `Learning path: ${steps.flat().length} topics in ${steps.length} steps` }), pathList(steps))] : []),
    el("details", { ontoggle: placePopup }, el("summary", { textContent: "More" }),
      el("h3", { textContent: majors.length === MAJORS.length ? "Used in all seven majors" : "Used in" }),
      ...(majors.length === MAJORS.length ? [] : [el("ul", { className: "used" }, ...majors)]),
      ...(study ? [basis(study)] : []),
      sourceLine(node.id),
    ),
  );
  popup.dataset.region = node.region;
  popup.hidden = false;
  popup.scrollTop = 0;
  refresh();
  placePopup();
  title.focus({ preventScroll: true });
}

/** Moves the view to the popup's topic. It shows only while the topic is out of sight, because opening a topic never moves the view. */
function findButton(node: Node) {
  const button = el("button", { type: "button", className: "find", textContent: "Show on the tree", hidden: true });
  button.addEventListener("click", () => {
    camera.focus(...positions[node.id], phone.matches ? 0.2 : 0.5);
    byId<HTMLElement>("popup-title").focus({ preventScroll: true }); // This button is now hidden.
  });
  return button;
}

function close(returnFocus = false) {
  const shape = selected && shapes.get(selected.id);
  selected = null;
  openPanel = null;
  popup.hidden = true;
  refresh();
  if (returnFocus) shape?.focus({ preventScroll: true });
}

/** Keeps the popup beside its topic, on the outer side so it covers less of the lit path. */
function placePopup() {
  if (!selected || popup.hidden) return;
  const [wx, wy] = positions[selected.id];
  const at = camera.toScreen(wx, wy);
  const gap = Math.max(50, 62 * at.scale) + 8; // Clears the topic's name as well as its circle.
  const { offsetWidth: w, offsetHeight: h } = popup;
  const { clientWidth: W, clientHeight: H } = svg;
  const right = at.x + gap;
  const left = at.x - gap - w;
  const preferred = wx >= 0 ? right : left;
  const fallback = wx >= 0 ? left : right;
  const fits = (x: number) => x >= 8 && x + w <= W - 8;
  const x = fits(preferred) || !fits(fallback) ? preferred : fallback;
  popup.style.left = `${Math.max(8, Math.min(W - w - 8, x))}px`;
  popup.style.top = `${Math.max(8, Math.min(H - h - 8, at.y - h / 3))}px`;
  // On phones the popup covers the lower half.
  const bottom = phone.matches ? popup.offsetTop : H;
  popup.querySelector<HTMLElement>(".find")!.hidden = at.x > 0 && at.x < W && at.y > 0 && at.y < bottom;
}

/** The topic whose dot or name is under the pointer, or else the closest one, so dots stay easy to hit when zoomed out. */
function pointedAt(event: MouseEvent): Node | null {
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
  if (!progress.hidden) {
    toggleProgress(false);
    progressToggle.focus();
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
  const rank = (node: Node) => {
    const name = node.name.toLowerCase();
    return name.startsWith(query) ? 0 : name.includes(` ${query}`) ? 1 : name.includes(query) ? 2 : 3;
  };
  const termIn = (node: Node) => STUDY[node.id]?.learn.find(([term]) => term.toLowerCase().includes(query))?.[0];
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
  placePopup();
  placePanel();
  placeGo();
});

fit();
refresh();
// The whole tree is too small to read on a phone, so start closer in.
if (phone.matches) camera.zoomBy(0.42 / labelScale);
