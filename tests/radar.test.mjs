import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as sdk from '../src/lib/index.js';
import { createDatasetPayload } from '../scripts/build-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const {
  MEDICATION_ITEMS,
  MOLECULES,
  CONFLICT_RULES,
  TRAGEDY_PRESETS,
  QUIZ_QUESTIONS,
  evaluateMedicationTray,
  pruneMoleculeDuplicates,
  computeAutoFixTray,
  generateCabinetPosterSvg,
  OtcConflictRadarElement,
  registerOtcConflictRadar
} = sdk;

test('Dataset completeness: >= 70 global/CN items, 8 hot-search presets, 8 quiz scenarios & unique IDs', () => {
  assert.ok(MEDICATION_ITEMS.length >= 70, `Expected >= 70 items, got ${MEDICATION_ITEMS.length}`);
  assert.equal(TRAGEDY_PRESETS.length, 8);
  assert.equal(QUIZ_QUESTIONS.length, 8);
  assert.ok(Object.keys(MOLECULES).length >= 30);
  assert.ok(CONFLICT_RULES.length >= 18);

  const ids = new Set(MEDICATION_ITEMS.map((m) => m.id));
  assert.equal(ids.size, MEDICATION_ITEMS.length, 'Medication IDs must be unique');
  assert.ok(ids.has('nyquil-severe'));
  assert.ok(ids.has('theraflu-severe'));
  assert.ok(ids.has('excedrin-migraine'));
  assert.ok(ids.has('mucinex-dm'));
});

test('Bilingual EN/ZH i18n evaluation, US OTC combos & URL deep-link token parsing', () => {
  // Test `id:doses` URL token parsing + English localization on NyQuil + Theraflu + Tylenol ER
  const enReport = evaluateMedicationTray(
    ['nyquil-severe:3', 'theraflu-severe:2', 'tylenol-er:2'],
    { lang: 'en', population: 'adult' }
  );

  // 650*3 + 650*2 + 650*2 = 1950 + 1300 + 1300 = 4550 mg/d (> 4000mg redline) + NyQuil ethanol!
  assert.equal(enReport.lang, 'en');
  assert.equal(enReport.gauges.apap.dailyDoseMg, 4550);
  assert.equal(enReport.gauges.apap.hasEthanolSynergy, true);
  assert.equal(enReport.overallRisk.level, 'critical');
  assert.match(enReport.overallRisk.label, /CONTRAINDICATED/);
  assert.ok(
    enReport.conflicts.some((c) => c.id === 'apap-ethanol-hepatotoxicity' && /Ethanol/i.test(c.title)),
    'English report should surface localized APAP x Ethanol hepatotoxicity conflict'
  );
  assert.ok(
    enReport.moleculeNodes.some((m) => m.moleculeId === 'apap' && /Acetaminophen/.test(m.molecule.shortName))
  );
});

test('APAP (Acetaminophen) exact mg summation, daily multipliers & hepatotoxicity redline', () => {
  // 999感冒灵 (200mg * 3 = 600) + 维C银翘片 (210mg * 3 = 630) + 泰诺林 (650mg * 3 = 1950) + 日夜百服咛 (500mg * 3 = 1500)
  // Single simultaneous dose = 200 + 210 + 650 + 500 = 1560 mg
  // Daily total = 600 + 630 + 1950 + 1500 = 4680 mg (> 4000 mg adult redline!)
  const res = evaluateMedicationTray([
    { id: '999-ganmaoling', dailyDoses: 3 },
    { id: 'vc-yinqiao', dailyDoses: 3 },
    { id: 'tylenol-er', dailyDoses: 3 },
    { id: 'bufferin-dn', dailyDoses: 3 }
  ]);

  assert.equal(res.gauges.apap.singleDoseMg, 1560);
  assert.equal(res.gauges.apap.dailyDoseMg, 4680);
  assert.equal(res.gauges.apap.sourceCount, 4);
  assert.equal(res.gauges.apap.status, 'danger');
  assert.equal(res.overallRisk.level, 'critical');

  // Verify dosesById option override (1x vs 4x)
  const resLow = evaluateMedicationTray(['panadol'], { dosesById: { panadol: 2 } });
  assert.equal(resLow.gauges.apap.singleDoseMg, 500);
  assert.equal(resLow.gauges.apap.dailyDoseMg, 1000);
  assert.equal(resLow.gauges.apap.status, 'safe');

  // Verify liver_sensitive population lowers redline to 2000 mg/d
  const resLiver = evaluateMedicationTray([{ id: 'panadol', dailyDoses: 4 }], {
    population: 'liver_sensitive'
  });
  assert.equal(resLiver.gauges.apap.dailyDoseMg, 2000);
  assert.equal(resLiver.gauges.apap.redlineMg, 2000);
  assert.equal(resLiver.gauges.apap.status, 'danger');

  // Verify child weight-based APAP threshold & pediatric aspirin Reye alert
  const resChild = evaluateMedicationTray(['tylenol-er', 'aspirin'], {
    population: 'child',
    childWeightKg: 15
  });
  assert.equal(resChild.gauges.apap.maxSingleMg, 225);
  assert.equal(resChild.gauges.apap.redlineMg, 900);
  assert.equal(resChild.gauges.apap.status, 'danger');
  assert.ok(resChild.pediatricAlerts.some((p) => p.itemId === 'aspirin' && p.severity === 'critical'));
});

