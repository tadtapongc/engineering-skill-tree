import assert from "node:assert/strict";
import { test } from "node:test";
import { learningPath, MAJORS, nodes, requiredFor, specializations, topics } from "../src/data/index.ts";

function check(ids: string[], label: string) {
  const steps = learningPath(ids);
  const stepOf = new Map(steps.flatMap((step, i) => step.map((node) => [node.id, i] as const)));
  assert.deepEqual([...stepOf.keys()].sort(), [...new Set(ids)].sort(), `${label}: a topic is missing or extra`);
  assert.equal(steps.flat().length, stepOf.size, `${label}: a topic appears twice`);
  for (const node of steps.flat()) {
    const last = Math.max(-1, ...node.needs.map((need) => stepOf.get(need)!));
    assert.equal(stepOf.get(node.id), last + 1, `${label}: ${node.id}`);
  }
}

test("every topic's learning path puts each topic right after what it needs", () => {
  for (const id of topics.keys()) check([...requiredFor(id), id], id);
});

test("every major and specialization has a complete learning path", () => {
  for (const { id } of MAJORS) check([...nodes.values()].filter((node) => node.majors.has(id)).map((node) => node.id), id);
  for (const { id, topics: own } of specializations) check([...new Set(own.flatMap((node) => [node.id, ...requiredFor(node.id)]))], id);
});
