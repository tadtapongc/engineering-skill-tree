/**
 * Places each specialization on a small grid and writes src/data/specialization-layout.json.
 * A position is [across, outward]: outward grows away from the main tree, so what you learn first is nearer to it.
 */
import { writeFileSync } from "node:fs";
import { specializations } from "../src/data/index.ts";

const ACROSS = 170;
const OUTWARD = 150;

let seed = 1;
const random = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

const result: Record<string, [number, number]> = {};
for (const { name, topics } of specializations) {
  const count = topics.length;
  const index = new Map(topics.map((topic, i) => [topic.id, i]));
  const links = topics.flatMap((topic, to) => topic.needs.flatMap((id) => (index.has(id) ? [[index.get(id)!, to]] : [])));
  const depth = topics.map(() => 0);
  for (let pass = 0; pass < count; pass++) for (const [from, to] of links) depth[to] = Math.max(depth[to], depth[from] + 1);
  // A big specialization gets spare places and a longer search, or its links tangle.
  const big = count > 30;
  const steps = big ? 240_000 : 60_000;
  // The largest ones also start in learning order and search more freely, or a link can stay stuck pointing back toward the main tree.
  const huge = count > 55;
  if (huge) seed = 1;
  const spare = count > 50 ? 2 : big ? 1 : 0;
  const columns = Math.ceil(Math.sqrt(count * 1.4)) + spare;
  const rows = Math.max(Math.max(...depth) + 1, Math.ceil(count / columns)) + spare;
  // Odd rows shift by half a column so links do not run straight through the row between.
  const slots = Array.from({ length: columns * rows }, (_, slot) => {
    const row = Math.floor(slot / columns);
    return [(slot % columns) - (columns - 1) / 2 + (row % 2 ? 0.25 : -0.25), row];
  });

  const cross = (a: number[], b: number[], c: number[]) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const cost = (at: number[]) => {
    let total = 0;
    for (const [from, to] of links) {
      const a = slots[at[from]];
      const b = slots[at[to]];
      if (b[1] <= a[1]) total += 1000;
      total += (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
      for (let i = 0; i < count; i++) {
        if (i === from || i === to) continue;
        const p = slots[at[i]];
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const along = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / length ** 2;
        if (along > 0 && along < 1 && Math.abs(cross(a, b, p)) / length < 0.25) total += 15;
      }
      for (const [from2, to2] of links) {
        if (from2 <= from || from2 === to || to2 === from || to2 === to) continue;
        const c = slots[at[from2]];
        const d = slots[at[to2]];
        if (cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0) total += 10;
      }
    }
    // Leave the unused places at the outer corners.
    for (let i = 0; i < count; i++) total += 0.1 * (slots[at[i]][0] ** 2 + slots[at[i]][1]);
    return total;
  };

  let best: number[] = [];
  let bestCost = Infinity;
  for (let run = 0; run < 4; run++) {
    // Entries past `count` are the empty places.
    const at = slots.map((_, i) => i);
    if (huge) {
      const used = Array(rows).fill(0);
      topics.forEach((_, i) => {
        let row = depth[i];
        while (used[row] === columns) row++;
        const slot = at.indexOf(row * columns + used[row]++);
        [at[i], at[slot]] = [at[slot], at[i]];
      });
    }
    let now = cost(at);
    for (let step = 0; step < steps; step++) {
      const heat = (huge ? 120 : 20) * (1 - step / steps) ** 3 + 0.01;
      const i = Math.floor(random() * count);
      const j = Math.floor(random() * at.length);
      [at[i], at[j]] = [at[j], at[i]];
      const next = cost(at);
      if (next <= now || random() < Math.exp((now - next) / heat)) now = next;
      else [at[i], at[j]] = [at[j], at[i]];
      if (now < bestCost) [best, bestCost] = [at.slice(0, count), now];
    }
  }
  topics.forEach((topic, i) => {
    const [column, row] = slots[best[i]];
    result[topic.id] = [Math.round(column * ACROSS), row * OUTWARD];
  });
  console.log(`${name}: ${count} topics, ${columns} x ${rows}, cost ${bestCost.toFixed(1)}`);
}
const lines = Object.entries(result).map(([id, place]) => `  ${JSON.stringify(id)}: ${JSON.stringify(place)}`);
writeFileSync(new URL("../src/data/specialization-layout.json", import.meta.url), `{\n${lines.join(",\n")}\n}\n`);
