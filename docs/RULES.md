# Engineering Skill Tree Rules

This is the single source of truth for content, links, progress, and layout rules. Automated checks in `test/` enforce the structural rules.

## 1. Topics and sources
- **No fixed count** of topics, "What to learn" items, or "You know it when you can" skills. Size follows what the subject needs.
- **Every topic is grounded in published sources:** an official exam list (FE, PE, SWEBOK, ABET), or at least **two independent publishers** (textbooks, university courses, or standards; two courses from one university count as one publisher).
- **Every "What to learn" item cites a real section** in `src/data/sources.ts` that actually explains the term.
- **Unique IDs and names** across the entire tree (main tree and all specializations).

## 2. Connections: `needs` vs. `helpful`
- **Hard prerequisites (`needs`):** Drawn on the map. `A -> B` means a student genuinely needs `A` before learning `B`.
  - **No cycles** (`A -> ... -> A` is forbidden).
  - **Direct steps only (transitive reduction):** if `A -> B` and `B -> C`, omit `A -> C`.
  - **No duplicate links.**
  - **Map order:** main-tree topics depend only on main-tree topics. Specialization topics may depend on main-tree topics and on topics in **any** specialization, and a true starting point may have no `needs`.
  - **Every `need` link has a plain-English reason** in `docs/reasons/` explaining what `B` uses from `A`.
- **Helpful background (`src/data/helpful.ts`):** Soft, non-transitive links shown in the topic popup under *"Helpful background"*.
  - Not drawn on the SVG map and never block "Ready to learn" or pull upstream chains into a topic's learning path.
  - May cross specialization boundaries.
  - Must point to a real topic not already in `requiredFor(id)`, with a short reason (≤ 25 words).

## 3. Study notes and self-check skills
- **Plain English for everyone:** every sentence in `what`, every item meaning, every skill in `goals`, and every `helpful` reason is **25 words or fewer**.
- **Spiral revisiting allowed:** a topic may not repeat a term inside itself or from a **direct** prerequisite (except the pairs listed in `test/study.test.ts`, which teach it again with their own meaning), and may not copy an identical `(term, meaning)` pair from any upstream prerequisite—but a later topic may revisit a foundational concept at deeper domain rigor with its own meaning.
- **Observable skills ("You know it when you can"):** each goal finishes *"You know it when you can ..."* with an observable action verb (never `understand`, `know`, `learn`, `be familiar`, `appreciate`), tests a distinct whole task, and is clearly labeled in the UI as an unofficial self-check example.

## 4. Progress tracking (flexible)
- **Single-topic marking and unmarking:** clicking **Mark as learned** or **Unmark** changes only that topic—unmarking a foundation topic never wipes out learned topics above it.
- **Optional path shortcut:** when prerequisites below a topic are unmarked, the popup also offers **Mark with its path** (or **Also mark N below**) for fast bulk progress.
- **Ready to learn:** a topic is ready when it is not learned yet and all of its direct `needs` are learned.
- **Local-first storage:** progress stays in `localStorage` with JSON export/import and cross-tab sync.

## 5. Layout and interaction
- **Center to outside = learning order, not difficulty:** every topic sits further from the center than all of its `needs` (main tree: `radius(need) < radius(node) - 50`; specializations: `y(need) < y(node)` inside the same specialization), with no overlapping dots.
- **No surprise camera movement:** clicking topics, majors, or links never pans or zooms the view—only explicit buttons (`Show on the tree`, `Go to`, `Fit`, `+`/`-`) or dragging/scrolling move it.
