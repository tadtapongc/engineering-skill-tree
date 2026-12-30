# How to add specializations to a major

Civil was the first major with specializations. This guide repeats what worked there, with Civil as the example. Nothing enters the app until step 6, and two steps need the owner's approval.

> **Note:** The `worksheet.txt` and `<specialization>.txt` files in this folder are historical authoring drafts from when each specialization was first added. Current prerequisite links live in `src/data/`, `docs/reasons/`, and `EXPLANATION.md`.

| Step | Result | Civil example |
|---|---|---|
| 1. Find the source | A published list for each specialization | Five NCEES PE Civil exams |
| 2. Sort every item | [worksheet.txt](civil/worksheet.txt) | 232 items, 86 new topics |
| 3. Check the coverage | [coverage.md](civil/coverage.md) | Every item has a place |
| 4. Explain and approve | A draft the owner has read | Each topic and link explained |
| 5. Audit | Findings, each accepted or rejected | 21 findings, most accepted |
| 6. Build | Small trees in the app | `src/data/civilSpecializations.ts` |
| 7. Test | All checks pass | Data, layout and browser |
| 8. Explain in writing | `EXPLANATION.md` | 145 links with a reason |

## 1. Find the source

A specialization must be named on a published list, and that list must break it into detailed topics. Do not pick specializations by judgment: the first idea for this app was three made-up ones, and they were dropped.

- Prefer official exam lists, then lists from professional societies.
- Use the newest version, and compare it with the one before. For Civil, the 2024 and 2027 lists had the same topics; only the design standards differed.
- Read the full list, not a summary of it. For a PDF, save it and run `pdftotext -layout`.
- Keep the PDF and its text outside the project. They belong to their publisher, so the project stores only links and item numbers.
- If no good list exists, tell the owner instead of filling the gap. With the owner's approval, use textbooks and university courses instead: a topic goes in only if at least two independent sources name it. Two courses of one university count as one source.

