import type { MajorId, RegionId, Topic } from "./types.ts";
import chemical from "./chemical.ts";
import civil from "./civil.ts";
import ece from "./ece.ts";
import environmental from "./environmental.ts";
import foundation from "./foundation.ts";
import industrial from "./industrial.ts";
import mechanical from "./mechanical.ts";
import software from "./software.ts";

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
}

const regions: Record<RegionId, Topic[]> = { foundation, software, ece, mechanical, civil, environmental, chemical, industrial };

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

/** Every topic required before the given one, not including itself. */
export function requiredFor(id: string): Set<string> {
  const found = new Set<string>();
  const visit = (current: string) => {
    for (const need of nodes.get(current)!.needs) {
      if (found.has(need)) continue;
      found.add(need);
      visit(need);
    }
  };
  visit(id);
  return found;
}

for (const node of nodes.values()) {
  const taughtBy = node.region === "foundation" ? node.also : [node.region, ...node.also];
  for (const id of [node.id, ...requiredFor(node.id)]) {
    for (const major of taughtBy) nodes.get(id)!.majors.add(major);
  }
}
