---
name: SUPPLY'D Sourcing Portal
description: A bilingual (ko / zh-CN) sourcing record where a confirmed step leaves a vermilion seal on paper.
colors:
  seal: "#B8322A"
  seal-wash: "#F6E3E0"
  ok: "#1F6B45"
  paper: "#FBFAF7"
  paper-2: "#F4F1EA"
  sheet: "#FFFFFF"
  ink: "#1A1A1A"
  ink-hover: "#333230"
  ink-2: "#3A3936"
  meta: "#66645E"
  rule: "#E4DFD4"
  rule-strong: "#CFC8BA"
  rail: "#1A1A1A"
  rail-hover: "#262624"
  rail-active: "#2A2927"
  rail-rule: "#2E2D2A"
  rail-text: "#F4F1EA"
  rail-dim: "#B9B4A8"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif"
    fontSize: "34px"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif"
    fontSize: "26px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  headline-sm:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif"
    fontSize: "22px"
    fontWeight: 700
    lineHeight: 1.25
  title-lg:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif"
    fontSize: "18px"
    fontWeight: 700
    lineHeight: 1.4
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  body-sm:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif"
    fontSize: "13px"
    fontWeight: 600
    lineHeight: 1.3
  caption:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, Noto Sans KR, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans SC, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    lineHeight: 1.25
  seal:
    fontFamily: "KaiTi, STKaiti, Kaiti SC, Batang, 바탕, AppleMyungjo, SimSun, Songti SC, serif"
    fontSize: "13px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.04em"
  seal-big:
    fontFamily: "KaiTi, STKaiti, Kaiti SC, Batang, 바탕, AppleMyungjo, SimSun, Songti SC, serif"
    fontSize: "16px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.04em"
rounded:
  tag: "2px"
  seal-square: "3px"
  r: "4px"
  seal-round: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "28px"
  xxl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.r}"
    padding: "0 18px"
    height: "44px"
  button-primary-hover:
    backgroundColor: "{colors.ink-hover}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.r}"
    padding: "0 18px"
    height: "44px"
  button-ghost-hover:
    backgroundColor: "{colors.paper-2}"
  button-small:
    typography: "{typography.body-sm}"
    rounded: "{rounded.r}"
    padding: "0 12px"
    height: "44px"
  button-danger:
    backgroundColor: "transparent"
    textColor: "{colors.seal}"
    rounded: "{rounded.r}"
    padding: "0 18px"
    height: "44px"
  input:
    backgroundColor: "{colors.sheet}"
    textColor: "{colors.ink}"
    rounded: "{rounded.r}"
    padding: "9px 12px"
    height: "44px"
  seal-round:
    textColor: "{colors.seal}"
    typography: "{typography.seal}"
    rounded: "{rounded.seal-round}"
    height: "30px"
  seal-square:
    textColor: "{colors.seal}"
    typography: "{typography.seal}"
    rounded: "{rounded.seal-square}"
    height: "30px"
  seal-double:
    backgroundColor: "{colors.seal}"
    textColor: "{colors.paper}"
    typography: "{typography.seal}"
    rounded: "{rounded.seal-square}"
    height: "30px"
  seal-big:
    textColor: "{colors.seal}"
    typography: "{typography.seal-big}"
    height: "52px"
  tag:
    textColor: "{colors.ink}"
    typography: "{typography.caption}"
    rounded: "{rounded.tag}"
    padding: "1px 6px"
  tag-buyer:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.caption}"
    rounded: "{rounded.tag}"
    padding: "1px 6px"
  inline-form:
    backgroundColor: "{colors.sheet}"
    rounded: "{rounded.r}"
    padding: "20px"
  rail-nav-item:
    backgroundColor: "{colors.rail}"
    textColor: "{colors.rail-dim}"
    padding: "0 22px"
    height: "48px"
  rail-nav-item-hover:
    backgroundColor: "{colors.rail-hover}"
    textColor: "{colors.rail-text}"
  rail-nav-item-active:
    backgroundColor: "{colors.rail-active}"
    textColor: "{colors.rail-text}"
---

