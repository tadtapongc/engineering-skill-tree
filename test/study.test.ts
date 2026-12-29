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

test("no topic repeats a term from itself or its direct prerequisites, or copies a meaning upstream", () => {
  const entries = (id: string) => (STUDY[id]?.learn ?? []).map(([term, meaning]) => [term.toLowerCase(), meaning.toLowerCase()] as const);
  for (const id of Object.keys(STUDY)) {
    const own = entries(id);
    const ownTerms = own.map(([term]) => term);
    assert.equal(new Set(ownTerms).size, ownTerms.length, id);
    for (const direct of topics.get(id)!.needs) {
      for (const [term] of entries(direct)) assert.ok(!ownTerms.includes(term), `${id} repeats "${term}" from direct prerequisite ${direct}`);
    }
    const ownPairs = new Set(own.map(([term, meaning]) => `${term}\0${meaning}`));
    for (const before of requiredFor(id)) {
      for (const [term, meaning] of entries(before)) assert.ok(!ownPairs.has(`${term}\0${meaning}`), `${id} copies "${term}" from ${before}`);
    }
  }
});

test("sentences are short, and goals can be checked", () => {
  for (const [id, { what, learn, goals }] of Object.entries(STUDY)) {
    const sentences = [...what.split(/(?<=[.!?])\s+/), ...learn.map(([, meaning]) => meaning), ...goals];
    for (const sentence of sentences) assert.ok(sentence.split(/\s+/).length <= 25, `${id}: ${sentence}`);
    for (const goal of goals) assert.doesNotMatch(goal, /^(understand|know|learn|be familiar|appreciate)\b/i, id);
  }
});
