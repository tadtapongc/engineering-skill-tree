import assert from "node:assert/strict";
import { test } from "node:test";
import { MAJORS, nodes, requiredFor, topics } from "../src/data/index.ts";
import { SOURCES, sourcesOf } from "../src/data/sources.ts";
import type { MajorId } from "../src/data/types.ts";

test("learning order never loops", () => {
  for (const id of nodes.keys()) assert.ok(!requiredFor(id).has(id), `${id} requires itself`);
});

test("no link repeats what another link already implies", () => {
  const redundant: string[] = [];
  for (const node of nodes.values()) {
    for (const need of node.needs) {
      if (node.needs.some((other) => other !== need && requiredFor(other).has(need))) redundant.push(`${need} -> ${node.id}`);
    }
  }
  assert.deepEqual(redundant, []);
});

test("no topic lists the same link twice", () => {
  for (const { id, needs } of topics.values()) assert.equal(new Set(needs).size, needs.length, id);
});

test("every topic has text and at least one major", () => {
  const names = new Set<string>();
  for (const node of nodes.values()) {
    assert.ok(node.name && node.description && node.use, node.id);
    assert.ok(node.majors.size > 0, `${node.id} belongs to no major`);
    assert.ok(!names.has(node.name), `duplicate name ${node.name}`);
    names.add(node.name);
  }
});

test("every major has core subjects of its own", () => {
  for (const major of MAJORS) {
    const own = [...nodes.values()].filter((n) => n.region === major.id);
    assert.ok(own.filter((n) => n.core).length >= 3, major.id);
  }
});

test("every topic has a source, and every source points to a real section", () => {
  assert.deepEqual(Object.keys(SOURCES).sort(), [...nodes.keys()].sort());
  for (const id of nodes.keys()) assert.ok(sourcesOf(id).every(({ text }) => !text.includes("undefined")), id);
});

test("a topic is shown for the major whose list it comes from", () => {
  const majorOf: Record<string, MajorId> = { swebok: "software", ece: "ece", mech: "mechanical", civil: "civil", env: "environmental", chem: "chemical", ind: "industrial" };
  for (const node of nodes.values()) {
    const major = majorOf[SOURCES[node.id].split(" ")[0]];
    if (major) assert.ok(node.majors.has(major), `${node.id} is hidden from ${major}`);
  }
});
