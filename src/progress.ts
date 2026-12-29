import { requiredFor, topics } from "./data/index.ts";

/** Ids of learned topics. It may hold ids that no longer exist, so renaming a topic never deletes saved progress. */
export type Learned = ReadonlySet<string>;

/** Unlearned topics earlier on this topic's prerequisite path. */
export function missingBefore(learned: Learned, id: string): string[] {
  return [...requiredFor(id)].filter((topic) => !learned.has(topic));
}

/** What marking this topic with its path adds: the topic and everything before it that is not learned yet. */
export function toMark(learned: Learned, id: string): string[] {
  return [...requiredFor(id), id].filter((topic) => !learned.has(topic));
}

/** True when the topic is not learned yet and every direct prerequisite is learned. */
export function isReady(learned: Learned, id: string): boolean {
  return !learned.has(id) && topics.get(id)!.needs.every((need) => learned.has(need));
}

const APP = "engineering-skill-tree";

export function serialize(learned: Learned): string {
  return JSON.stringify({ app: APP, version: 1, learned: [...learned] }, null, 2);
}

/** Reads saved progress, or returns null when the text is not a progress file. */
export function parse(text: string): Set<string> | null {
  try {
    const data = JSON.parse(text);
    const valid = data?.app === APP && data.version === 1 && Array.isArray(data.learned) && data.learned.every((id: unknown) => typeof id === "string");
    return valid ? new Set(data.learned) : null;
  } catch {
    return null;
  }
}
