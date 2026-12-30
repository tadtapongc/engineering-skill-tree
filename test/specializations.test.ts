import assert from "node:assert/strict";
import { test } from "node:test";
import { nodes, requiredFor, specializations, topics } from "../src/data/index.ts";
import { sourcesOf } from "../src/data/sources.ts";
import layout from "../src/data/specialization-layout.json" with { type: "json" };

const positions = layout as unknown as Record<string, [number, number]>;
const all = specializations.flatMap((specialization) => specialization.topics);

test("specializations add to the main tree without changing it", () => {
  assert.equal(specializations.length, 25);
  assert.equal(topics.size, nodes.size + all.length);
  for (const node of nodes.values()) for (const id of [...node.needs, ...node.unlocks]) assert.ok(nodes.has(id), `${node.id} -> ${id}`);
  for (const node of all) {
    for (const id of requiredFor(node.id)) {
      const needed = topics.get(id)!;
      if (needed.specialization) assert.ok(needed.majors.has(node.specialization!.major), `${needed.id} missing major ${node.specialization!.major}`);
    }
  }
});

test("specialization links never loop or repeat what another link implies", () => {
  for (const node of all) {
    assert.ok(!requiredFor(node.id).has(node.id), `${node.id} requires itself`);
    for (const id of node.needs) {
      assert.ok(!node.needs.some((other) => other !== id && requiredFor(other).has(id)), `${id} -> ${node.id} is already implied`);
    }
  }
});

test("every topic has text, a new name and a source", () => {
  const names = new Set([...nodes.values()].map((node) => node.name));
  for (const node of all) {
    assert.ok(node.description && node.use, node.id);
    assert.ok(!names.has(node.name), `duplicate name ${node.name}`);
    names.add(node.name);
    const sources = sourcesOf(node.id);
    if (node.specialization!.url) assert.match(sources[0].text, /^NCEES PE (Control Systems|(Civil|Mechanical|Electrical and Computer): .+), items? \d+[A-O](, \d+[A-O])*$/);
    // Without an exam, at least two publishers must name the topic. Two courses of one university are on the same site.
    else assert.ok(new Set(sources.map(({ url }) => new URL(url).host)).size >= 2, node.id);
  }
});

test("the exam list names real topics outside the specialization", () => {
  for (const { id, url, topics: own, alsoOnExam } of specializations) {
    assert.equal(alsoOnExam.length > 0, url !== undefined, id);
    assert.equal(new Set(alsoOnExam).size, alsoOnExam.length, `${id} repeats a topic`);
    for (const other of alsoOnExam) assert.ok(topics.has(other) && !own.some((node) => node.id === other), `${id}: ${other}`);
  }
});

test("each small tree grows outward and nothing overlaps", () => {
  assert.deepEqual(Object.keys(positions).sort(), all.map((node) => node.id).sort(), "run `npm run layout:specializations`");
  for (const { topics: own } of specializations) {
    for (const [i, a] of own.entries()) {
      for (const id of a.needs) if (own.some((node) => node.id === id)) assert.ok(positions[id][1] < positions[a.id][1], `${id} -> ${a.id}`);
      for (const b of own.slice(0, i)) assert.ok(Math.hypot(positions[a.id][0] - positions[b.id][0], positions[a.id][1] - positions[b.id][1]) > 120, `${a.id} and ${b.id}`);
    }
  }
});
