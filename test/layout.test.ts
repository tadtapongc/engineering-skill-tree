import assert from "node:assert/strict";
import { test } from "node:test";
import { nodes } from "../src/data/index.ts";
import layout from "../src/data/layout.json" with { type: "json" };

const positions = layout as unknown as Record<string, [number, number]>;

test("layout covers exactly the current topics", () => {
  assert.deepEqual(Object.keys(positions).sort(), [...nodes.keys()].sort(), "run `npm run layout`");
});

test("every topic is further from the center than what it needs", () => {
  const radius = (id: string) => Math.hypot(...positions[id]);
  for (const node of nodes.values()) for (const need of node.needs) assert.ok(radius(need) < radius(node.id) - 50, `${need} -> ${node.id}`);
});

test("topics that need nothing first stay near the inner edge", () => {
  for (const node of nodes.values()) {
    if (node.needs.length) continue;
    const limit = node.region === "foundation" ? 260 : 610;
    assert.ok(Math.hypot(...positions[node.id]) <= limit, node.id);
  }
});

test("topics never sit on top of each other", () => {
  const list = Object.entries(positions);
  for (const [i, [a, [ax, ay]]] of list.entries()) {
    for (const [b, [bx, by]] of list.slice(0, i)) assert.ok(Math.hypot(ax - bx, ay - by) > 60, `${a} and ${b}`);
  }
});
