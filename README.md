# Engineering Skill Tree

An interactive map of **999 engineering topics** across **7 majors** and **25 specializations**, arranged from the center outward in learning order.

**Live site:** https://engineering-skill-tree.vercel.app

![Engineering Skill Tree preview](public/preview.png)

## What is inside

- **253 main-tree topics** (shared foundation + Software, Electrical & Computer, Mechanical, Civil, Environmental, Chemical, and Industrial Engineering)
- **746 specialization topics** across **25 specializations** (12 from official NCEES PE exam specifications; 13 non-exam areas grounded in at least two independent textbooks, courses, or standards per topic)
- **1,903 direct prerequisites** with plain-English reasons (*Learn first*), plus **1,055 optional helpful links** (*Helpful background*)
- **9,396 "What to learn" items** citing real sections across **253 published sources**, and **3,124 self-check goals**
- **Local-first progress tracking** with JSON export/import and cross-tab sync, plus shareable topic URLs (`#heattransfer`)

## How it was built

1. **Sources first:** Main-tree topics come from ABET, NCEES FE exam specifications, and SWEBOK. Specializations use NCEES PE exam specifications where available, or at least two independent publishers per topic where no license exam exists.
2. **Study notes & goals:** Every topic has short plain-English study notes (≤ 25 words per sentence) and observable self-check skills.
3. **Blind link rebuild & audit:** All prerequisite and helpful links were rebuilt from scratch using only each topic's study items and goals, drafted independently by two AI models, and audited across 54 batches plus a cross-field pass using planted mistakes.
4. **Structural checks:** Automated tests enforce acyclic, transitively reduced links, complete source citations, reason coverage, non-overlapping outward layout, and browser interaction checks.

Read [docs/RULES.md](docs/RULES.md) for the project rules and [EXPLANATION.md](EXPLANATION.md) for every link's reason and known weak spots.

> **Note:** The learning order, prerequisite reasons, and self-check skills are AI-assisted and unofficial—exam lists specify *what* is tested, not the exact order to learn it. Spotted a wrong or missing link? [Open an issue](https://github.com/tadtapongc/engineering-skill-tree/issues) or send a PR.

## Local development

```bash
npm install
npm run dev
```

### Checks and scripts

- `npm test` — run unit and structural data tests
- `npm run build` — type-check (`tsc --noEmit`) and build `dist/`
- `npm run test:browser` — run headless Chrome/Edge UI checks
- `npm run explain` — regenerate `EXPLANATION.md` from `src/data/` and `docs/reasons/`
- `npm run layout` / `npm run layout:specializations` — recompute map coordinates after editing topics or links

## License

[MIT](LICENSE)
