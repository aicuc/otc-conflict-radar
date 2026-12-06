<div align="center">

# BianYao (辨药) · Interactive Household OTC Medication Conflict Radar

**Zero-Dependency Bipartite Pharmacology Graph for OTC Ingredient Overlaps, Hidden Herbal-Western Compounds & Acetaminophen (APAP) Hepatotoxicity Ceilings**

[🇺🇸 **English**](./README.en.md) · [🇨🇳 **简体中文**](./README.md) · [🌍 **Live Demo (English UI)**](https://aicuc.github.io/otc-conflict-radar/?lang=en) · [🚀 **Live Demo (中文)**](https://aicuc.github.io/otc-conflict-radar/) · [🧩 **Web Component Demo**](https://aicuc.github.io/otc-conflict-radar/examples/embed-demo.html)

[![GitHub Stars](https://img.shields.io/github/stars/aicuc/otc-conflict-radar?style=flat-square&logo=github&color=0f172a)](https://github.com/aicuc/otc-conflict-radar/stargazers)
[![CI Status](https://img.shields.io/github/actions/workflow/status/aicuc/otc-conflict-radar/ci.yml?branch=main&style=flat-square&label=CI%20%26%20Pharmacology%20Tests)](https://github.com/aicuc/otc-conflict-radar/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-059669?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Runtime_Dependencies-0-dc2626?style=flat-square)](./package.json)
[![Web Component](https://img.shields.io/badge/Web_Component-%3Cotc--conflict--radar%3E-7c3aed?style=flat-square)](./src/lib/otc-radar-viewer.js)
[![Curated Formulary](https://img.shields.io/badge/Formulary-70_OTC_Items_%2F_33_Molecules-2563eb?style=flat-square)](./data/otc-conflict-radar.json)

<br />

<a href="https://aicuc.github.io/otc-conflict-radar/?lang=en">
  <img src="./assets/preview.png" alt="BianYao — Household OTC Medication Overlap & Bipartite Pharmacology Radar" width="100%" />
</a>

</div>

---

## ⚠️ Clinical Pharmacology Disclaimer

> **Educational Reference Only — Not Medical Advice**: All active ingredient quantities, herbal-synthetic compound breakdowns, and pharmacokinetic/pharmacodynamic interaction rules in BianYao are compiled from **public FDA Drug Facts & NMPA package inserts** and standard clinical toxicology references for health literacy and medication safety education. Formulations vary across countries, brands, and dosage forms. **Always verify your physical package insert and consult a licensed pharmacist or physician before combining medications.**

---

## Why Does This Exist?

Unintentional OTC overdoses send tens of thousands of patients to emergency rooms every flu season—not because people ignore medicine labels, but because **brand-name packaging obscures shared active molecules**:

- **[Silent Acetaminophen (APAP) Hepatotoxicity](https://aicuc.github.io/otc-conflict-radar/?tray=nyquil-severe:3,theraflu-severe:3,tylenol-er:2&lang=en)**: A patient sipping hot lemon *Theraflu* packets by day, taking *NyQuil Severe* at night, and adding *Tylenol Extra Strength* for fever—or in East Asia, mixing "herbal" *999 Ganmaoling* + *VC Yinqiao* with *Tylenol*—unknowingly stacks **4,500–5,200 mg/day of Acetaminophen**, breaching the `4,000 mg/24h` acute liver necrosis ceiling (while NyQuil’s 10% ethanol induces hepatic `CYP2E1` into toxic `NAPQI`).
- **[Hidden Synthetic Drugs Inside "Herbal" Boxes](https://aicuc.github.io/otc-conflict-radar/?tray=xiaokewan:3,sulfonylurea-dm:2&lang=en)**: Several widely sold patent medicines carry purely botanical names while containing potent Western pharmaceuticals—e.g., *Xiaokewan* hides `2.5 mg Glibenclamide (Glyburide)` per 10 pills (causing hypoglycemic coma when stacked with Rx sulfonylureas), and *999 Cold Granules* / *Biyankang* hide full doses of `Acetaminophen` and `Chlorpheniramine`.
- **[Disulfiram Shock & Irreversible CYP3A4 Locks](https://aicuc.github.io/otc-conflict-radar/?tray=atorvastatin:1,nifedipine:1,grapefruit:1&lang=en)**: Combining *Cephalosporins* or dental *Metronidazole (Flagyl)* with hidden alcohol in tinctures (*Huoxiang Water* is **40–50% ethanol**) or liqueur chocolates triggers acute acetaldehyde shock; breakfast *Grapefruit Juice* irreversibly destroys gut-wall `CYP3A4` for **72 hours**, multiplying *Lipitor (Atorvastatin)* and *Nifedipine* exposure up to 10-fold.

**BianYao** strips away marketing box art and projects your active medication tray onto a live **Drug ↔ Active Molecule Bipartite Graph** inspired by Swiss clinical pharmacy grids (Braun / Müller-Brockmann).

---

## Key Capabilities

- **🔬 High-DPI Bipartite Pharmacology Radar (`BipartiteRadar`)**: Custom 60fps HTML5 Canvas + crisp DOM overlay mapping 1–6 selected OTC/Rx/dietary items (left arc) to **33 active chemical & botanical targets** (right core arcs). Shared molecules and cross-class contraindications trigger animated crimson/amber Bezier photon pulses and expanding shockwave rings.
- **🌍 Instant `EN / 中文` Bilingual Engine (`?lang=en`) & 70 Global/Asian OTC Items**: Covers US/EU staples (*Vicks NyQuil Severe*, *Theraflu*, *Excedrin Migraine*, *Tylenol ER*, *Panadol*, *Advil / Motrin*, *Aleve / Naproxen*, *Sudafed*, *Benadryl*, *Zyrtec*, *Claritin*, *Mucinex DM*, *Smecta*, *Prilosec + Plavix*, *Lipitor + Grapefruit*, *Coumadin / Warfarin*, *Flagyl*) alongside major Chinese OTC & herbal-synthetic compounds.
- **📊 4 Live Cumulative Toxicology Gauges**:
  1. **Acetaminophen (APAP) 24h Liver Load**: Computes both single-intake `mg` and 24h schedule (`1x–4x/day`) against dynamic population ceilings (**Adult Standard `4,000 mg`**, **Alcohol / Liver Risk `2,000 mg`**, and **Pediatric Weight Slider `15 mg/kg` single / `60 mg/kg/d`**).
  2. **Sedation & Drugged-Driving Risk Index**: Quantifies additive H1 antihistamine, barbiturate, antitussive, and alcohol CNS depression.
  3. **GI Mucosal Bleeding Index**: Flags dual/triple NSAID ceiling stacking and anticoagulant/antiplatelet hemorrhage synergy.
  4. **Acute Enzymatic, Pressor & Chelation Redlines**: Tracks ALDH blockade, `CYP3A4`/`CYP2C19` inhibition, pseudoephedrine + ephedra hypertension, and 2-hour clay adsorption / dairy `Ca²⁺` antibiotic chelation traps.
- **🔗 Shareable Deep-Link Trays (`?tray=nyquil-severe:3,tylenol-er:3&lang=en`)**: Every tray configuration and dosing schedule syncs directly into the URL for instant one-click sharing.
- **🏷️ Printable Household Safety Poster Generator**: Exports customized 2x Retina PNG & vector SVG cabinet warning sheets tailored to a family's bookmarked medicines (`localStorage`).
- **➕ Zero-Code "Add OTC Medicine" Contributor Wizard**: Pharmacists and contributors can check active molecules, enter `mg` amounts from Drug Facts, copy the generated JSON, or open a pre-filled GitHub PR / Issue in one click.
- **🌙 3 AM Fever Night-Care Dark Mode** & **8-Question Interactive Clinical Scenario Quiz**.

---

## 🍴 Why Fork This? (Build a Regional or Clinic Formulary Radar in 5 Minutes)

BianYao runs on **100% vanilla ES Modules with zero runtime dependencies and zero bundler lock-in**:

1. **Adapt to Any National OTC Formulary (UK, EU, Japan, Australia, LATAM)**: Edit [`src/data/medications.js`](./src/data/medications.js) (or use the in-app `➕ Add OTC` wizard) to add local brands like *Lemsip*, *Nurofen Plus*, *Pabron Gold A*, or *EVE Quick*, then run `npm run build:data`.
2. **Drop-In `<otc-conflict-radar>` Web Component**: Encapsulated Shadow DOM custom element embeds cleanly into hospital patient portals, telehealth apps, Markdown blogs, React, Vue, or Svelte.
3. **Pure Deterministic Toxicology SDK**: Import `evaluateMedicationTray()` directly in Node.js, edge workers, or clinical chatbots—backed by `node:test` verification.

---

## Quick Start

```bash
git clone https://github.com/aicuc/otc-conflict-radar.git
cd otc-conflict-radar

# Start zero-dependency local dev server (http://127.0.0.1:4173/?lang=en)
npm run dev

# Rebuild deterministic JSON dataset, verify integrity & run unit tests
npm run build:data
npm run check
npm test
```

---

## Embed as a Web Component or ES Module

```html
<script type="module" src="https://aicuc.github.io/otc-conflict-radar/src/lib/index.js"></script>

<otc-conflict-radar
  items="nyquil-severe:3,theraflu-severe:2,tylenol-er:2"
  population="adult"
  lang="en"
  theme="light"
></otc-conflict-radar>
```

```js
import { evaluateMedicationTray } from 'bianyao-otc-conflict-radar';

const result = evaluateMedicationTray(
  ['omeprazole', 'clopidogrel'],
  { lang: 'en' }
);

console.log(result.overallRisk.level); // 'critical'
console.log(result.conflicts[0].title); // 'Omeprazole (Prilosec) × Clopidogrel (Plavix): CYP2C19 Blockade'
```

---

## 🌌 Open Interactive 3D & Visual Atlas Ecosystem

| Project | Domain & Visual Engine | Live Demo & Repository |
| :--- | :--- | :--- |
| **BianYao 辨药** (`otc-conflict-radar`) | Household OTC overlap, hidden herbal-synthetic ingredients & APAP bipartite toxicology radar | [Live Demo](https://aicuc.github.io/otc-conflict-radar/?lang=en) · [GitHub](https://github.com/aicuc/otc-conflict-radar) |
| **GuanXue 观穴** (`3d-acupoint-atlas`) | Zero-dependency interactive 3D human meridian & WHO standard acupoint anatomical atlas | [Live Demo](https://aicuc.github.io/3d-acupoint-atlas/) · [GitHub](https://github.com/aicuc/3d-acupoint-atlas) |
| **PoMen 破门** (`ev-escape-atlas`) | Interactive 3D EV power-loss mechanical release & emergency window-break survival atlas | [Live Demo](https://aicuc.github.io/ev-escape-atlas/) · [GitHub](https://github.com/aicuc/ev-escape-atlas) |
| **TouBi 透壁** (`home-xray-lab`) | Interactive 3D residential hidden MEP (plumbing, wiring, load-bearing & waterproofing) X-ray lab | [Live Demo](https://aicuc.github.io/home-xray-lab/) · [GitHub](https://github.com/aicuc/home-xray-lab) |
| **GuanGou 观构** (`dougong-3d-atlas`) | Interactive 3D classical Chinese timber *Dougong* interlocking bracket & structural load atlas | [Live Demo](https://aicuc.github.io/dougong-3d-atlas/) · [GitHub](https://github.com/aicuc/dougong-3d-atlas) |

---

## Contributing & License

Contributions from pharmacists, clinicians, and developers are warmly welcomed! See [CONTRIBUTING.md](./CONTRIBUTING.md) or use the in-app **`➕ Add OTC / Fork`** wizard to submit new OTC products with verified package-insert dosages.

Released under the [MIT License](./LICENSE). If BianYao is useful to your family or engineering work, please consider giving the repository a **⭐ Star**!
