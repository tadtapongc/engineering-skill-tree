import assert from "node:assert/strict";
import { test } from "node:test";
import { requiredFor, topics } from "../src/data/index.ts";
import { isReady, missingBefore, parse, serialize, toMark } from "../src/progress.ts";

test("marking a topic with its path includes all unlearned prerequisites", () => {
  const pathLen = requiredFor("controls").size + 1;
  assert.ok(pathLen >= 5);
  assert.equal(toMark(new Set(), "controls").length, pathLen);
  const learned = new Set(toMark(new Set(), "ode"));
  assert.deepEqual(toMark(learned, "ode"), []);
  assert.ok(!toMark(learned, "controls").includes("calculus"));
});

test("flexible progress allows marking or unmarking a single topic and reports gaps below it", () => {
  const learned = new Set(["controls"]);
  assert.equal(missingBefore(learned, "controls").length, requiredFor("controls").size);
  assert.ok(!isReady(learned, "controls"));
  const full = new Set(toMark(new Set(), "controls"));
  full.delete("calculus");
  assert.ok(full.has("controls"));
  assert.deepEqual(missingBefore(full, "controls"), ["calculus"]);
});

test("a topic is ready when it is unlearned and all its direct prerequisites are learned", () => {
  const learned = new Set(toMark(new Set(), "ode"));
  for (const id of topics.keys()) assert.equal(isReady(learned, id), toMark(learned, id).length === 1, id);
  assert.ok(isReady(new Set(), "algebra"));
  // Even with a gap further down (algebra unmarked), having all direct prerequisites learned makes ode ready.
  assert.ok(requiredFor("ode").has("algebra") && !topics.get("ode")!.needs.includes("algebra"));
  assert.ok(isReady(new Set(topics.get("ode")!.needs), "ode"));
});

test("saved progress survives a round trip, a removed topic and a bad file", () => {
  const learned = new Set([...requiredFor("controls"), "topic-from-an-old-version"]);
  assert.deepEqual(parse(serialize(learned)), learned);
  for (const bad of ["", "hello", "null", "[]", '{"learned":["algebra"]}', '{"app":"engineering-skill-tree","version":1,"learned":[1]}']) assert.equal(parse(bad), null, bad);
});