# Design System: SUPPLY'D Sourcing Portal

## Overview

**Creative North Star: "Seal & Sealed Sample (도장·封样)"**

A sourcing record kept on paper. The ground is warm paper, the text is carbon ink, the navigation is an ink-black rail, and the only strong colour is vermilion seal ink. Progress is not shown as a row of coloured pills; a stage is either plain text or, once confirmed, a stamped seal lettered in a brush/serif face. Three seals escalate with commitment: a round outline when a sample is received, a square outline (봉인 / 封样) when the sample passes, and a filled 白文 double square, vermilion with paper-coloured characters, when a contract is signed. The heaviest commitment carries the most ink.

The mode is Operate: dense, legible, table-first. Hairline warm rules separate rows instead of boxes and cards; a 1.5px ink line marks the few things that are genuinely containers (inline edit forms, the agency-only contact block, the login sheet, tabs, segmented controls). The page is flat and light only; there is no dark theme because the world is paper. The one authored motion is the stamp itself: when a supplier reaches a seal stage, the new seal presses onto the page once.

Interface text renders in the operating system's own CJK-capable sans stack and seal lettering in an installed KaiTi / Batang / serif face, so the portal loads inside mainland China with no font or CDN requests. Korean and Simplified Chinese share every screen; Korean wraps between words (keep-all), and layouts tolerate either language's length.

**Key Characteristics:**
- Paper ground, carbon ink, ink-black side rail (bottom tab bar on phones).
- One vermilion, reserved for seal shapes and warning text; never a fill for status chips, never a focus ring or nav highlight.
- Seals are tilted (-6deg) stamps in a brush/serif face: round outline, square outline, filled double square.
- Rows divided by 1px warm hairlines; 1.5px ink borders only for real containers.
- Tabular numerals in every table and KPI; drawn SVG icons, never text glyphs.
- System font stacks only; light colour scheme only.

## Colors

Warm paper neutrals and carbon ink carry the page; a single vermilion is the ink of commitment and of warning.

### Primary
- **Seal Vermilion** (seal): the stamp ink. Outlines and lettering of round and square seals, the fill of the contract seal; and warning text only: urgent (P1) priority, overdue dates, destructive and delete actions, form error messages, the error toast. Also the text caret and the link underline on hover.
- **Seal Wash** (seal-wash): text-selection highlight only.

### Secondary
- **Ledger Green** (ok): passing test values in the sample test table, beside a drawn check icon. Text only; never a fill, never a seal.

### Neutral
- **Paper** (paper): page ground, the sticky first column of the pipeline table, and the lettering of the filled contract seal.
- **Paper Shade** (paper-2): hover row background, ghost-button and icon-button hover, and the agency-only ("private") field groups.
- **Clean Sheet** (sheet): inputs, inline forms, the contact block and the login card; the one surface lighter than paper, so a form reads as a sheet laid on the record.
- **Carbon Ink** (ink): body text, primary buttons, container borders, active tab, done/now stage-track dots, the focus ring, and failing test values (800 weight, 2px underline, drawn cross icon).
- **Ink Hover** (ink-hover): primary-button hover.
- **Soft Ink** (ink-2): field labels, spec-table headers, summary text, logged stage changes in the timeline.
- **Pencil Grey** (meta): timestamps, column heads, counts, hints, inactive tabs, low-priority labels, the resting delete icon.
- **Hairline** (rule): row dividers, empty-state top rule, fieldset outline, upcoming stage-track line.
- **Strong Hairline** (rule-strong): input borders, link underline at rest, upcoming stage-track dots.
- **Rail Ink / Rail Hover / Rail Active / Rail Rule** (rail, rail-hover, rail-active, rail-rule): the side rail and mobile top bar, its hover row, its current row, and the divider above the user block.
- **Rail Paper / Rail Dim** (rail-text, rail-dim): rail text when active or hovered (also the 2px active underline and the focus ring on the rail) and at rest.

### Named Rules
**The Seal Ink Rule.** Vermilion as a shape (round, square or filled double) means exactly one thing: a confirmed stage. Urgency, lateness, deletion and errors are vermilion text, never a seal shape and never a filled pill. Nothing else (focus, active navigation, selection state) is vermilion.

