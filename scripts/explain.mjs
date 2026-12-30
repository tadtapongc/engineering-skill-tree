/**
 * Writes EXPLANATION.md from the app's data and the reasons in docs/reasons (npm run explain).
 * Each line there is "topic id: reason | reason", in the same order as the topic's `needs`.
 * A reason ending in ~ is listed as a weak link. The script stops when a link has no reason.
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
const { nodes, MAJORS, topics, specializations, requiredFor } = await import("../src/data/index.ts");
const { sourcesOf } = await import("../src/data/sources.ts");
const L = JSON.parse(readFileSync(root + "/src/data/layout.json", "utf8"));
const why = new Map(readdirSync(root + "/docs/reasons").flatMap((file) => readFileSync(root + "/docs/reasons/" + file, "utf8").trim().split(/\r?\n/)).map((l) => { const i = l.indexOf(":"); return [l.slice(0, i), l.slice(i + 1).split("|").map((x) => x.trim())]; }));
const ring = (id) => Math.round((Math.hypot(...L[id]) - 135) / 116) + 1;
const area = Object.fromEntries(MAJORS.map((m) => [m.id, m.name])); const name = (id) => nodes.get(id).name;
for (const id of why.keys()) if (!topics.has(id)) throw new Error("unknown " + id);
let links = 0, moved = 0; const weak = [], body = [];
const toward = (id) => { let a = Math.atan2(L[id][1], L[id][0]) + Math.PI / 2; const s = 2 * Math.PI / 7; return MAJORS[((Math.round(a / s) % 7) + 7) % 7].name; };
for (const [region, title] of [["foundation", "Shared foundation"], ...MAJORS.map((m) => [m.id, m.name])]) {
  body.push(`\n## ${title}\n`);
  const list = [...nodes.values()].filter((n) => n.region === region).sort((a, b) => ring(a.id) - ring(b.id));
  for (const n of list) {
    const r = ring(n.id), first = region === "foundation" ? 1 : 4;
    const last = [...n.needs].sort((a, b) => ring(b) - ring(a))[0]; const after = last ? ring(last) + 1 : 1; const min = Math.max(first, after);
    let place = !last ? "Starting point, needs nothing first." : after >= first ? `Must be outside ${name(last)} (ring ${ring(last)}).` : `Ring 4 is the first ring for major topics.`;
    if (r > min) { moved++; place += ` Ring ${min} was allowed; the layout moved it out to make room or shorten links.`; }
    if (region === "foundation" && r > 3) place += ` Shared topic, drawn on the ${toward(n.id)} side.`;
    body.push(`**${n.name}**${n.core ? " (core)" : ""}, ring ${r}. ${place}`);
    const reasons = why.get(n.id) ?? []; if (reasons.length !== n.needs.length) throw new Error(`${n.id}: ${reasons.length} reasons for ${n.needs.length} links`);
    n.needs.forEach((need, i) => { links++; const w = reasons[i].endsWith("~"); const text = reasons[i].replace(/\s*~$/, ""); if (w) weak.push(`- **${name(need)} → ${n.name}:** ${text}.`); body.push(`- After **${name(need)}**: ${text}.${w ? " *(weak link)*" : ""}`); });
    body.push("");
  }
}
const P = JSON.parse(readFileSync(root + "/src/data/specialization-layout.json", "utf8"));
const nm = (id) => topics.get(id).name, row = (id) => P[id][1] / 150 + 1; let links2 = 0;
for (const major of MAJORS) {
  const own = specializations.filter((s) => s.major === major.id); if (!own.length) continue;
  body.push(`\n## ${major.name} specializations\n\nEach one is a small tree outside the ${major.name} area. Its topics come from the sources named in each popup. Row 1 is nearest to the main tree. *Italic* marks a topic in the main tree. A name in brackets is the other specialization that a topic comes from.\n\nA topic with no link inside its small tree can be on any row, so its row has no meaning.\n`);
for (const s of own) {
  body.push(`\n### ${s.name}\n`);
  for (const n of [...s.topics].sort((a, b) => row(a.id) - row(b.id))) {
    const inner = n.needs.filter((id) => topics.get(id).specialization === n.specialization).sort((a, b) => row(b) - row(a)), r = row(n.id);
    const place = inner.length ? `Must be outside ${nm(inner[0])} (row ${row(inner[0])}).` : `${!n.needs.length ? "Starting point, needs nothing first." : n.needs.some((id) => P[id]) ? "It needs nothing else in this small tree." : "It needs only the main tree."}${n.unlocks.some((id) => topics.get(id).specialization === n.specialization) ? " It must come before the topics that build on it." : ""}`;
    body.push(`**${n.name}**, row ${r}. ${place} Source: ${s.url ? `${n.items.length > 1 ? "items" : "item"} ${n.items.join(", ")}` : sourcesOf(n.id).map(({ text }) => text).join("; ")}.`);
    const reasons = why.get(n.id) ?? []; if (reasons.length !== n.needs.length) throw new Error(`${n.id}: ${reasons.length} reasons for ${n.needs.length} links`);
    n.needs.forEach((need, i) => { links2++; const w = reasons[i].endsWith("~"), text = reasons[i].replace(/\s*~$/, ""), other = topics.get(need).specialization, label = !other ? `***${nm(need)}***` : other === n.specialization ? `**${nm(need)}**` : `**${nm(need)}** (${other.name})`; if (w) weak.push(`- **${nm(need)} → ${n.name}** (${s.name}): ${text}.`); body.push(`- After ${label}: ${text}.${w ? " *(weak link)*" : ""}`); });
    body.push("");
  }
  const lit = new Set(s.topics.flatMap((t) => [...requiredFor(t.id)])), rest = s.alsoOnExam.filter((id) => !lit.has(id));
  if (s.url) body.push(`**Also on this exam, but covered elsewhere:** ${rest.map((id) => nodes.has(id) ? `*${nm(id)}*` : `${nm(id)} (${topics.get(id).specialization.name})`).join("; ")}.\n`);
}
}
const head = `# Why each topic is where it is

This covers all ${topics.size} topics and all ${links + links2} links: ${nodes.size} topics and ${links} links in the main tree, and ${topics.size - nodes.size} topics and ${links2} links in the specializations.

## How to read a position

This is about the main tree. The specializations are explained in their own section at the end.

- **Direction** shows the major. Each major has its own wedge, and majors that share many topics are neighbors.
- **Distance from the center (the ring)** shows learning order. A topic is always on a ring outside everything it needs. Ring 1 is the innermost and ring ${Math.max(...[...nodes.keys()].map(ring))} the outermost.
- **The exact spot has no meaning.** A program chose it to shorten links and keep names apart. Two topics being close together does not mean they are related; only a line does.
- **An outer ring does not mean harder.** ${moved} topics sit further out than they had to, to make room or shorten links.
- **Gray topics** are shared by several majors. They start in the center, but later ones reach into the wedges.

## How to read a link

"After X" means learn X first. Links show only the direct step. If A leads to B and B leads to C, there is no separate line from A to C.

The links and reasons are AI-assisted judgment from a blind multi-model rebuild, not copied from the exam lists, which do not give a learning order.

## Weakest links

Check these first. They are the ones easiest to argue against:

${weak.join("\n")}
`;
writeFileSync(root + "/EXPLANATION.md", head + body.join("\n") + "\n"); console.log({ topics: topics.size, links, links2, moved, weak: weak.length, maxRing: Math.max(...[...nodes.keys()].map(ring)) });
