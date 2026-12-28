import assert from "node:assert/strict";
import { test } from "node:test";
import { requiredFor, topics } from "../src/data/index.ts";
import { studySource } from "../src/data/sources.ts";
import { STUDY } from "../src/data/study.ts";

test("every topic has a complete study note with real sources", () => {
  assert.deepEqual([...topics.keys()].filter((id) => !STUDY[id]), []);
  for (const [id, { what, learn, goals }] of Object.entries(STUDY)) {
    assert.ok(topics.has(id), id);
    assert.ok(what && learn.length && goals.length, id);
    for (const [term, meaning, from] of learn) assert.ok(term && meaning && studySource(from), `${id}: ${term} has no source`);
  }
});

test("no topic repeats a term from itself or from a topic before it", () => {
  const terms = (id: string) => (STUDY[id]?.learn ?? []).map(([term]) => term.toLowerCase());
  for (const id of Object.keys(STUDY)) {
    const own = terms(id);
    assert.equal(new Set(own).size, own.length, id);
    for (const before of requiredFor(id)) for (const term of terms(before)) assert.ok(!own.includes(term), `${id} repeats "${term}" from ${before}`);
  }
});

test("sentences are short, and goals can be checked", () => {
  for (const [id, { what, learn, goals }] of Object.entries(STUDY)) {
    const sentences = [...what.split(/(?<=[.!?])\s+/), ...learn.map(([, meaning]) => meaning), ...goals];
    for (const sentence of sentences) assert.ok(sentence.split(/\s+/).length <= 25, `${id}: ${sentence}`);
    for (const goal of goals) assert.doesNotMatch(goal, /^(understand|know|learn|be familiar|appreciate)\b/i, id);
  }
});
