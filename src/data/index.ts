import type { MajorId, RegionId, SpecializationData, Topic } from "./types.ts";
import chemical from "./chemical.ts";
import civil from "./civil.ts";
import ece from "./ece.ts";
import environmental from "./environmental.ts";
import foundation from "./foundation.ts";
import industrial from "./industrial.ts";
import mechanical from "./mechanical.ts";
import software from "./software.ts";
import specializationData from "./specializations.ts";

/** Clockwise from the top. Neighbors share the most topics. */
export const MAJORS: { id: MajorId; name: string }[] = [
  { id: "software", name: "Software" },
  { id: "ece", name: "Electrical and Computer" },
  { id: "mechanical", name: "Mechanical" },
  { id: "civil", name: "Civil" },
  { id: "environmental", name: "Environmental" },
  { id: "chemical", name: "Chemical" },
  { id: "industrial", name: "Industrial and Systems" },
];

export interface Node extends Topic {
  region: RegionId;
  /** Topics that directly need this one. */
  unlocks: string[];
  /** Every major that teaches this topic or needs it for something it teaches. */
  majors: Set<MajorId>;
  /** Set for topics outside the main tree. */
  specialization?: Specialization;
}

export interface Specialization extends Omit<SpecializationData, "topics"> {
  topics: Node[];
}

const regions: Record<RegionId, Topic[]> = { foundation, software, ece, mechanical, civil, environmental, chemical, industrial };

/** The main tree. */
export const nodes = new Map<string, Node>();
for (const [region, topics] of Object.entries(regions) as [RegionId, Topic[]][]) {
  for (const topic of topics) {
    if (nodes.has(topic.id)) throw new Error(`Duplicate topic id: ${topic.id}`);
    nodes.set(topic.id, { ...topic, region, unlocks: [], majors: new Set() });
  }
}

for (const node of nodes.values()) {
  for (const id of node.needs) {
    const needed = nodes.get(id);
    if (!needed) throw new Error(`${node.id} needs unknown topic: ${id}`);
    needed.unlocks.push(node.id);
  }
}

/** The main tree and every specialization topic. */
export const topics = new Map<string, Node>(nodes);

export const specializations: Specialization[] = specializationData.map((data) => {
  const specialization: Specialization = { ...data, topics: [] };
  for (const topic of data.topics) {
    if (topics.has(topic.id)) throw new Error(`Duplicate topic id: ${topic.id}`);
    const node: Node = { ...topic, region: data.major, unlocks: [], majors: new Set([data.major]), specialization };
    specialization.topics.push(node);
    topics.set(node.id, node);
  }
  return specialization;
});

// A topic may need topics of any specialization, so link them only after all are added.
for (const node of specializations.flatMap((specialization) => specialization.topics)) {
  for (const id of node.needs) {
    const needed = topics.get(id);
    if (!needed) throw new Error(`${node.id} needs unknown topic: ${id}`);
    // A main-tree topic lists only main-tree topics, because scripts/layout.ts places that tree on its own.
    if (needed.specialization) needed.unlocks.push(node.id);
  }
}

/** Every topic required before the given one, not including itself. */
export function requiredFor(id: string): Set<string> {
  const found = new Set<string>();
  const visit = (current: string) => {
    for (const need of topics.get(current)!.needs) {
      if (found.has(need)) continue;
      found.add(need);
      visit(need);
    }
  };
  visit(id);
  return found;
}

/**
 * Sorts topics into steps: each topic comes one step after the last topic it needs.
 * The ids must include everything those topics need.
 */
export function learningPath(ids: Iterable<string>): Node[][] {
  const steps: Node[][] = [];
  const stepOf = new Map<string, number>();
  const place = (id: string): number => {
    const known = stepOf.get(id);
    if (known !== undefined) return known;
    const node = topics.get(id)!;
    const step = Math.max(-1, ...node.needs.map(place)) + 1;
    stepOf.set(id, step);
    (steps[step] ??= []).push(node);
    return step;
  };
  for (const id of ids) place(id);
  return steps;
}

for (const node of nodes.values()) {
  const taughtBy = node.region === "foundation" ? node.also : [node.region, ...node.also];
  for (const id of [node.id, ...requiredFor(node.id)]) {
    for (const major of taughtBy) nodes.get(id)!.majors.add(major);
  }
}

for (const node of specializations.flatMap((specialization) => specialization.topics)) {
  for (const id of requiredFor(node.id)) {
    const needed = topics.get(id)!;
    if (needed.specialization) needed.majors.add(node.specialization!.major);
  }
}
