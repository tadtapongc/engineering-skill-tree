import "./style.css";
import { createCamera } from "./camera.ts";
import { MAJORS, nodes, requiredFor, type Node } from "./data/index.ts";
import { sourceOf } from "./data/sources.ts";
import layout from "./data/layout.json";
import type { MajorId } from "./data/types.ts";

const positions = layout as unknown as Record<string, [number, number]>;
const all = [...nodes.values()];
const byId = <T extends Element>(id: string) => document.getElementById(id) as unknown as T;

const svg = byId<SVGSVGElement>("tree");
const popup = byId<HTMLElement>("popup");
const search = byId<HTMLInputElement>("search");
const results = byId<HTMLUListElement>("results");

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

const treeRadius = Math.max(...Object.values(positions).map(([x, y]) => Math.hypot(x, y)));
const wedgeRadius = treeRadius + 200; // Room for the names below the outermost topics.
let labelScale = 0;
const world = draw("g", {}, svg);
const camera = createCamera(svg, world, wedgeRadius + 150, () => {
  placePopup();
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
  draw("textPath", { href: `#arc-${major.id}`, startOffset: "50%" }, text).textContent = major.name;
  wedges.set(major.id, group);
});

const links = all.flatMap((node) =>
  node.needs.map((need) => {
    const [x1, y1] = positions[need];
    const [x2, y2] = positions[node.id];
    // Long links fade so they do not hide the local structure; selecting a topic brings its links back.
    const strength = Math.max(0.22, Math.min(1, 240 / Math.hypot(x2 - x1, y2 - y1))).toFixed(2);
    return { from: need, to: node.id, line: draw("line", { class: "link", x1, y1, x2, y2, "stroke-opacity": strength }, world) };
  }),
);

/** Splits a name into short lines so labels do not run into their neighbors. */
function wrap(name: string): string[] {
  const lines: string[] = [];
  for (const word of name.split(" ")) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= 15) lines[lines.length - 1] = `${last} ${word}`;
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
  }, world);
  const radius = node.core ? 19 : 10;
  draw("circle", { class: "halo", r: radius + 7 }, group);
  draw("circle", { class: "dot", r: radius }, group);
  const label = draw("text", { y: radius + 4 }, group);
  const lines = wrap(node.name);
  labels.set(node.id, { lines: lines.length, chars: Math.max(...lines.map((line) => line.length)) });
  for (const line of lines) draw("tspan", { x: 0, dy: "1.05em" }, label).textContent = line;
  shapes.set(node.id, group);
}

// ---- Selection and major filter ----

let selected: Node | null = null;
let activeMajor: MajorId | null = null;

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
  const placed: { x: number; y: number; w: number; h: number }[] = [];
  for (const node of [...all].sort((a, b) => rank(b) - rank(a))) {
    const { lines, chars } = labels.get(node.id)!;
    const [x, y] = positions[node.id];
    const w = chars * size * (node.core ? 0.6 : 0.55);
    const box = { x: x - w / 2, y: y + (node.core ? 23 : 14), w, h: lines * size * 1.05 };
    const covers = (other: Node) => {
      const [ox, oy] = positions[other.id];
      const r = other.core ? 19 : 10;
      return ox + r > box.x && ox - r < box.x + box.w && oy + r > box.y && oy - r < box.y + box.h;
    };
    const dim = shapes.get(node.id)!.classList.contains("dim");
    const important = node === selected || shapes.get(node.id)!.classList.contains("lit");
    const clear = important || !all.some((other) => other !== node && (other.core || !node.core) && covers(other));
    const free = !(dim && labelScale < 0.6) && clear && placed.every((p) => box.x > p.x + p.w || p.x > box.x + box.w || box.y > p.y + p.h || p.y > box.y + box.h);
    if (free) placed.push(box);
    shapes.get(node.id)!.classList.toggle("named", free);
  }
}

function refresh() {
  const lit = selected ? requiredFor(selected.id).add(selected.id) : null;
  const visible = (node: Node) => (lit ? lit.has(node.id) : !activeMajor || node.majors.has(activeMajor));
  svg.classList.toggle("tracing", lit !== null);
  for (const node of all) {
    const shape = shapes.get(node.id)!;
    shape.classList.toggle("dim", !visible(node));
    shape.classList.toggle("lit", lit !== null && visible(node));
    shape.classList.toggle("selected", node === selected);
  }
  for (const { from, to, line } of links) {
    const on = visible(nodes.get(from)!) && visible(nodes.get(to)!);
    line.classList.toggle("dim", !on);
    line.classList.toggle("lit", lit !== null && on);
  }
  for (const [id, wedge] of wedges) wedge.classList.toggle("dim", activeMajor !== null && id !== activeMajor);
  for (const button of byId<HTMLElement>("majors").querySelectorAll("button")) {
    button.setAttribute("aria-pressed", String(button.dataset.region === activeMajor));
  }
  placeLabels();
}

