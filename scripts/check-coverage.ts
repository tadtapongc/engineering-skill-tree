/**
 * Checks a specialization worksheet against the published lists, before anything is added to the app.
 *
 *   node scripts/check-coverage.ts docs/specializations/civil <folder with the lists as text>
 *
 * Fails when an item has no place, a link is unknown or already implied, or a topic is already in the app.
 * Writes coverage.md beside the worksheet. The format is described in docs/specializations/GUIDE.md.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { nodes, requiredFor, topics as built } from "../src/data/index.ts";

interface Draft { id: string; name: string; needs: string[]; items: string[]; list: List }
interface List { file: string; name: string; topics: Draft[]; elsewhere: Map<string, string[]> }

const [folder, texts] = process.argv.slice(2);
if (!folder || !texts) throw new Error("Usage: node scripts/check-coverage.ts <worksheet folder> <list text folder>");

const lists: List[] = [];
for (const line of readFileSync(join(folder, "worksheet.txt"), "utf8").split(/\r?\n/)) {
  if (!line.trim()) continue;
  const list = lists.at(-1)!;
  if (line.startsWith("# ")) {
    const [, file, ...name] = line.split(" ");
    lists.push({ file, name: name.join(" "), topics: [], elsewhere: new Map() });
  } else if (line.startsWith("= ")) {
    for (const part of line.slice(2).split(";")) {
      const [item, ...ids] = part.trim().split(" ");
      list.elsewhere.set(item, ids);
    }
  } else {
    const [id, name, needs, items] = line.split("|");
    list.topics.push({ id, name, needs: needs.split(" "), items: items.split(" "), list });
  }
}

const problems: string[] = [];
const drafts = new Map<string, Draft>();
for (const topic of lists.flatMap((list) => list.topics)) {
  if (drafts.has(topic.id)) problems.push(`${topic.id}: id used twice`);
  drafts.set(topic.id, topic);
}
const nameOf = (id: string) => drafts.get(id)?.name ?? built.get(id)?.name;
const isNew = new Set(lists.map((list) => list.name));
const taken = new Map([...built.values()].filter((node) => !isNew.has(node.specialization?.name ?? "")).map((node) => [node.name.toLowerCase(), node.id]));

/** A topic and everything before it, in the draft or the main tree. */
function path(id: string, seen = new Set<string>()): Set<string> {
  if (seen.has(id)) return seen;
  seen.add(id);
  const draft = drafts.get(id);
  if (draft) for (const need of draft.needs) path(need, seen);
  else if (nodes.has(id)) for (const need of requiredFor(id)) seen.add(need);
  return seen;
}

/** Reads the item numbers ("1A") from lists numbered "1. Section" and "A. Item". */
function itemsOf(file: string): string[] {
  const items: string[] = [];
  let section = 0;
  for (const line of readFileSync(join(texts, file), "utf8").split(/\r?\n/)) {
    if (/Design Standards/.test(line)) break;
    const heading = line.match(/^\s*(\d+)\.\s+[A-Z]/);
    const item = line.match(/^\s*([A-Z])\.\s+\S/);
    if (heading) section = Number(heading[1]);
    else if (item && section) items.push(section + item[1]);
  }
  return items;
}

let page = "# Where every exam item went\n\nWritten by `scripts/check-coverage.ts`. *Italic* is the main tree. The wording of each item is in the published list.\n";
for (const list of lists) {
  const items = itemsOf(list.file);
  if (!items.length) problems.push(`${list.file}: no items found`);
  for (const topic of list.topics) {
    if (nodes.has(topic.id) || taken.has(topic.name.toLowerCase())) problems.push(`${topic.id}: already in the app`);
    if (new Set(topic.needs).size !== topic.needs.length) problems.push(`${topic.id}: the same link twice`);
    for (const need of topic.needs) {
      if (!nodes.has(need) && drafts.get(need)?.list !== list) problems.push(`${topic.id}: may not need ${need}`);
      if (topic.needs.some((other) => other !== need && path(other).has(need))) problems.push(`${topic.id}: ${need} is already implied`);
      if (path(need).has(topic.id)) problems.push(`${topic.id}: loops through ${need}`);
    }
    for (const item of topic.items) if (!items.includes(item)) problems.push(`${topic.id}: ${list.file} has no item ${item}`);
  }
  for (const [item, ids] of list.elsewhere) {
    if (!items.includes(item)) problems.push(`${list.file} has no item ${item}`);
    for (const id of ids) if (!nameOf(id)) problems.push(`${list.name} ${item}: unknown topic ${id}`);
  }
  page += `\n## ${list.name}\n\n${items.length} items, ${list.topics.length} new topics.\n\n| Item | Covered by |\n|---|---|\n`;
  for (const item of items) {
    const own = list.topics.filter((topic) => topic.items.includes(item)).map((topic) => topic.id);
    const all = [...new Set([...own, ...(list.elsewhere.get(item) ?? [])])];
    if (!all.length) problems.push(`${list.name} ${item}: has no place`);
    const label = (id: string) => {
      const draft = drafts.get(id);
      return !draft ? (nodes.has(id) ? `*${nameOf(id)}*` : `${nameOf(id)} (${built.get(id)!.specialization!.name})`) : draft.list === list ? draft.name : `${draft.name} (${draft.list.name})`;
    };
    page += `| ${item} | ${all.map(label).join("; ")} |\n`;
  }
  console.log(`${list.name}: ${items.length} items, ${list.topics.length} new topics`);
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
writeFileSync(join(folder, "coverage.md"), page);
console.log("Every item has a place.");