test('Disulfiram reaction detection: Cephalosporin/Metronidazole + Huoxiang Water vs Alcohol-Free Oral Liquid', () => {
  // 头孢克肟 + 藿香正气水(含醇版) -> CRITICAL disulfiram + safe swap suggestion
  const bad = evaluateMedicationTray(['cefixime', 'huoxiang-water']);
  assert.equal(bad.overallRisk.level, 'critical');
  assert.equal(bad.gauges.redline.hasDisulfiram, true);
  const disRule = bad.conflicts.find((c) => c.id === 'disulfiram-cephalosporin-ethanol');
  assert.ok(disRule, 'Should trigger cephalosporin + ethanol disulfiram rule');
  assert.equal(disRule.swapSuggestion?.toItemId, 'huoxiang-oral');

  // 头孢克肟 + 藿香正气口服液(无醇版) -> SAFE!
  const safeSwap = evaluateMedicationTray(['cefixime', 'huoxiang-oral']);
  assert.equal(safeSwap.gauges.redline.hasDisulfiram, false);
  assert.equal(safeSwap.overallRisk.level, 'safe');

  // 牙痛甲硝唑 + 酒心巧克力/醉虾 -> CRITICAL nitroimidazole disulfiram
  const metro = evaluateMedicationTray(['metronidazole', 'alcohol-food']);
  assert.equal(metro.overallRisk.level, 'critical');
  assert.equal(metro.gauges.redline.hasDisulfiram, true);
  assert.ok(metro.conflicts.some((c) => c.id === 'disulfiram-nitroimidazole-ethanol'));
});

test('Hidden Western Ingredients in TCM (中成药隐形西药) & Xiaokewan Glibenclamide Hypoglycemia', () => {
  const tcmWesternIds = [
    '999-ganmaoling',
    'vc-yinqiao',
    'ganmaoqing',
    'biyankang',
    'xin-daqingye',
    'zhongganling',
    'xiaokewan',
    'zhenju-jiangya',
    'fufang-gancao'
  ];

  for (const id of tcmWesternIds) {
    const ev = evaluateMedicationTray([id]);
    assert.equal(ev.hiddenWesternItems.length, 1, `${id} should be flagged as hidden western item`);
    assert.equal(ev.hiddenWesternItems[0].isTcmWithWestern, true);
  }

  // 消渴丸 (含格列本脲 2.5mg) + 格列美脲 -> CRITICAL hypoglycemia alert
  const dm = evaluateMedicationTray(['xiaokewan', 'sulfonylurea-dm']);
  assert.equal(dm.overallRisk.level, 'critical');
  assert.equal(dm.gauges.redline.hasHypoglycemia, true);
  assert.ok(dm.conflicts.some((c) => c.id === 'hidden-sulfonylurea-hypoglycemia'));
});

test('CYP3A4 Grapefruit Lock & CYP2C19 Omeprazole + Clopidogrel Thrombosis Alert', () => {
  const cyp3a4 = evaluateMedicationTray(['atorvastatin', 'nifedipine', 'grapefruit']);
  assert.equal(cyp3a4.overallRisk.level, 'critical');
  assert.equal(cyp3a4.gauges.redline.hasCypLock, true);
  assert.ok(cyp3a4.conflicts.some((c) => c.id === 'cyp3a4-grapefruit-statin'));
  assert.ok(cyp3a4.conflicts.some((c) => c.id === 'cyp3a4-grapefruit-ccb'));

  const cyp2c19 = evaluateMedicationTray(['omeprazole', 'clopidogrel']);
  assert.equal(cyp2c19.overallRisk.level, 'critical');
  assert.ok(cyp2c19.conflicts.some((c) => c.id === 'cyp2c19-omeprazole-clopidogrel'));
});

