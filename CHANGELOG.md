# Changelog

All notable changes to **BianYao (辨药 · Household OTC Conflict Radar)** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.2.0] - 2026-12-07

### Added
- **Tactile Drag-and-Drop & On-Canvas Manipulation**: Left cabinet items are now compact, draggable apothecary pill tiles (`draggable="true"`) with magnetic drop-zone snapping onto `BipartiteRadar`. Every radar node supports free pointer dragging, inline `− / +` dose steppers (`1x–4x`), `✕` removal, and click-to-lock molecule spotlighting with 1-click `[⚡ Prune Extra Sources]`.
- **Interactive Time-Spacing Simulator (`0h ⟷ 12h`) & 24h Plasma/Liver Metabolism Curve (`src/radar/pk-timeline.js`)**: Real-time Bateman oral pharmacokinetic concentration wave showing 2h physical adsorption/chelation unlocking (`Smecta` clay & dairy `Ca²⁺` turning emerald green at `≥2.0h`) versus irreversible `72h` (`CYP3A4` grapefruit) and `7-day` (disulfiram ALDH) enzyme locks that remain crimson even at `12h` spacing.
- **1-Click Smart Conflict Resolver (`computeAutoFixTray` & `pruneMoleculeDuplicates`)**: Automatically swaps alcohol tinctures to alcohol-free oral liquid, drops acute diet triggers, prunes duplicate active-molecule boxes down to a single targeted medicine, and sets `2.5h` clay spacing in 1 click.

### Changed
- **70%+ Frontend Prose Reduction**: Eliminated multi-line grey card subtitles, long case-review essays, and verbose mechanism paragraphs from the default viewport in favor of compact micro-chips, proportional visual ingredient bars, instant fix buttons, and collapsible `<details>` pharmacology drawers.

---

## [1.1.0] - 2026-12-07

### Added
- **Live Bilingual `中文 / English` Engine (`?lang=en` / `?lang=zh`)**: Added `src/data/i18n.js` providing complete English & Simplified Chinese localization across all 70 OTC items, 33 active molecules, 20 interaction rules, 8 overdose scenarios, 8 quiz questions, `BipartiteRadar` nodes/tooltips, and `<otc-conflict-radar lang="en">` Web Component.
- **Global / US / EU OTC Formulary Expansion (70 Items)**: Added *Vicks NyQuil Severe Cold & Flu* (APAP + 10% ethanol + doxylamine + DXM), *Theraflu Severe Cold Hot Liquid Powder*, *Excedrin Migraine* (APAP + Aspirin + Caffeine), and *Mucinex DM*, plus first-class English brand aliases (*Advil*, *Motrin*, *Aleve*, *Sudafed*, *Benadryl*, *Zyrtec*, *Claritin*, *Smecta*, *Prilosec*, *Plavix*, *Lipitor*, *Procardia*, *Coumadin*, *Flagyl*).
- **Deep-Link Shareable Medication Trays (`?tray=...&lang=...`)**: Active tray items, daily dosing frequencies, population profile, and UI language now sync cleanly to URL query parameters with a 1-click `🔗 Share Link` button.
- **Zero-Code "Add OTC Medicine" Contributor Wizard (`#contributeToggleBtn`)**: Interactive in-app wizard that builds schema-valid `medications.js` JSON entries from Drug Facts / package inserts with 1-click Copy JSON, 1-click GitHub Fork & Edit, and 1-click Pre-filled GitHub Issue submission.
- **2x Retina Social Preview & OpenGraph Metadata**: Added `assets/preview.png` (`2880x1800`) and OpenGraph / Twitter `summary_large_image` tags in `index.html`.
- **Open-Source Community & Release Governance**: Added `README.en.md`, `CONTRIBUTING.md`, `SECURITY.md`, `.github/ISSUE_TEMPLATE/*`, `.github/PULL_REQUEST_TEMPLATE.md`, and `.github/workflows/npm-publish.yml`.

---

## [1.0.0] - 2026-12-07

### Added
- Initial release of **辨药 (BianYao)** zero-dependency standalone web application and `<otc-conflict-radar>` Shadow DOM Web Component SDK.
- Bespoke high-DPI HTML5 Canvas + overlay **Drug ↔ Active Molecule Bipartite Network Radar** (`src/radar/bipartite-radar.js`).
- Curated 66 household OTC medicines, Chinese patent medicines with hidden western chemicals (中成药含西药), chronic-medication conflict anchors, and food/alcohol triggers mapped to 33 pharmacological targets and 20 clinical interaction rules.
- 4 live cumulative toxicology gauges (APAP 24h liver load with Adult / Liver-Sensitive / Pediatric-Weight profiles, Sedation & Drugged-Driving index, GI Mucosal Bleeding index, and Disulfiram/CYP/Pressor redlines).
- Customizable printable/saveable SVG & 2x PNG Household Medicine Cabinet Safety Poster generator (`我家药箱混吃警示贴`) and 8-question interactive scenario quiz.
