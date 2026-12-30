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

/** Terms that a topic teaches again on purpose, right after a topic it needs, with a meaning of its own. */
const REVISITED = new Set([
  "virtualization -> isolation: virtual machines",
  "valves -> ctrlvalves: globe valves",
  "supplychain -> supplierq: supplier selection",
  "retrieval -> mlpipes: retrieval-augmented generation",
  "queues -> taillatency: utilization",
  "dsp -> antialias: aliasing",
  "advtreat -> extreat: advanced oxidation",
  "ventilation -> indoorair: source control",
  "robmap -> vrtrack: mapping while moving",
  "hfmethods -> uxexperiment: independent and dependent variables",
  "hfmethods -> uxexperiment: order effects",
  "movecontrol -> uxexperiment: fitts's law",
  "codequality -> vulnfind: static analysis",
  "codequality -> vulnfind: dynamic analysis",
  "compperf -> sysscale: amdahl's law",
  "reliability -> parallel: availability",
  "reliability -> parallel: maintainability",
  "waste -> revlogist: waste hierarchy",
  "webbasics -> svccontract: status codes",
  "conduction -> circuitlimits: thermal resistance",
  "privacyeng -> webprivacy: personal data",
  "privacyeng -> webprivacy: data minimization",
  "energyimpact -> greensc: carbon footprint",
  "envhealth -> ergonomics: noise",
  "sensors -> mobilesensors: motion sensors",
  "affine3d -> robmap: coordinate frames",
]);

test("no topic repeats a term from itself or its direct prerequisites, or copies a meaning upstream", () => {
  const revisited = new Set<string>();
  const entries = (id: string) => (STUDY[id]?.learn ?? []).map(([term, meaning]) => [term.toLowerCase(), meaning.toLowerCase()] as const);
  for (const id of Object.keys(STUDY)) {
    const own = entries(id);
    const ownTerms = own.map(([term]) => term);
    assert.equal(new Set(ownTerms).size, ownTerms.length, id);
    for (const direct of topics.get(id)!.needs) {
      for (const [term] of entries(direct)) {
        if (!ownTerms.includes(term)) continue;
        const link = `${direct} -> ${id}: ${term}`;
        assert.ok(REVISITED.has(link), `${id} repeats "${term}" from direct prerequisite ${direct}`);
        revisited.add(link);
      }
    }
    const ownPairs = new Set(own.map(([term, meaning]) => `${term}\0${meaning}`));
    for (const before of requiredFor(id)) {
      for (const [term, meaning] of entries(before)) assert.ok(!ownPairs.has(`${term}\0${meaning}`), `${id} copies "${term}" from ${before}`);
    }
  }
  assert.deepEqual([...REVISITED].filter((link) => !revisited.has(link)), [], "remove links that no longer repeat a term");
});

test("sentences are short, and goals can be checked", () => {
  for (const [id, { what, learn, goals }] of Object.entries(STUDY)) {
    const sentences = [...what.split(/(?<=[.!?])\s+/), ...learn.map(([, meaning]) => meaning), ...goals];
    for (const sentence of sentences) assert.ok(sentence.split(/\s+/).length <= 25, `${id}: ${sentence}`);
    for (const goal of goals) assert.doesNotMatch(goal, /^(understand|know|learn|be familiar|appreciate)\b/i, id);
  }
});
