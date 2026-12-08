---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

Scope: the whole portal app (login, dashboard, materials, suppliers, supplier detail, tasks, members). Mode: Operate.
Audience: Korean agency (desktop + phone at factories) reports; Chinese buyer (mostly phone) reads and instructs.
Constraints: system fonts only, no CDN, bilingual ko/zh-CN, agency-only contacts and costs.

## Direction contract

THESIS: A sourcing record where commitment is visible as ink. The category default is a grey card dashboard where every state is a coloured pill; this portal refuses that. Only a confirmed step leaves a mark: a vermilion seal.

OWN-WORLD: Paper ground (#FBFAF7), carbon ink text and an ink-black side rail, hairline warm rules (#E7E3DA), quiet grey meta. One vermilion (#B8322A) used as seal ink: a circle for sample received, a square 封样 seal for a passed sample, a double square for contract. Urgent priority is vermilion text, never a seal shape. Tabular numerals. No cards-in-cards, no pills.

STORY: The buyer opens the dashboard and sees, per material, how far suppliers have moved and which samples are sealed; then reads the ranked open questions and leaves an instruction. The agency updates a supplier's stage and the change is logged.

FIRST VIEWPORT: Desktop: 220px ink rail (brand, five destinations, language switch). Main: title, a line of five plain KPI numbers, then two columns: left the material × stage table with seals at confirmed stages; right the sealed-sample panel; below, priority tasks. Phone: top bar with brand and language, bottom tab bar, same order stacked.

FORM: Seal & sealed sample (도장·封样), position 1 on my ordered list, picked over the roll. seed:8019489d7418ae81

SIGNATURE: escalating seals at confirmed stages, in the pipeline table, the stage track on supplier detail, and the sealed-sample panel.