test('Montmorillonite 2h Physical Adsorption & Milk/Calcium Cation Chelation Alerts', () => {
  const gi = evaluateMedicationTray(['montmorillonite', 'levofloxacin', 'milk-calcium']);
  assert.equal(gi.gauges.redline.hasSpacingTrap, true);
  assert.ok(gi.conflicts.some((c) => c.id === 'montmorillonite-adsorption-trap'));
  assert.ok(gi.conflicts.some((c) => c.id === 'cation-chelation-antibiotic'));

  // Tetracycline + Milk also triggers chelation
  const doxy = evaluateMedicationTray(['doxycycline', 'milk-calcium']);
  assert.ok(doxy.conflicts.some((c) => c.id === 'cation-chelation-antibiotic'));

  // Spacing >= 2.0h dynamically resolves physical adsorption & chelation traps!
  const spacedSafe = evaluateMedicationTray(['montmorillonite', 'levofloxacin', 'milk-calcium'], {
    spacingHours: 2.5
  });
  assert.equal(spacedSafe.overallRisk.level, 'safe');
  assert.equal(spacedSafe.gauges.redline.hasSpacingTrap, false);
  assert.equal(spacedSafe.spacingSimulation.verdictStatus, 'resolved');
  assert.equal(spacedSafe.spacingSimulation.resolvedCount, 2);
  assert.ok(spacedSafe.contraindicatedBridges.every((b) => b.severity === 'resolved'));

  // Conversely, Disulfiram & CYP3A4 Grapefruit locks stay CRITICAL even at 12h spacing!
  const dis12h = evaluateMedicationTray(['cefixime', 'huoxiang-water'], { spacingHours: 12 });
  assert.equal(dis12h.overallRisk.level, 'critical');
  assert.equal(dis12h.spacingSimulation.verdictStatus, 'locked');

  const gfj12h = evaluateMedicationTray(['atorvastatin', 'grapefruit'], { spacingHours: 12 });
  assert.equal(gfj12h.overallRisk.level, 'critical');
  assert.equal(gfj12h.spacingSimulation.verdictStatus, 'locked');
  assert.equal(gfj12h.spacingSimulation.curve24h.points.length, 97);
});

test('1-Click Auto-Fix & Molecule Duplicate Pruner resolve every tragedy preset to safe', () => {
  // Prune APAP duplicates keeps single-ingredient Tylenol ER over multi-ingredient cold teas
  const pruned = pruneMoleculeDuplicates(
    ['999-ganmaoling', 'vc-yinqiao', 'tylenol-er'],
    'apap'
  );
  assert.equal(pruned.length, 1);
  assert.equal(pruned[0].id, 'tylenol-er');

  // Verify computeAutoFixTray resolves all 8 presets cleanly to overallRisk === 'safe'
  for (const preset of TRAGEDY_PRESETS) {
    const fixed = computeAutoFixTray(preset.tray, { population: preset.population });
    const afterEv = evaluateMedicationTray(fixed.tray, {
      population: preset.population,
      spacingHours: fixed.spacingHours
    });
    assert.equal(
      afterEv.overallRisk.level,
      'safe',
      `Auto-fix on preset "${preset.id}" should reach safe level, got ${afterEv.overallRisk.level}`
    );
  }
});

test('NSAID GI Bleeding, Drowsiness Driving Ban, Sputum Plug & Pressor Alerts', () => {
  // Double/Triple NSAIDs
  const nsaid = evaluateMedicationTray(['fenbid', 'saridon', 'aspirin']);
  assert.equal(nsaid.gauges.giBleeding.nsaidCount, 3);
  assert.equal(nsaid.gauges.giBleeding.status, 'danger');
  assert.ok(nsaid.conflicts.some((c) => c.id === 'nsaid-duplicate-gi-bleed'));

  // Antihistamine stacking driving ban
  const sed = evaluateMedicationTray(['biyankang', 'baijiahei', 'cetirizine']);
  assert.equal(sed.gauges.drowsiness.drivingBan, true);
  assert.equal(sed.gauges.drowsiness.status, 'danger');

  // Mucolytic + Dextromethorphan sputum retention
  const sputum = evaluateMedicationTray(['ambroxol', 'dextromethorphan-tab']);
  assert.ok(sputum.conflicts.some((c) => c.id === 'mucolytic-plus-central-antitussive'));

  // Pseudoephedrine + Ephedra (Lianhua Qingwen)
  const pressor = evaluateMedicationTray(['contac-blue', 'lianhua-qingwen']);
  assert.equal(pressor.gauges.redline.hasCardioPressor, true);
  assert.ok(pressor.conflicts.some((c) => c.id === 'sympathomimetic-ephedra-hypertension'));
});

test('Poster SVG generator outputs valid customized vector cheat-sheet with disclaimer', () => {
  const svg = generateCabinetPosterSvg(['999-ganmaoling', 'cefixime', 'huoxiang-water'], {
    familyName: '爷爷奶奶药箱',
    dateStr: '2026-12-07'
  });
  assert.ok(svg.startsWith('<?xml version="1.0"'));
  assert.ok(svg.includes('<svg'));
  assert.ok(svg.includes('爷爷奶奶药箱'));
  assert.ok(svg.includes('999感冒灵颗粒'));
  assert.ok(svg.includes('药学声明'));
});

test('JSON artifact data/otc-conflict-radar.json is in sync & SDK exports are intact', async () => {
  assert.equal(typeof OtcConflictRadarElement, 'function');
  assert.equal(typeof registerOtcConflictRadar, 'function');
  assert.equal(typeof evaluateMedicationTray, 'function');

  const jsonPath = path.join(rootDir, 'data', 'otc-conflict-radar.json');
  const raw = await readFile(jsonPath, 'utf8');
  const expected = JSON.stringify(createDatasetPayload(), null, 2) + '\n';
  assert.equal(raw, expected, 'data/otc-conflict-radar.json must match build:data output');
});
