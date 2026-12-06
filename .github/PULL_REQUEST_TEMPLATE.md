## Summary

Briefly describe what this Pull Request adds or fixes (e.g., new regional OTC medication, updated package-insert dosage, interaction rule, or UI enhancement).

## Verification Checklist

- [ ] **Zero Runtime Dependencies**: No external CDN scripts, stylesheets, or npm runtime packages added.
- [ ] **Regulatory Source Cited** *(if modifying `src/data/`)*: Ingredient amounts match one standard single administration (`doseSpec`) from an official NMPA / FDA DailyMed / EMA / PMDA package insert.
  - Regulatory reference / Drug Facts source: `...`
- [ ] Ran `npm run build:data` to sync `data/otc-conflict-radar.json`.
- [ ] `npm run check` and `npm test` pass 100% locally.
