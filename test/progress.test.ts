import assert from "node:assert/strict";
import { test } from "node:test";
import { requiredFor, topics } from "../src/data/index.ts";
import { isReady, parse, serialize, toMark, toUnmark } from "../src/progress.ts";

const complete = (learned: Set<string>) => [...learned].every((id) => topics.get(id)!.needs.every((need) => learned.has(need)));

test("marking a topic marks its whole path", () => {
  assert.equal(toMark(new Set(), "controls").length, 10);
  const learned = new Set(toMark(new Set(), "ode"));
  assert.deepEqual(toMark(learned, "ode"), []);
  assert.ok(!toMark(learned, "controls").includes("calculus"));
});

test("unmarking also removes the later topics that need it, and nothing else", () => {
  const learned = new Set(toMark(new Set(), "controls"));
  assert.deepEqual(toUnmark(learned, "calculus").sort(), ["calculus", "controls", "feedback", "laplace", "ode", "stability"]);
  assert.deepEqual(toUnmark(learned, "controls"), ["controls"]);
});

test("no order of marking and unmarking leaves a learned topic without its base", () => {
  const ids = [...topics.keys()];
  let seed = 7;
  const random = (n: number) => (seed = (seed * 1103515245 + 12345) % 2147483648) % n;
  const learned = new Set<string>();
  for (let i = 0; i < 1500; i++) {
    const id = ids[random(ids.length)];
    if (learned.has(id)) for (const topic of toUnmark(learned, id)) learned.delete(topic);
    else for (const topic of toMark(learned, id)) learned.add(topic);
    assert.ok(complete(learned), `after ${id}`);
  }
});

test("a topic is ready exactly when it is the only one left on its path", () => {
  const learned = new Set(toMark(new Set(), "ode"));
  for (const id of topics.keys()) assert.equal(isReady(learned, id), toMark(learned, id).length === 1, id);
  assert.ok(isReady(new Set(), "algebra"));
});

test("saved progress survives a round trip, a removed topic and a bad file", () => {
  const learned = new Set([...requiredFor("controls"), "topic-from-an-old-version"]);
  assert.deepEqual(parse(serialize(learned)), learned);
  assert.deepEqual(toUnmark(learned, "stability"), ["stability"]);
  for (const bad of ["", "hello", "null", "[]", '{"learned":["algebra"]}', '{"app":"engineering-skill-tree","version":1,"learned":[1]}']) assert.equal(parse(bad), null, bad);
});