for (const major of MAJORS) {
  const button = el("button", { type: "button", textContent: major.name });
  button.dataset.region = major.id;
  button.addEventListener("click", () => {
    activeMajor = activeMajor === major.id ? null : major.id;
    close();
  });
  byId<HTMLElement>("majors").append(button);
}

// ---- Popup ----

function topicList(title: string, ids: string[], empty: string) {
  const section = el("div", { className: "topics" }, el("h3", { textContent: title }));
  if (ids.length === 0) section.append(el("p", { textContent: empty }));
  for (const id of ids) {
    const node = nodes.get(id)!;
    const button = el("button", { type: "button", textContent: node.name });
    button.dataset.region = node.region;
    button.addEventListener("click", () => open(node, true));
    section.append(button);
  }
  return section;
}

function sourceLine(id: string) {
  const source = sourceOf(id);
  if (!source) return el("p", { className: "source", textContent: "Source: added for this tree. It is not an item on the published lists." });
  return el("p", { className: "source" }, "Source: ", el("a", { href: source.url, target: "_blank", rel: "noreferrer", textContent: source.text }));
}

function open(node: Node, moveCamera = false) {
  selected = node;
  const count = requiredFor(node.id).size;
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
    el("p", { className: "kind", textContent: node.core ? "Core subject" : "Topic" }),
    title,
    el("p", { textContent: node.description }),
    el("p", { className: "use" }, el("strong", { textContent: "In practice: " }), node.use),
    topicList("Learn first", node.needs, "Nothing. You can start here."),
    topicList("Leads to", node.unlocks, "Nothing further on this tree."),
    el("h3", { textContent: majors.length === MAJORS.length ? "Used in all seven majors" : "Used in" }),
    ...(majors.length === MAJORS.length ? [] : [el("ul", { className: "used" }, ...majors)]),
    ...(count > node.needs.length ? [el("p", { className: "count", textContent: `${count} topics lead here in total.` })] : []),
    sourceLine(node.id),
  );
  popup.dataset.region = node.region;
  popup.hidden = false;
  popup.scrollTop = 0;
  refresh();
  if (moveCamera) {
    // On phones the popup covers the lower half, so keep the topic above it.
    const phone = window.matchMedia("(max-width: 700px)").matches;
    camera.focus(...positions[node.id], phone ? 0.2 : 0.5);
  }
  placePopup();
  title.focus({ preventScroll: true });
}

function close(returnFocus = false) {
  const shape = selected && shapes.get(selected.id);
  selected = null;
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
}

/** The closest topic to the pointer, so dots stay easy to hit when zoomed out. */
function nearestTo(event: MouseEvent): Node | null {
  const at = camera.toWorld(event);
  let best: Node | null = null;
  let reach = Math.max(28, 16 / at.scale);
  for (const node of all) {
    const [x, y] = positions[node.id];
    const distance = Math.hypot(x - at.x, y - at.y);
    if (distance < reach) [best, reach] = [node, distance];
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
svg.addEventListener("pointermove", (event) => hover(event.pointerType === "mouse" && event.buttons === 0 ? nearestTo(event) : null));
svg.addEventListener("pointerleave", () => hover(null));

const nodeAt = (target: EventTarget | null) => {
  const id = (target as Element | null)?.closest<SVGGElement>(".node")?.dataset.id;
  return id ? nodes.get(id)! : null;
};

svg.addEventListener("click", (event) => {
  if (camera.wasDragged()) return;
  const node = nearestTo(event);
  if (node && node !== selected) open(node);
  else close();
});

svg.addEventListener("keydown", (event) => {
  const node = nodeAt(event.target);
  if (!node || (event.key !== "Enter" && event.key !== " ")) return;
  event.preventDefault();
  open(node, true);
});

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !popup.hidden) close(true);
});

// ---- Search ----

let matches: Node[] = [];
let active = 0;

function showResults() {
  const query = search.value.trim().toLowerCase();
  const rank = (node: Node) => {
    const name = node.name.toLowerCase();
    return name.startsWith(query) ? 0 : name.includes(` ${query}`) ? 1 : 2;
  };
  matches = query ? all.filter((n) => n.name.toLowerCase().includes(query)).sort((a, b) => rank(a) - rank(b)).slice(0, 8) : [];
  active = Math.min(active, Math.max(0, matches.length - 1));
  results.replaceChildren(
    ...matches.map((node, i) => {
      const item = el("li", { id: `result-${i}`, role: "option", textContent: node.name });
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
  open(node, true);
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
byId<HTMLButtonElement>("zoom-fit").addEventListener("click", () => camera.fit());
window.addEventListener("resize", () => placePopup());

camera.fit();
refresh();
// The whole tree is too small to read on a phone, so start closer in.
if (window.matchMedia("(max-width: 700px)").matches) camera.zoomBy(0.42 / labelScale);