| Civil specialization | Source |
|---|---|
| Structural | [NCEES PE Civil: Structural](https://ncees.org/wp-content/uploads/2026/10/PE-Civil-STR-2027-Specs47.pdf) |
| Geotechnical | [NCEES PE Civil: Geotechnical](https://ncees.org/wp-content/uploads/2026/04/PE-Civil-GEO-2027-Specs.pdf) |
| Transportation | [NCEES PE Civil: Transportation](https://ncees.org/wp-content/uploads/2026/04/PE-Civil-TRN-2027-Specs63.pdf) |
| Water Resources and Environmental | [NCEES PE Civil: Water Resources and Environmental](https://ncees.org/wp-content/uploads/2026/09/PE-Civil-WRE-2027-Specs-2.pdf) |
| Construction | [NCEES PE Civil: Construction](https://ncees.org/wp-content/uploads/2026/10/PE-Civil-CON-2027-Specs40.pdf) |

Mechanical was the second major. Its lists are shorter (72 items) but name many examples, so every example was sorted too.

| Mechanical specialization | Source |
|---|---|
| HVAC and Refrigeration | [NCEES PE Mechanical: HVAC and Refrigeration](https://ncees.org/wp-content/uploads/2025/10/HVAC_Oct-2025_CBT11.pdf) |
| Machine Design and Materials | [NCEES PE Mechanical: Machine Design and Materials](https://ncees.org/wp-content/uploads/2025/10/MDM_Oct-2025_CBT32.pdf) |
| Thermal and Fluid Systems | [NCEES PE Mechanical: Thermal and Fluid Systems](https://ncees.org/wp-content/uploads/2025/10/TF_Oct-2025_CBT83.pdf) |

Electrical and Computer was the third major, with 127 items on three lists.

| Electrical and Computer specialization | Source |
|---|---|
| Power | [NCEES PE Electrical and Computer: Power](https://ncees.org/wp-content/uploads/2025/04/PE-Electrical_Power_Oct_2025.pdf) |
| Electronics, Controls, and Communications | [NCEES PE Electrical and Computer: Electronics, Controls, and Communications](https://ncees.org/wp-content/uploads/2025/10/PE-Electrical_ECC_April_2026.pdf) |
| Computer Engineering | [NCEES PE Electrical and Computer: Computer Engineering](https://ncees.org/wp-content/uploads/2025/01/FINAL_PE-Electrical_Computer_Oct_2025.pdf) |

Chemical is the fourth major. NCEES has one Chemical exam with no parts, so it gives no specializations; its 41 items were compared with the main tree instead ([pe-chemical.md](chemical/pe-chemical.md)). The Control Systems exam (47 items) is shared by several majors. It was placed under Chemical because most of its topics are about process plants, and the app says so.

| Chemical specialization | Source |
|---|---|
| Control Systems | [NCEES PE Control Systems](https://ncees.org/wp-content/uploads/2026/09/PE-Control-Systems-2027-Specs_.pdf) |
| Bioprocess Engineering | No exam. Three textbooks, five universities and two ICH guidelines, listed for each topic in [bioprocess.txt](chemical/bioprocess.txt) |

Environmental was the fifth major. NCEES has one Environmental exam with no parts, so its 15 items were compared with the main tree ([pe-environmental.md](environmental/pe-environmental.md)). Two of its areas, air and site remediation, are taught as fields of their own in textbooks, courses and one professional certificate. Water topics are already under Civil.

| Environmental specialization | Source |
|---|---|
| Air Quality | No exam. Sources for each topic are in [air-quality.txt](environmental/air-quality.txt) |
| Site Assessment and Remediation | No exam. Sources for each topic are in [site-remediation.txt](environmental/site-remediation.txt) |

Industrial and Systems is the sixth major. NCEES has one Industrial and Systems exam with no parts. The specializations follow areas of the [IISE Body of Knowledge](https://iise.org/uploadedFiles/IIE/Technical_Resources/Publications/ISE-BoK-Full-v1.pdf), checked against textbooks and courses.

| Industrial and Systems specialization | Source |
|---|---|
| Operations Research | No exam. Sources for each topic are in [operations-research.txt](industrial/operations-research.txt) |
| Quality and Reliability | No exam. Sources for each topic are in [quality-reliability.txt](industrial/quality-reliability.txt) |
| Supply Chain | No exam. Sources for each topic are in [supply-chain.txt](industrial/supply-chain.txt) |
| Human Factors and Ergonomics | No exam. Sources for each topic are in [human-factors.txt](industrial/human-factors.txt) |

Software is the seventh major. NCEES has no software exam. The specializations follow areas of the [Computer Science Curricula 2023](https://csed.acm.org/wp-content/uploads/2025/11/CS2023-Report.htm), checked against textbooks, courses and professional lists.

| Software specialization | Source |
|---|---|
| AI and Machine Learning | No exam. Sources for each topic are in [ai-ml.txt](software/ai-ml.txt) |
| Cybersecurity | No exam. Sources for each topic are in [cybersecurity.txt](software/cybersecurity.txt) |
| Data Engineering | No exam. Sources for each topic are in [data-engineering.txt](software/data-engineering.txt) |
| Games and Computer Graphics | No exam. Sources for each topic are in [games-graphics.txt](software/games-graphics.txt) |
| Cloud and Distributed Systems | No exam. Sources for each topic are in [cloud-distributed.txt](software/cloud-distributed.txt) |
| Web and Mobile Development | No exam. Sources for each topic are in [web-mobile.txt](software/web-mobile.txt) |

Without an exam, the coverage script cannot be used. Instead, leave out `url` and `alsoOnExam`'s topics in the data, and give each topic its sources. The app then shows "About the sources" in place of "Extra topics for the PE exam", and a test checks that two publishers name each topic.

## 2. Sort every item

Go through the list item by item:

1. **Already in the main tree?** Point to that topic. Judge by its description, not only its name.
2. **Already in another specialization?** Point to that one.
3. **New?** Add a topic.
4. **Combine items** only when they are normally learned together, such as scaffolding and shoring.

Do not aim for a number of topics. The first Civil draft had 10 in each, with no reason for that number, and it left out real topics. With this rule the sizes came out between 11 and 22.

Then link each new topic to what must be learned first:

- A link means "learn this first", not "this is related".
- Link to the main tree or to any specialization. A main-tree topic links only to the main tree.
- Leave out a link that another link already implies.

Write the result in `worksheet.txt`:

```
# structural.txt Structural
combos|Load Combinations|windseis|1K
= 1A loads;4F mattest
```

- A new id and name must not be used by any topic already in the app, also not in another specialization. The coverage script checks names against all topics already in the app.
- `#` starts a specialization: the text file of its list, then its name.
- A topic line is `id|name|learn first|items`.
- `=` lists items covered elsewhere, each with the topics that cover it.

## 3. Check the coverage

```
node scripts/check-coverage.ts docs/specializations/civil <folder with the list texts>
```

It fails when an item has no place, or when a link is wrong, repeated or loops. It reads lists numbered `1.` and `A.`; a list in another style needs a change to `itemsOf`. It cannot judge whether the learning order makes sense.

## 4. Explain and approve

Show the owner, in plain language:

- the source and how many items it has
- every new topic, what it is, and why it comes after the topics it links to
- what is weakly covered or left out

**Stop here until the owner approves.**

## 5. Audit

Ask a different model to review the draft. Give it the worksheet, the coverage page and the list texts, and this brief:

> Read-only audit. Do not change any file. Rules: every item has a place; an item the main tree already covers gets no new topic; items are combined only when normally learned together; a link means "learn this first"; links already implied are left out on purpose.
>
> Check: (A) links that are wrong, reversed, unnecessary or missing; (B) items marked as covered by a topic that does not really cover them, judged by its description; (C) items wrongly combined, split or placed; (D) references to other specializations that do not fit; (E) unclear or non-standard names; (F) your own count of the items.
>
> For each finding give the evidence, the exact change and your confidence. Do not pad the list. Say which checks you finished.

Check every finding against the list before using it. An auditor can be wrong too. Then run step 3 again.

| Civil findings | Example |
|---|---|
| Accepted | Progressive Collapse does not need Shear Walls first; it applies to every structure |
| Accepted, with a different fix | Asphalt compaction: the Compaction topic was widened instead of adding a new one |
| Rejected | A separate Retaining Wall Design topic: the main tree has one, so its description was improved |

Show the owner what was accepted, rejected and why. **Stop here until the owner approves.**

## 6. Build

1. Copy `src/data/civilSpecializations.ts` for the new major. Add a one-line description and a real-world use to each topic, and fill `alsoOnExam` from the `=` lines.
2. Add the new file **at the end** of the list in `src/data/specializations.ts`, so the small trees that exist already stay where they are. Then update:
   - `src/data/study/`: one file of "What to learn" for each specialization, added in `src/data/study.ts`
   - `src/data/sources.ts`: new books, and `examOf` if the list is not an NCEES PE exam
   - `test/specializations.test.ts`: the number of specializations and the source format
   - `index.html`: the sources in the footer
3. Run `npm run layout:specializations`. Do not run `npm run layout`; the main tree must stay where it is.

## 7. Test

- `npm test`, `npm run build` and `npm run test:browser`
- In a browser, at desktop and phone size: each badge opens and closes, no names overlap, a topic lights its path in both trees, search finds the new topics, "Extra topics for the PE exam" and the learning path open, and marking a topic works (with an optional shortcut to mark its path).
- Look at screenshots as well. For Civil, badges that touched each other and unreadably small text were found this way.

## 8. Explain in writing

Add `docs/reasons/<major>.txt` with one reason for each link, in the order of the topic's `needs`:

```
timber: you need the force in each member | wood columns can buckle
```

End a reason with `~` if the link is easy to argue against. Then run `npm run explain`. It stops if any link has no reason.

## What this does not prove

The topics come from published lists, but the learning order does not. For Civil it was checked by Claude and by one other AI model, not by an engineer. A student or teacher of the major should review it, starting with the weak links in `EXPLANATION.md`.