**The No Pill Rule.** Status is plain text weight and colour (stage names in 600 ink, dropped/held/new in 400 grey); the only bordered marks are seals, the fit-grade square, and the small role tag.

## Typography

**Display Font:** system sans stack (-apple-system, Segoe UI, Apple SD Gothic Neo, Malgun Gothic, PingFang SC, Microsoft YaHei, Noto Sans KR/SC, sans-serif)
**Body Font:** the same stack
**Seal Font:** installed brush/serif stack (KaiTi, STKaiti, Kaiti SC, Batang, AppleMyungjo, SimSun, Songti SC, serif), used only inside seals.

**Character:** Plain system sans with hierarchy carried by weight (400 / 600 / 700 / 800) more than size; the seal alone switches to a carved, brush-like face so it reads as a stamp rather than a label.

### Hierarchy
The ramp has exactly eight steps: 12 / 13 / 14 / 16 / 18 / 22 / 26 / 34px. Do not introduce sizes between them.
- **Display** (800, 34px, 1.1): dashboard KPI numbers (26px on phones).
- **Headline** (700, 26px, 1.25): one page title per screen.
- **Headline Small** (700-800, 22px, 1.25): page title on phones, login-card title and wordmark.
- **Title Large** (700, 18px, 1.4): task titles (capped at 70ch), the rail wordmark (800), pipeline-table counts (tabular).
- **Title** (700, 16px, 1.3): section headings, with an inline icon and a 13px grey sub-count.
- **Body** (400, 16px, 1.55): base size for Korean and Chinese; summaries cap at 72ch.
- **Body Small** (14px): field labels and hints, small buttons, language switch, KPI captions, timeline entries, spec and test tables, supplier-row materials and status.
- **Label** (600, 13px): table column heads, timestamps, meta lines, stage-track labels.
- **Caption** (700, 12px): role tags, the rail subtitle, permission-column notes, phone tab labels and phone table heads, responsive data-label captions.
- **Seal** (700, 13px, letter-spacing .04em, seal font; 16px on the large seal): the characters inside a stamp (수령 / 收样, 봉인 / 封样, 계약 / 签约).

### Named Rules
**The Eight Steps Rule.** Every font size in the stylesheet is one of 12, 13, 14, 16, 18, 22, 26, 34px.

**The Tabular Figures Rule.** Every table and KPI uses tabular numerals so prices, counts and dates align in columns.

**The Installed Face Rule.** No web fonts. Interface text resolves to a native Korean or Chinese sans and seal lettering to an installed Kai/Batang/serif face on every OS, because the portal must load in mainland China.

**The Keep-All Rule.** Korean text uses `word-break: keep-all` with `overflow-wrap: anywhere`, so lines break between words, not syllables.

## Layout

App shell: a fixed 228px ink rail on the left (brand, five destinations, user/language/logout at the foot) and a fluid main column padded `32px clamp(20px, 3vw, 44px) 64px`. Pages are a single grid capped at 1280px (supplier detail 1000px) with 28px vertical gaps.

The dashboard is two columns (1.35fr / 1fr, 32px x 40px gap) placed on explicit rows: the KPI line spans both columns as five bare numbers over a hairline; then the material x stage table beside the sealed-sample list; then priority tasks beside activity. Materials uses a 1.6fr / minmax(280px, 1fr) two-column layout under tabs.

Rows, not cards: lists are vertical stacks of rows with a 1px hairline on top and 11-16px vertical padding. Supplier rows are a five-column grid (fit grade, name, region, materials, stage).

Responsive: at 1100px both two-column layouts stack. At 899px the rail becomes a sticky ink top bar (brand, language, logout) plus a fixed bottom tab bar of five 60px icon-over-label tabs; main padding becomes 20px 16px with room for the tab bar and safe area. Wide tables scroll horizontally inside their section; the pipeline table switches to short column labels; the result table re-flows into two-column label/value cards with `data-label` captions.

