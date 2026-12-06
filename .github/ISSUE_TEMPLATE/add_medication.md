---
name: "➕ Add OTC / Herbal-Combo Medication (补充常备药词条)"
about: Submit a household OTC medicine or herbal-synthetic compound from its official package insert
title: "[Add OTC] "
labels: ["new-medication", "good first issue"]
---

### 1. Medication Identity / 药品基本信息
- **Local / Chinese Brand Name (中文/当地商品名)**: 
- **English / International Brand Name (英文商品名)**: 
- **Generic / Official Name (通用名)**: 
- **Category**: `tcm-hidden-western` | `cold-compound` | `antipyretic-nsaid` | `tcm-herbal` | `antibiotic` | `allergy-gi-chronic` | `diet-trigger`
- **Standard Single Dose (`doseSpec`)**: e.g. `1 tablet` / `1袋 (10g)` / `30ml`
- **Recommended Daily Frequency**: e.g. `3x/day`

### 2. Active Ingredients per Single Dose / 单次剂量所含有效成分
*(Tip: You can generate the exact JSON automatically using the **`➕ Add OTC / 补充药品`** button inside the [live app](https://aicuc.github.io/otc-conflict-radar/)!)*

```json
{
  "id": "example-otc",
  "name": "...",
  "ingredients": []
}
```

### 3. Official Package Insert Source / 说明书核验来源
- **Approval Number / NDC / DailyMed URL**: 
- [ ] I verified exact `mg` / `g` quantities against the physical package insert or official regulatory database.
