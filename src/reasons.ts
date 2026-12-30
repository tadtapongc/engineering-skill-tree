const files = import.meta.glob<string>("../docs/reasons/*.txt", { query: "?raw", import: "default", eager: true });

/** Plain-English reason for each direct prerequisite in docs/reasons, in the same order as `node.needs`. */
const reasons = new Map<string, string[]>();
for (const text of Object.values(files)) {
  for (const line of text.trim().split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    reasons.set(
      line.slice(0, colon).trim(),
      line.slice(colon + 1).split("|").map((part) => {
        const clean = part.trim().replace(/\s*~$/, "");
        return clean && !/[.!?]$/.test(clean) ? `${clean}.` : clean;
      }),
    );
  }
}

export const reasonsOf = (id: string) => reasons.get(id) ?? [];
