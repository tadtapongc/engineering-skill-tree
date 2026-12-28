// Places every topic and writes src/data/layout.json. Run `npm run layout` after changing topics or links.
// Topics sit on rings around the center. A topic is always on a ring further out than everything it needs,
// and simulated annealing then shortens links and separates labels. Several seeds run at once; the best wins.
import { writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { MAJORS, nodes } from "../src/data/index.ts";

const RING_GAP = 116;
const FIRST_RING = 135;
const FIRST_MAJOR_RING = 4;
const LAST_RING = 14;
const LABEL_W = 122;
const LABEL_H = 80;
const NODE_CLEARANCE = 30;
const STEPS = 700_000;
const SECTOR = (2 * Math.PI) / MAJORS.length;

function solve(seed: number) {
  let state = seed;
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let v = Math.imul(state ^ (state >>> 15), 1 | state);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };

  const list = [...nodes.values()];
  const index = new Map(list.map((n, i) => [n.id, i]));
  const needs = list.map((n) => n.needs.map((id) => index.get(id)!));
  const unlocks = list.map((n) => n.unlocks.map((id) => index.get(id)!));
  const edges = needs.flatMap((from, to) => from.map((f) => [f, to] as const));
  const edgesOf = list.map((_, i) => edges.flatMap((e, k) => (e.includes(i) ? [k] : [])));
  const center = list.map((n) => MAJORS.findIndex((m) => m.id === n.region) * SECTOR - Math.PI / 2);
  const inMajor = list.map((n) => n.region !== "foundation");

  const ring: number[] = list.map(() => 0);
  const place = (i: number): number =>
    (ring[i] ||= Math.max(inMajor[i] ? FIRST_MAJOR_RING : 1, ...needs[i].map((n) => place(n) + 1)));
  list.forEach((_, i) => place(i));
  // Keeps topics close to the earliest ring they could be on, so beginner topics do not look advanced.
  const limit = ring.map((first, i) => first + (needs[i].length ? 3 : 1));

  const angle = list.map((_, i) => (inMajor[i] ? center[i] + (random() - 0.5) * SECTOR * 0.8 : random() * 2 * Math.PI));
  const x = list.map(() => 0);
  const y = list.map(() => 0);
  const project = (i: number) => {
    const r = FIRST_RING + (ring[i] - 1) * RING_GAP;
    x[i] = r * Math.cos(angle[i]);
    y[i] = r * Math.sin(angle[i]);
  };
  list.forEach((_, i) => project(i));

  const overlap = (a: number, b: number) => {
    const w = LABEL_W - Math.abs(x[a] - x[b]);
    const h = LABEL_H - Math.abs(y[a] - y[b]);
    return w > 0 && h > 0 ? 6 + (12 * Math.min(w, h)) / LABEL_H : 0;
  };
  const near = (k: number, i: number) => {
    const [a, b] = edges[k];
    if (a === i || b === i) return 0;
    const dx = x[b] - x[a];
    const dy = y[b] - y[a];
    const at = Math.max(0, Math.min(1, ((x[i] - x[a]) * dx + (y[i] - y[a]) * dy) / (dx * dx + dy * dy)));
    const ex = x[i] - x[a] - at * dx;
    const ey = y[i] - y[a] - at * dy;
    return ex * ex + ey * ey < NODE_CLEARANCE * NODE_CLEARANCE ? 3 : 0;
  };
  const side = (a: number, b: number, p: number) => (x[b] - x[a]) * (y[p] - y[a]) - (y[b] - y[a]) * (x[p] - x[a]) > 0;
  const cross = (k: number, j: number) => {
    const [a, b] = edges[k];
    const [p, q] = edges[j];
    if (a === p || a === q || b === p || b === q) return 0;
    return side(a, b, p) !== side(a, b, q) && side(p, q, a) !== side(p, q, b) ? 0.5 : 0;
  };

  const cost = (i: number) => {
    let total = 0.15 * ring[i];
    if (inMajor[i]) {
      const off = Math.abs(Math.atan2(Math.sin(angle[i] - center[i]), Math.cos(angle[i] - center[i])));
      total += 0.4 * off + 150 * Math.max(0, off - SECTOR * 0.44);
    }
    for (let j = 0; j < list.length; j++) if (j !== i) total += overlap(i, j);
    for (let k = 0; k < edges.length; k++) total += near(k, i);
    for (const k of edgesOf[i]) {
      const [a, b] = edges[k];
      total += (Math.hypot(x[a] - x[b], y[a] - y[b]) / 200) ** 1.5;
      for (let j = 0; j < list.length; j++) if (j !== i) total += near(k, j);
      for (let j = 0; j < edges.length; j++) total += cross(k, j);
    }
    return total;
  };

  for (let step = 0; step < STEPS; step++) {
    const heat = 6 * (1 - step / STEPS) ** 2 + 0.01;
    const i = Math.floor(random() * list.length);
    const before = cost(i);
    const oldAngle = angle[i];
    const oldRing = ring[i];
    if (random() < 0.25) {
      const min = Math.max(inMajor[i] ? FIRST_MAJOR_RING : 1, ...needs[i].map((n) => ring[n] + 1));
      const max = Math.min(LAST_RING, limit[i], ...unlocks[i].map((n) => ring[n] - 1));
      ring[i] = min + Math.floor(random() * (max - min + 1));
    }
    if (random() < 0.05 && !inMajor[i]) angle[i] = random() * 2 * Math.PI;
    else angle[i] += ((random() - 0.5) * (120 + 900 * (1 - step / STEPS))) / (FIRST_RING + ring[i] * RING_GAP);
    project(i);
    const change = cost(i) - before;
    if (change > 0 && random() >= Math.exp(-change / heat)) {
      angle[i] = oldAngle;
      ring[i] = oldRing;
      project(i);
    }
  }

  let overlaps = 0;
  let throughNodes = 0;
  let crossings = 0;
  for (let i = 0; i < list.length; i++) {
    for (let j = 0; j < i; j++) if (overlap(i, j)) overlaps++;
    for (let k = 0; k < edges.length; k++) if (near(k, i)) throughNodes++;
  }
  for (let k = 0; k < edges.length; k++) for (let j = 0; j < k; j++) if (cross(k, j)) crossings++;
  const score = overlaps * 50 + throughNodes * 5 + crossings;
  const positions = Object.fromEntries(list.map((n, i) => [n.id, [Math.round(x[i]), Math.round(y[i])]]));
  return { seed, score, overlaps, throughNodes, crossings, positions };
}

if (isMainThread) {
  const started = Date.now();
  // Leave half the processor free for everything else.
  const count = Math.max(2, Math.min(6, Math.floor(availableParallelism() / 2)));
  const results = await Promise.all(
    Array.from({ length: count }, (_, i) => new Promise<ReturnType<typeof solve>>((resolve, reject) => {
      new Worker(new URL(import.meta.url), { workerData: i + 1 }).once("message", resolve).once("error", reject);
    })),
  );
  results.sort((a, b) => a.score - b.score);
  for (const { positions, ...summary } of results) console.log(summary);
  const rows = Object.entries(results[0].positions).map(([id, at]) => `  "${id}": ${JSON.stringify(at)}`);
  writeFileSync(fileURLToPath(new URL("../src/data/layout.json", import.meta.url)), `{\n${rows.join(",\n")}\n}\n`);
  console.log(`Wrote layout.json in ${((Date.now() - started) / 1000).toFixed(1)}s`);
} else {
  parentPort!.postMessage(solve(workerData as number));
}