Touch targets are 44px: buttons, inputs, checkbox rows, the language switch, text buttons, segmented-control buttons, the back link and the timeline delete icon. Rail items are 48px (60px bottom tabs); small buttons and disclosure summaries are 44px too, so nothing interactive sits below 44px.

## Elevation & Depth

Flat. Depth is conveyed by tone and line, not shadow: paper ground, a whiter sheet for forms and protected blocks, and 1.5px ink borders around real containers. The single cast shadow belongs to the transient toast, which floats over the page; the rail's active underline is drawn with an inset line, not elevation.

### Shadow Vocabulary
- **Toast float** (`box-shadow: 0 6px 20px rgba(26, 26, 26, .18)`): the bottom-centre status toast only.
- **Rail active underline** (`box-shadow: inset 0 -2px 0 var(--rail-text)`): a drawn 2px line under the current rail item; a stroke, not depth.

### Named Rules
**The Flat Paper Rule.** Nothing at rest casts a shadow. A surface that needs separation gets the white sheet and an ink line, not elevation.

## Shapes

Corners are nearly square. Controls and containers share one small radius (r, 4px); tags and the fit-grade square use 2px; square seals use 3px; round seals are full circles. Borders come in two weights: 1px hairlines (rule colours) for division and 1.5px carbon ink for containers, tabs, segmented controls and buttons. Seals use a 2px border (3px on the large seal), are rotated -6deg (-7deg large) like a hand stamp, and the contract seal is filled with a second 1.5px outline 2px outside it.

The stage track is a horizontal line of seven stops: hollow dots on a hairline for upcoming stages, filled ink dots on an ink line for done stages, a larger hollow ink dot for the current stage, and a seal replacing the label wherever a sealed stage has been reached.

Icons are drawn 24-unit line SVGs (1.75 stroke, round caps), 18px by default, 16px inside small controls, 22px in the phone tab bar. Check, cross and delete marks are icons, never typed glyphs.

## Components

### Buttons
Solid, square-shouldered, ink.
- **Shape:** small radius (4px), 1.5px ink border, 44px tall (small variant keeps 44px height at 14px), 0 18px padding (0 12px small), weight 700, 8px icon gap.
- **Primary:** carbon ink fill with paper text; hover steps to ink hover; press nudges down 1px. Colour transitions at .15s ease-out.
- **Ghost:** transparent with ink text and border; hover fills paper shade. Used for row-level actions (edit, change stage).
- **Danger:** transparent with vermilion text and border; sits at the far end of a form's action row. Text-button deletes are vermilion text.
- **Text button:** underlined (strong-hairline underline), 44px min height, for logout and secondary actions.
- **Icon button (timeline delete):** 44px square, grey 16px icon, hover to ink on paper shade.
- **Focus:** 2px carbon-ink outline, 2px offset; on the rail and mobile top bar, a rail-paper outline inset 3px.

### Chips (tags and grades)
- **Role tag:** 12px 700 text in a 1px ink box (2px radius, 1px 6px padding); the buyer variant is inverted (ink fill, paper text).
- **Fit grade:** a 30px square, 1.5px ink border; grade A is ink-filled, grade C is grey on a strong hairline.

### Cards / Containers
- **Corner Style:** 4px.
- **Background:** clean sheet on paper.
- **Shadow Strategy:** none (see Elevation).
- **Border:** 1.5px carbon ink.
- **Internal Padding:** 20px (inline form), 18px 20px (contact block), 28px (login card).
- Containers are used only for inline edit forms, the agency-only contact block and the login card. Everything else is rows on paper.

### Inputs / Fields
- **Style:** clean sheet fill, 1px strong-hairline border, 4px radius, 44px min height, 9px 12px padding; hover darkens the border to pencil grey. Checkboxes are 22px with ink accent.
- **Labels:** stacked above the control, 14px 600 soft ink.
- **Groups:** fieldsets get a 1px hairline frame; agency-only (cost) groups add the paper-shade background and a lock icon in the legend.
- **Focus:** 2px carbon-ink outline.
- **Error / Disabled:** vermilion 600 message text; disabled at 50-55% opacity.

