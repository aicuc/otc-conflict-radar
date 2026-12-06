# Contributing to BianYao (辨药 · OTC Conflict Radar)

Thank you for helping prevent accidental household medication overdoses and dangerous drug-food/alcohol interactions! Contributions from **licensed pharmacists, physicians, medical students, translators, and software engineers** are warmly welcomed.

---

## 1. Zero-Code Way: Add an OTC Medicine in 60 Seconds

You do not need local Git or JavaScript setup to contribute a new regional OTC medication or herbal-western compound:

1. Open the live app ([中文](https://aicuc.github.io/otc-conflict-radar/) / [English](https://aicuc.github.io/otc-conflict-radar/?lang=en)) and click **`➕ 补充药品 / Add OTC`** in the top bar.
2. Enter the brand name, generic name, standard single-dose unit, check the active molecules, and fill in exact `mg` / `g` amounts from an official **NMPA package insert** or **FDA / EMA / PMDA Drug Facts** label.
3. Click **`📝 Submit Pre-filled GitHub Issue`** (or **`🍴 Fork & Edit medications.js on GitHub`**) to submit your entry!

---

## 2. Pharmacological Accuracy Standards

Because users rely on BianYao for medication literacy, every dataset PR must adhere to strict verification rules:

1. **Single-Administration Basis (`doseSpec`)**: Ingredient amounts in `src/data/medications.js` MUST reflect **one standard single administration** (`doseSpec`, e.g., `1 packet (10g)` or `2 tablets`) as stated on the official regulatory package insert.
2. **Cite Your Source in the PR Description**: State the regulatory approval number (e.g., `国药准字Z...` / `NDC ...`) or link to DailyMed / NMPA public insert data.
3. **Hidden Western Drugs in Herbal Remedies (`isTcmWithWestern: true`)**: Set `isTcmWithWestern: true` when a product marketed under a traditional herbal name contains synthetic pharmaceuticals (e.g., acetaminophen, chlorpheniramine, glibenclamide, clonidine, hydrochlorothiazide, metamizole, amobarbital).
4. **Zero External Runtime Dependencies**: Keep browser code 100% vanilla HTML/CSS/ES Modules with zero third-party runtime CDNs or bundlers.

---

## 3. Local Development Workflow

Requires **Node.js >= 18** (zero `npm install` packages needed!):

```bash
# 1. Start local dev server
npm run dev

# 2. After editing src/data/*, regenerate data/otc-conflict-radar.json
npm run build:data

# 3. Run structural & referential integrity checks
npm run check

# 4. Run unit test suite
npm test
```

All four commands (`npm run build:data`, `npm run check`, `npm test`, and `npm pack --dry-run`) must pass cleanly in CI before merge.
