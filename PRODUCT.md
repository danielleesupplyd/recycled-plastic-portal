# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML/CSS/vanilla JavaScript (ES modules), no build step, hosted on GitHub Pages. Data and login on Supabase (Postgres + Auth + row-level security). Supabase JS client is vendored in the repo. No external CDN or web fonts: the site must load inside mainland China.

## Users

Two groups, both small (a handful of people each):

- **Agency (에이전시)** — SUPPLY'D, a Korea–China trading company. Researches Korean recycled-plastic producers, contacts them, collects quotes and samples, and reports progress. Korean speakers. Works on desktop in the office and on a phone when visiting factories.
- **Buyer (바이어)** — the Chinese purchasing side of a recycled-plastic procurement project. Reads the agency's reports, judges supplier progress, and issues work instructions. Simplified Chinese speakers, mostly on phones.

## Product Purpose

A shared project portal for sourcing recycled plastic from Korea for long-term supply to China. The agency reports supplier status per material (flake PP/PS/ABS, pellet GPPS/EPS); the buyer sees the pipeline and gives instructions; open questions and to-dos are ranked by priority. Success: the buyer never has to ask "where are we?", and every instruction has an owner and a status.

## Positioning

Replaces scattered chat messages, spreadsheets and PDFs between a Korean agency and a Chinese buyer with one bilingual record of suppliers, prices, samples and instructions.

## Operating Context

- Procurement spec: SUPPLY'D purchase specification v3 (based on the buyer's 11.24 plan). Flakes from waste home appliances are the main items; GPPS/EPS pellets need GRS or RCS.
- Flow per supplier and material: candidate → RFQ sent → quote received → sample requested → sample received → pass/fail → contract.
- Prices are per metric ton. Supplier quotes come as EXW or FOB; the buyer compares delivered prices.
- Language: every screen switches between Korean and Simplified Chinese. Free text is entered in one language; the other language field may be empty.

## Capabilities and Constraints

- Roles: agency edits suppliers, contacts, quotes and samples and manages members; buyer creates and updates tasks and writes notes; both read the shared record.
- Agency-only data: supplier phone, email, full address, website, contact person, and supplier cost prices. The buyer sees company name, region, materials, stage, sample results and the price offered to the buyer.
- Members are whitelisted by email; an account without a member row sees nothing.
- Not built: in-site translation, file uploads, password reset by email, realtime updates.

## Brand Commitments

Company name SUPPLY'D (서플라이디). Supplier-facing material does not name the end buyer group.

## Evidence on Hand

Real supplier research (about 40 Korean companies with sourced contact data) and the buyer's numeric spec tables. Contact data that could not be re-verified is labeled as unverified; nothing is invented.

## Product Principles

1. Status first: every supplier and task shows where it stands at a glance.
2. One record, two languages: the same facts read naturally in Korean and Chinese.
3. Protect the agency's position: contacts and costs never leak to the buyer role.
4. Works on a phone in China: light pages, system fonts, no blocked services.

## Accessibility & Inclusion

WCAG 2.2 AA contrast and keyboard access; touch targets at least 44px; CJK text at a readable base size (16px).