### Navigation
- **Rail:** ink-black, wordmark 800 18px with a 12px dim subtitle; items are 48px rows with an 18px line icon and 12px gap, dim at rest, rail paper on rail hover, and 700 rail paper on rail active with a 2px inset rail-paper underline. Icons stay the text colour; nothing in the rail is vermilion.
- **Tabs (materials):** 600 grey labels over a 1.5px ink baseline; the active tab gets a 1.5px ink outline with paper fill so it joins the page below.
- **Segmented control (task filter):** 1.5px ink frame, ink dividers, 44px buttons, active segment ink-filled.
- **Mobile:** sticky ink top bar plus fixed bottom tab bar, 12px labels under 22px icons.

### Seals (signature)
Stamps carrying 2-4 CJK characters in the seal font, rotated -6deg.
- **Round** (outline, full circle): sample received (수령 / 收样).
- **Square** (outline, 3px corners): sample passed (봉인 / 封样).
- **Double square, filled 白文** (vermilion fill, paper lettering, second 1.5px outline offset 2px): contract signed (계약 / 签约).
- **Sizes:** 30px inline (26px at 12px in the phone pipeline table); one large seal, 52px with a 3px border, 16px lettering and -7deg tilt, used in the sealed-sample list.
- **Stamp-in:** when an offer is moved to a seal stage, that seal on the stage track presses in once: from opacity 0, scale 1.18, -12deg to opacity 1, scale 1, -6deg over 200ms on `cubic-bezier(.2, .8, .3, 1)`. It is the only authored animation and is removed under `prefers-reduced-motion`.
- Appear in three places only: pipeline table cells at confirmed stages (with the count inside), the stage track on supplier detail, and the sealed-sample list.

### Pipeline Table
Material rows x stage columns. Row header sticky on paper; counts in 700 18px tabular figures; an empty cell is a quiet grey mark; confirmed-stage cells show a seal containing the count.

### Sample Test Table
Measured values against the spec. Pass: ledger-green 700 text with a drawn check icon. Fail: carbon ink 800 with a 2px underline and a drawn cross icon. Failure is ink, not vermilion; it is a recorded result, not an alarm.

### Task Item
A hairline-topped row: 18px title with a status select at the right, then a meta line (priority, assignee tag, due date, overdue flag in vermilion), and a collapsible details summary. Tasks group under priority headings underlined 1.5px in the heading's own colour; urgent (P1) headings and labels are vermilion text, P4 is grey.

### Timeline
Two-column rows (92px timestamp, entry) at 14px; system entries (stage, status, task changes) in soft ink, notes in carbon ink with a 44px icon delete control.

## Do's and Don'ts

### Do:
- **Do** mark a confirmed stage with the matching seal (round received, square passed, filled double contract) and nothing else.
- **Do** keep vermilion to seal shapes and warning text (urgent, overdue, destructive/delete, error).
- **Do** use carbon ink for the focus ring (rail paper on the dark rail).
- **Do** pick every font size from the eight-step ramp: 12, 13, 14, 16, 18, 22, 26, 34px.
- **Do** separate rows with 1px warm hairlines and reserve 1.5px ink borders for real containers and controls.
- **Do** use tabular numerals for every price, count and date in tables and KPIs.
- **Do** keep touch targets at 44px and body text at 16px for Korean and Chinese.
- **Do** draw check, cross and delete marks as SVG icons.
- **Do** mark agency-only data with the paper-shade background and a lock icon.

### Don't:
- **Don't** render status as coloured pills or filled badges.
- **Don't** use a seal shape for urgency, warnings or anything other than a confirmed stage.
- **Don't** use vermilion for focus rings, active navigation or failed test values.
- **Don't** nest cards inside cards or box list rows; lists are rows on paper.
- **Don't** add web fonts, icon fonts or CDN assets; the portal must load in mainland China.
- **Don't** type glyphs (×, ●, ○, ✓) as icons or status marks.
- **Don't** add drop shadows to resting surfaces; the toast is the only floating element.
- **Don't** animate anything except the seal stamp-in, and never without the reduced-motion fallback.
- **Don't** introduce a dark theme or a second accent hue.
