/**
 * BianYao (辨药) — Toxicology & Bipartite Medication Overlap Engine (v1.1.0 Bilingual)
 * Pure zero-dependency ES Module usable in Browser, Web Component & Node.js.
 */

import { CATEGORIES, MOLECULES } from './molecules.js';
import { MEDICATION_ITEMS as RAW_MEDICATION_ITEMS } from './medications.js';
import {
  CONFLICT_RULES,
  TRAGEDY_PRESETS,
  QUIZ_QUESTIONS,
  DEFAULT_BOOKMARKED_CABINET
} from './rules-and-presets.js';
import {
  UI_TEXT,
  CATEGORY_EN,
  MOLECULE_EN,
  MEDICATION_EN,
  RULE_EN,
  PRESET_EN,
  QUIZ_EN
} from './i18n.js';

// Enrich medications with `nameEn` & `genericNameEn` as first-class fields for global search & JSON export
export const MEDICATION_ITEMS = RAW_MEDICATION_ITEMS.map((item) => {
  const en = MEDICATION_EN[item.id] || {};
  return {
    ...item,
    nameEn: en.name || item.name,
    genericNameEn: en.genericName || item.genericName
  };
});

export {
  CATEGORIES,
  MOLECULES,
  CONFLICT_RULES,
  TRAGEDY_PRESETS,
  QUIZ_QUESTIONS,
  DEFAULT_BOOKMARKED_CABINET,
  UI_TEXT
};

const ITEM_MAP = new Map(MEDICATION_ITEMS.map((item) => [item.id, item]));

export function getMedicationById(id) {
  return ITEM_MAP.get(id) || null;
}

export function getMoleculeById(id) {
  return MOLECULES[id] || null;
}

export function localizeCategory(cat, lang = 'zh') {
  if (lang !== 'en') return cat;
  const en = CATEGORY_EN[cat.id];
  return en ? { ...cat, label: en.label, shortLabel: en.shortLabel } : cat;
}

export function localizeMolecule(mol, lang = 'zh') {
  if (lang !== 'en' || !mol) return mol;
  const en = MOLECULE_EN[mol.id];
  if (!en) return mol;
  return {
    ...mol,
    name: mol.enName || en.shortName,
    shortName: en.shortName,
    organ: en.organ,
    summary: en.summary,
    unit: mol.unit === '份' ? 'unit' : mol.unit
  };
}

export function localizeMedication(item, lang = 'zh') {
  if (lang !== 'en' || !item) return item;
  const en = MEDICATION_EN[item.id] || {};
  return {
    ...item,
    name: en.name || item.nameEn || item.name,
    genericName: en.genericName || item.genericNameEn || item.genericName,
    otcBadge: en.otcBadge || item.otcBadge,
    doseSpec: en.doseSpec || item.doseSpec,
    herbalFacade: en.herbalFacade ?? item.herbalFacade,
    hiddenWesternReveal: en.hiddenWesternReveal ?? item.hiddenWesternReveal,
    clinicalNote: en.clinicalNote || item.clinicalNote,
    ingredients: item.ingredients.map((ing) => {
      const mEn = MOLECULE_EN[ing.moleculeId];
      const unitEn = ing.unit === '份' ? 'unit' : ing.unit;
      return {
        ...ing,
        unit: unitEn,
        label: mEn ? `${mEn.shortName} ${ing.amount}${unitEn}` : ing.label
      };
    })
  };
}

export function localizePreset(preset, lang = 'zh') {
  if (lang !== 'en' || !preset) return preset;
  const en = PRESET_EN[preset.id];
  return en
    ? { ...preset, hashtag: en.hashtag, shortTitle: en.shortTitle, scenario: en.scenario }
    : preset;
}

export function localizeQuizQuestion(q, lang = 'zh') {
  if (lang !== 'en' || !q) return q;
  const en = QUIZ_EN[q.id];
  return en
    ? { ...q, question: en.question, options: en.options, explanation: en.explanation }
    : q;
}

export const POPULATION_PROFILES = {
  adult: {
    id: 'adult',
    label: '成人标准',
    labelEn: 'Adult Standard',
    subtitle: '健康成人肝脏代谢基准 (保守警戒 2000mg/d · 严禁超 4000mg/d)',
    subtitleEn: 'Healthy adult hepatic baseline (Caution 2,000mg/d · Max 4,000mg/d)',
    getApapThresholds() {
      return { cautionMg: 2000, redlineMg: 4000, maxSingleMg: 1000 };
    }
  },
  liver_sensitive: {
    id: 'liver_sensitive',
    label: '饮酒史 / 肝功弱 / 高龄',
    labelEn: 'Alcohol / Liver Risk / Senior',
    subtitle: '慢性饮酒、脂肪肝/肝炎史、营养不良或高龄长辈 (日上限收紧至 2000mg/d)',
    subtitleEn: 'Regular alcohol use, liver impairment, or frail seniors (Max tightened to 2,000mg/d)',
    getApapThresholds() {
      return { cautionMg: 1000, redlineMg: 2000, maxSingleMg: 650 };
    }
  },
  child: {
    id: 'child',
    label: '儿童按体重估算',
    labelEn: 'Pediatric by Weight',
    subtitle: '儿科安全红线：单次 ≤15mg/kg，24h 累计 ≤60mg/kg (封顶 2000mg)',
    subtitleEn: 'Pediatric limit: Single ≤15mg/kg, 24h max ≤60mg/kg (capped at 2,000mg)',
    getApapThresholds(weightKg = 20) {
      const w = Math.max(5, Math.min(60, Number(weightKg) || 20));
      const maxSingleMg = Math.round(w * 15);
      const cautionMg = Math.min(1500, Math.round(w * 45));
      const redlineMg = Math.min(2000, Math.round(w * 60));
      return { cautionMg, redlineMg, maxSingleMg, weightKg: w };
    }
  }
};

const SEVERITY_RANK = {
  safe: 0,
  moderate: 1,
  high: 2,
  critical: 3
};

function maxSeverity(a, b) {
  return (SEVERITY_RANK[b] || 0) > (SEVERITY_RANK[a] || 0) ? b : a;
}

function round1(num) {
  return Math.round((Number(num) + Number.EPSILON) * 10) / 10;
}

/**
 * Normalize tray input from string IDs, `id:doses` tokens, or `{ id, dailyDoses }` entries.
 */
export function normalizeTrayInput(trayInput = [], options = {}) {
  if (!Array.isArray(trayInput)) return [];
  const dosesById = options.dosesById || {};
  const seen = new Set();
  const normalized = [];

  for (const entry of trayInput) {
    let id = null;
    let inlineDose = null;
    if (typeof entry === 'string') {
      const parts = entry.trim().split(':');
      id = parts[0];
      if (parts[1]) inlineDose = Number(parts[1]);
    } else if (entry && typeof entry === 'object') {
      id = entry.id;
      inlineDose = entry.dailyDoses;
    }

    if (!id || seen.has(id)) continue;
    const item = ITEM_MAP.get(id);
    if (!item) continue;
    seen.add(id);

    const rawDoses = inlineDose ?? dosesById[id] ?? item.defaultDailyDoses ?? 1;
    const dailyDoses = Math.max(1, Math.min(8, Math.round(Number(rawDoses) || 1)));
    normalized.push({ id: item.id, item, dailyDoses });
  }

  return normalized;
}

/**
 * Core Clinical Evaluation Engine (supports `options.lang = 'zh' | 'en'`).
 */
export function evaluateMedicationTray(trayInput = [], options = {}) {
  const isEn = options.lang === 'en';
  const lang = isEn ? 'en' : 'zh';
  const spacingHours = Math.max(0, Math.min(12, round1(Number(options.spacingHours) || 0)));
  const populationKey = POPULATION_PROFILES[options.population] ? options.population : 'adult';
  const profile = POPULATION_PROFILES[populationKey];
  const popLabel = isEn ? profile.labelEn : profile.label;
  const popSubtitle = isEn ? profile.subtitleEn : profile.subtitle;
  const childWeightKg = Math.max(5, Math.min(60, Number(options.childWeightKg) || 20));
  const apapThresholds = profile.getApapThresholds(childWeightKg);

  const selectedItems = normalizeTrayInput(trayInput, options);

  // 1. Extract molecules & build Drug -> Molecule edges
  const moleculeBucketMap = new Map();
  const bipartiteEdges = [];

  for (const { item: rawItem, dailyDoses } of selectedItems) {
    const item = localizeMedication(rawItem, lang);
    for (const ing of item.ingredients) {
      const rawMol = MOLECULES[ing.moleculeId];
      if (!rawMol) continue;
      const mol = localizeMolecule(rawMol, lang);

      const singleAmount = round1(ing.amount);
      const dailyAmount = round1(ing.amount * dailyDoses);

      if (!moleculeBucketMap.has(mol.id)) {
        moleculeBucketMap.set(mol.id, {
          moleculeId: mol.id,
          molecule: mol,
          unit: ing.unit || mol.unit,
          singleDoseTotal: 0,
          dailyDoseTotal: 0,
          sourceItems: [],
          isDuplicate: false,
          severity: 'safe'
        });
      }

      const bucket = moleculeBucketMap.get(mol.id);
      bucket.singleDoseTotal = round1(bucket.singleDoseTotal + singleAmount);
      bucket.dailyDoseTotal = round1(bucket.dailyDoseTotal + dailyAmount);
      bucket.sourceItems.push({
        itemId: item.id,
        itemName: item.name,
        dailyDoses,
        singleAmount,
        dailyAmount,
        unit: ing.unit || mol.unit,
        label: ing.label,
        isTcmWithWestern: item.isTcmWithWestern,
        hasHiddenWestern: item.hasHiddenWestern
      });

      bipartiteEdges.push({
        id: `${item.id}__${mol.id}`,
        fromItemId: item.id,
        fromItemName: item.name,
        toMoleculeId: mol.id,
        toMoleculeName: mol.shortName,
        dailyDoses,
        singleAmount,
        dailyAmount,
        unit: ing.unit || mol.unit,
        label: ing.label,
        isHiddenWesternEdge: Boolean(item.isTcmWithWestern && rawMol.isWesternChemical),
        severity: 'safe'
      });
    }
  }

  // 2. Detect shared-molecule duplicate overlaps
  const duplicateConflicts = [];
  for (const bucket of moleculeBucketMap.values()) {
    if (bucket.sourceItems.length >= 2) {
      bucket.isDuplicate = true;
      const mol = bucket.molecule;

      if (mol.id === 'apap') {
        const isOverRedline =
          bucket.dailyDoseTotal >= apapThresholds.redlineMg ||
          bucket.singleDoseTotal > apapThresholds.maxSingleMg;
        const sev = isOverRedline ? 'critical' : 'high';
        bucket.severity = maxSeverity(bucket.severity, sev);

        duplicateConflicts.push({
          id: `dup-${mol.id}`,
          type: 'duplicate',
          moleculeId: mol.id,
          severity: sev,
          badge: isEn
            ? isOverRedline
              ? '⛔ APAP Overdose · Hepatotoxic Redline'
              : '🟠 Duplicate Acetaminophen (APAP)'
            : isOverRedline
              ? '⛔ APAP 重复超标·肝损伤红线'
              : '🟠 对乙酰氨基酚重复叠加',
          title: isEn
            ? `${bucket.sourceItems.length} Selected Items Stack Acetaminophen (APAP)`
            : `${bucket.sourceItems.length} 盒药物重复含「对乙酰氨基酚 (APAP)」`,
          involvedItemIds: bucket.sourceItems.map((s) => s.itemId),
          involvedItemNames: bucket.sourceItems.map((s) => s.itemName),
          singleTotal: bucket.singleDoseTotal,
          dailyTotal: bucket.dailyDoseTotal,
          unit: bucket.unit,
          mechanism: isEn
            ? `${bucket.sourceItems.length} items contain Acetaminophen: simultaneous intake hits ${bucket.singleDoseTotal} mg, and 24h cumulative load reaches ${bucket.dailyDoseTotal} mg (${popLabel} redline: ${apapThresholds.redlineMg} mg/d, caution: ${apapThresholds.cautionMg} mg/d).`
            : `当前同服盘中有 ${bucket.sourceItems.length} 种药均含对乙酰氨基酚：单次同吞即达 ${bucket.singleDoseTotal} mg，按所选频次24小时累计达 ${bucket.dailyDoseTotal} mg（${popLabel}红线 ${apapThresholds.redlineMg} mg/d，警戒线 ${apapThresholds.cautionMg} mg/d）。`,
          safeAction: isEn
            ? 'Keep strictly ONE Acetaminophen source (prefer a single-ingredient fever reducer like plain Tylenol/Panadol) and remove all other APAP-containing cold or herbal-combo remedies!'
            : '请只保留其中 1 种退烧/感冒药（高热优选单一成分泰诺林或必理通），立即撤下其余含“氨酚”字样或含隐形西药的中成药！'
        });
      } else if (mol.id !== 'herbal_clearing' && mol.id !== 'nsaid' && mol.id !== 'glibenclamide') {
        const sev =
          mol.id === 'chlorpheniramine' ||
          mol.id === 'diphenhydramine' ||
          mol.id === 'pseudoephedrine' ||
          mol.id === 'amantadine' ||
          mol.id === 'dextromethorphan'
            ? 'high'
            : 'moderate';
        bucket.severity = maxSeverity(bucket.severity, sev);

        duplicateConflicts.push({
          id: `dup-${mol.id}`,
          type: 'duplicate',
          moleculeId: mol.id,
          severity: sev,
          badge: isEn
            ? sev === 'high'
              ? '🟠 Duplicate Active Drug'
              : '🟡 Overlapping Ingredient'
            : sev === 'high'
              ? '🟠 相同西药成分重复过量'
              : '🟡 同类成分叠加预警',
          title: isEn
            ? `${bucket.sourceItems.length} Items Duplicate "${mol.shortName}"`
            : `${bucket.sourceItems.length} 种药饮重复叠加「${mol.name}」`,
          involvedItemIds: bucket.sourceItems.map((s) => s.itemId),
          involvedItemNames: bucket.sourceItems.map((s) => s.itemName),
          singleTotal: bucket.singleDoseTotal,
          dailyTotal: bucket.dailyDoseTotal,
          unit: bucket.unit,
          mechanism: isEn
            ? `${mol.summary} Combined single intake: ${bucket.singleDoseTotal}${bucket.unit}; 24h cumulative load: ${bucket.dailyDoseTotal}${bucket.unit}${mol.maxDailyMg ? ` (standard daily max: ${mol.maxDailyMg}${bucket.unit})` : ''}.`
            : `${mol.summary} 当前多盒累加单次达 ${bucket.singleDoseTotal}${bucket.unit}，单日达 ${bucket.dailyDoseTotal}${bucket.unit}${mol.maxDailyMg ? `（常规成人单日上限 ${mol.maxDailyMg}${bucket.unit}）` : ''}。`,
          safeAction: isEn
            ? `Avoid combining multiple multi-symptom products containing ${mol.shortName}; choose single-ingredient targeted relief.`
            : `避免同时服用多种含「${mol.shortName}」的复方制剂，保留对症单一药物即可。`
        });
      }
    } else if (bucket.moleculeId === 'apap') {
      if (
        bucket.dailyDoseTotal >= apapThresholds.redlineMg ||
        bucket.singleDoseTotal > apapThresholds.maxSingleMg
      ) {
        bucket.severity = maxSeverity(bucket.severity, 'critical');
        duplicateConflicts.push({
          id: 'single-apap-overdose',
          type: 'dose-exceeded',
          moleculeId: 'apap',
          severity: 'critical',
          badge: isEn ? '⛔ Single-Agent APAP Overdose' : '⛔ 单药超量·肝毒性红线',
          title: isEn
            ? `Acetaminophen Dose Exceeds ${popLabel} Safety Ceiling`
            : `对乙酰氨基酚剂量突破「${popLabel}」安全红线`,
          involvedItemIds: bucket.sourceItems.map((s) => s.itemId),
          involvedItemNames: bucket.sourceItems.map((s) => s.itemName),
          singleTotal: bucket.singleDoseTotal,
          dailyTotal: bucket.dailyDoseTotal,
          unit: 'mg',
          mechanism: isEn
            ? `Single intake ${bucket.singleDoseTotal} mg (max ${apapThresholds.maxSingleMg} mg) or 24h total ${bucket.dailyDoseTotal} mg (redline ${apapThresholds.redlineMg} mg).`
            : `当前对乙酰氨基酚单次 ${bucket.singleDoseTotal} mg（上限 ${apapThresholds.maxSingleMg} mg）、24h累计 ${bucket.dailyDoseTotal} mg（红线 ${apapThresholds.redlineMg} mg）。`,
          safeAction: isEn
            ? populationKey === 'child'
              ? 'Never give adult high-strength tablets to children—switch to pediatric oral suspension dosed strictly at 10–15 mg/kg!'
              : 'Reduce daily dosing frequency to stay strictly within package-insert 24h limits!'
            : populationKey === 'child'
              ? '儿童严禁直接掰服成人高剂量片剂，请换用儿童混悬液并严格按 10–15 mg/kg 体重核定单次剂量！'
              : '请严格下调每日服药频次，遵循说明书每 6–8 小时一次且不超日极限量！'
        });
      } else if (bucket.dailyDoseTotal >= apapThresholds.cautionMg) {
        bucket.severity = maxSeverity(bucket.severity, 'moderate');
      }
    }
  }

  // 3. Evaluate cross-molecule & class interaction CONFLICT_RULES
  const SPACING_REVERSIBLE_RULES = new Set([
    'montmorillonite-adsorption-trap',
    'cation-chelation-antibiotic'
  ]);
  const ruleConflicts = [];
  const resolvedSpacingConflicts = [];
  const contraindicatedBridges = [];
  const selectedItemIdSet = new Set(selectedItems.map((s) => s.id));

  for (const rule of CONFLICT_RULES) {
    const bucketsA = rule.moleculesA
      .map((mId) => moleculeBucketMap.get(mId))
      .filter(Boolean);
    const bucketsB = rule.moleculesB
      .map((mId) => moleculeBucketMap.get(mId))
      .filter(Boolean);

    if (bucketsA.length === 0 || bucketsB.length === 0) continue;

    const matchedItemIds = new Set();
    const matchedMolPairs = [];

    for (const bA of bucketsA) {
      for (const bB of bucketsB) {
        for (const srcA of bA.sourceItems) {
          for (const srcB of bB.sourceItems) {
            if (rule.requiresDistinctItems !== false && srcA.itemId === srcB.itemId) {
              continue;
            }
            matchedItemIds.add(srcA.itemId);
            matchedItemIds.add(srcB.itemId);
            const pairKey = [bA.moleculeId, bB.moleculeId].sort().join('__');
            if (!matchedMolPairs.some((p) => p.pairKey === pairKey)) {
              matchedMolPairs.push({
                pairKey,
                molA: bA.moleculeId,
                molB: bB.moleculeId
              });
            }
          }
        }
      }
    }

    const minItems = rule.minSharedCount || 2;
    if (matchedItemIds.size < minItems) continue;

    const rEn = isEn ? RULE_EN[rule.id] : null;
    const isResolvedBySpacing = SPACING_REVERSIBLE_RULES.has(rule.id) && spacingHours >= 2.0;

    if (isResolvedBySpacing) {
      const resolvedLabel = isEn
        ? `✓ ${spacingHours}h Gap · Safe Absorption`
        : `✓ 错峰 ${spacingHours}h 吸附/螯合已解除`;
      for (const pair of matchedMolPairs) {
        if (pair.molA !== pair.molB) {
          contraindicatedBridges.push({
            id: `${rule.id}__${pair.pairKey}`,
            ruleId: rule.id,
            fromMoleculeId: pair.molA,
            toMoleculeId: pair.molB,
            severity: 'resolved',
            label: resolvedLabel
          });
        }
      }
      resolvedSpacingConflicts.push({
        id: rule.id,
        spacingHours,
        label: resolvedLabel,
        title: rEn ? rEn.title : rule.title
      });
      continue;
    }

    const arcLabel = rEn ? rEn.shortArcLabel : rule.shortArcLabel;

    for (const pair of matchedMolPairs) {
      const mBucketA = moleculeBucketMap.get(pair.molA);
      const mBucketB = moleculeBucketMap.get(pair.molB);
      if (mBucketA) mBucketA.severity = maxSeverity(mBucketA.severity, rule.severity);
      if (mBucketB) mBucketB.severity = maxSeverity(mBucketB.severity, rule.severity);

      if (pair.molA !== pair.molB) {
        contraindicatedBridges.push({
          id: `${rule.id}__${pair.pairKey}`,
          ruleId: rule.id,
          fromMoleculeId: pair.molA,
          toMoleculeId: pair.molB,
          severity: rule.severity,
          label: arcLabel
        });
      }
    }

    const involvedIds = Array.from(matchedItemIds);
    const involvedNames = involvedIds
      .map((id) => localizeMedication(ITEM_MAP.get(id), lang)?.name)
      .filter(Boolean);

    let activeSwap = null;
    if (
      rule.swapSuggestion &&
      selectedItemIdSet.has(rule.swapSuggestion.fromItemId) &&
      !selectedItemIdSet.has(rule.swapSuggestion.toItemId)
    ) {
      activeSwap = {
        ...rule.swapSuggestion,
        buttonLabel: rEn?.swapButton || rule.swapSuggestion.buttonLabel
      };
    }

    ruleConflicts.push({
      id: rule.id,
      type: 'interaction',
      severity: rule.severity,
      canResolveBySpacing: SPACING_REVERSIBLE_RULES.has(rule.id),
      requiredSpacingHours: SPACING_REVERSIBLE_RULES.has(rule.id) ? 2.0 : null,
      badge: rEn ? rEn.badge : rule.badge,
      title: rEn ? rEn.title : rule.title,
      shortArcLabel: arcLabel,
      involvedItemIds: involvedIds,
      involvedItemNames: involvedNames,
      mechanism: rEn ? rEn.mechanism : rule.mechanism,
      symptoms: rEn ? rEn.symptoms : rule.symptoms,
      safeAction: rEn ? rEn.safeAction : rule.safeAction,
      swapSuggestion: activeSwap
    });
  }

  // Warfarin + High-Dose APAP (>= 2000mg/d)
  const warfarinBucket = moleculeBucketMap.get('warfarin');
  const apapBucket = moleculeBucketMap.get('apap');
  if (warfarinBucket && apapBucket && apapBucket.dailyDoseTotal >= 2000) {
    warfarinBucket.severity = maxSeverity(warfarinBucket.severity, 'high');
    apapBucket.severity = maxSeverity(apapBucket.severity, 'high');
    const wArc = isEn ? '⚠️ INR Surge Risk' : '⚠️ 升高INR出血风险';
    contraindicatedBridges.push({
      id: 'warfarin-apap-inr',
      ruleId: 'warfarin-apap-inr',
      fromMoleculeId: 'warfarin',
      toMoleculeId: 'apap',
      severity: 'high',
      label: wArc
    });
    ruleConflicts.push({
      id: 'warfarin-apap-inr',
      type: 'interaction',
      severity: 'high',
      badge: isEn ? '🟠 Warfarin INR Elevation' : '🟠 华法林 INR 升高预警',
      title: isEn
        ? 'Warfarin × High-Dose Acetaminophen (>=2,000mg/d): Potentiated Anticoagulation'
        : '华法林 × 每日 ≥2000mg 对乙酰氨基酚：增强抗凝出血效应',
      shortArcLabel: wArc,
      involvedItemIds: [
        ...warfarinBucket.sourceItems.map((s) => s.itemId),
        ...apapBucket.sourceItems.map((s) => s.itemId)
      ],
      involvedItemNames: [
        ...warfarinBucket.sourceItems.map((s) => s.itemName),
        ...apapBucket.sourceItems.map((s) => s.itemName)
      ],
      mechanism: isEn
        ? 'Sustained Acetaminophen >=2g/day interferes with hepatic vitamin K cycle enzymes, significantly elevating INR in Warfarin patients.'
        : '对乙酰氨基酚虽比布洛芬相对安全，但每日剂量达 2000mg 以上连用数日时，其代谢物可干扰维生素 K 循环，显著推高华法林患者 INR。',
      symptoms: isEn ? 'Gum bleeding, epistaxis, bruising.' : '牙龈渗血、鼻出血、皮下瘀斑。',
      safeAction: isEn
        ? 'Keep Acetaminophen at the lowest brief dose (<1,500mg/d) and check INR closely.'
        : '服华法林患者短期退烧应采用最低有效剂量对乙酰氨基酚（尽量 <1500mg/d）并监测 INR。',
      swapSuggestion: null
    });
  }

  for (const edge of bipartiteEdges) {
    const targetMol = moleculeBucketMap.get(edge.toMoleculeId);
    if (targetMol) edge.severity = targetMol.severity;
  }

  // 4. Hidden Western Ingredient Spotlight
  const hiddenWesternItems = selectedItems
    .filter(({ item }) => item.isTcmWithWestern || item.hasHiddenWestern)
    .map(({ item: rawItem, dailyDoses }) => {
      const item = localizeMedication(rawItem, lang);
      return {
        id: item.id,
        name: item.name,
        genericName: item.genericName,
        isTcmWithWestern: item.isTcmWithWestern,
        badge: isEn
          ? item.isTcmWithWestern
            ? '⚠️ Hidden Drug in Herbal'
            : '🔍 Multi-Drug Combo'
          : item.isTcmWithWestern
            ? '⚠️ 中成药含西药'
            : '🔍 复方底牌拆解',
        herbalFacade: item.herbalFacade,
        revealText: item.hiddenWesternReveal,
        dailyDoses,
        westernIngredients: item.ingredients
          .filter(
            (ing) =>
              MOLECULES[ing.moleculeId]?.isWesternChemical ||
              ing.moleculeId === 'ethanol' ||
              ing.moleculeId === 'furanocoumarin'
          )
          .map((ing) => ({
            moleculeId: ing.moleculeId,
            moleculeName: localizeMolecule(MOLECULES[ing.moleculeId], lang)?.name || ing.moleculeId,
            singleAmount: ing.amount,
            dailyAmount: round1(ing.amount * dailyDoses),
            unit: ing.unit,
            label: ing.label
          }))
      };
    });

  // 5. Pediatric Safety Alerts
  const pediatricAlerts = [];
  if (populationKey === 'child') {
    for (const { item: rawItem } of selectedItems) {
      if (rawItem.pediatricAlert) {
        const isHardBan = /禁用|严禁/.test(rawItem.pediatricAlert);
        const locItem = localizeMedication(rawItem, lang);
        pediatricAlerts.push({
          itemId: rawItem.id,
          itemName: locItem.name,
          severity: isHardBan ? 'critical' : 'high',
          message: isEn
            ? isHardBan
              ? `Contraindicated in pediatrics / adult strength (${locItem.doseSpec}). Verify pediatric formulation!`
              : `Pediatric caution: verify age & weight dosing (${locItem.doseSpec}).`
            : rawItem.pediatricAlert
        });
      }
    }
  }

  // 6. Compute the 4 Live Cumulative Safety Gauges
  const apapSingleMg = apapBucket ? apapBucket.singleDoseTotal : 0;
  const apapDailyMg = apapBucket ? apapBucket.dailyDoseTotal : 0;
  const apapSourceCount = apapBucket ? apapBucket.sourceItems.length : 0;
  const hasEthanol = moleculeBucketMap.has('ethanol');
  const hasEthanolSynergy = apapSourceCount > 0 && hasEthanol;

  let apapStatus = 'safe';
  let apapStatusLabel =
    apapDailyMg === 0
      ? isEn
        ? '0 mg · None'
        : '0 mg · 未检出'
      : isEn
        ? 'Within Safe Limit'
        : '安全区间内';

  if (
    apapDailyMg >= apapThresholds.redlineMg ||
    apapSingleMg > apapThresholds.maxSingleMg ||
    hasEthanolSynergy
  ) {
    apapStatus = 'danger';
    apapStatusLabel = hasEthanolSynergy
      ? isEn
        ? '⛔ APAP + Alcohol Risk!'
        : '⛔ 混酒高危肝毒性'
      : apapDailyMg >= apapThresholds.redlineMg
        ? isEn
          ? '⛔ OVER REDLINE!'
          : '⛔ 突破肝衰竭红线!'
        : isEn
          ? '⛔ Single Dose >Max!'
          : '⛔ 单次超上限!';
  } else if (apapDailyMg >= apapThresholds.cautionMg || apapSourceCount >= 2) {
    apapStatus = 'caution';
    apapStatusLabel =
      apapSourceCount >= 2
        ? isEn
          ? '🟠 Duplicate APAP'
          : '🟠 多药重复含APAP'
        : isEn
          ? '🟠 Above Caution'
          : '🟠 超肝脏保守警戒线';
  }

  const apapGauge = {
    singleDoseMg: apapSingleMg,
    dailyDoseMg: apapDailyMg,
    cautionMg: apapThresholds.cautionMg,
    redlineMg: apapThresholds.redlineMg,
    maxSingleMg: apapThresholds.maxSingleMg,
    percentOfRedline: Math.min(130, Math.round((apapDailyMg / apapThresholds.redlineMg) * 100)),
    sourceCount: apapSourceCount,
    hasEthanolSynergy,
    status: apapStatus,
    statusLabel: apapStatusLabel,
    populationLabel: popLabel,
    breakdown: apapBucket ? apapBucket.sourceItems : []
  };

  // Gauge 2: Drowsiness & Driving
  let sedationScore = 0;
  let antihistamineSourceCount = 0;
  const sedationContributors = [];

  for (const bucket of moleculeBucketMap.values()) {
    const rawMol = MOLECULES[bucket.moleculeId];
    const w = rawMol?.sedationWeight || 0;
    if (w > 0) {
      const sourceMultiplier = 1 + (bucket.sourceItems.length - 1) * 0.65;
      sedationScore += Math.round(w * sourceMultiplier);
      if (rawMol.isAntihistamine) antihistamineSourceCount += bucket.sourceItems.length;
      sedationContributors.push({
        moleculeId: bucket.moleculeId,
        moleculeName: bucket.molecule.shortName,
        itemNames: bucket.sourceItems.map((s) => s.itemName)
      });
    }
  }
  if (sedationContributors.length >= 2) sedationScore += 14;
  sedationScore = Math.min(100, sedationScore);

  let drowsinessStatus = 'safe';
  let drowsinessLabel = isEn ? 'Alert · Non-Drowsy' : '清醒 · 无镇静成分';
  if (sedationScore >= 70) {
    drowsinessStatus = 'danger';
    drowsinessLabel = isEn ? '⛔ Heavy Sedation · NO DRIVING' : '⛔ 重度嗜睡 · 绝对禁驾';
  } else if (sedationScore >= 35) {
    drowsinessStatus = 'high';
    drowsinessLabel = isEn ? '🟠 Drowsy · Do Not Drive' : '🟠 明显困倦 · 严禁驾车';
  } else if (sedationScore > 0) {
    drowsinessStatus = 'caution';
    drowsinessLabel = isEn ? '🟡 Mild Sedation' : '🟡 轻度乏力 · 谨慎驾驶';
  }

  const drowsinessGauge = {
    score: sedationScore,
    status: drowsinessStatus,
    statusLabel: drowsinessLabel,
    drivingBan: sedationScore >= 35,
    antihistamineCount: antihistamineSourceCount,
    contributors: sedationContributors
  };

  // Gauge 3: GI Mucosal Bleeding Risk
  const nsaidBucket = moleculeBucketMap.get('nsaid');
  const nsaidCount = nsaidBucket ? nsaidBucket.sourceItems.length : 0;
  let giScore = 0;
  const giContributors = [];

  for (const bucket of moleculeBucketMap.values()) {
    const rawMol = MOLECULES[bucket.moleculeId];
    const w = rawMol?.giRiskWeight || 0;
    if (w > 0) {
      const mult = bucket.moleculeId === 'nsaid' && nsaidCount >= 2 ? nsaidCount * 1.35 : 1;
      giScore += Math.round(w * mult);
      giContributors.push({
        moleculeId: bucket.moleculeId,
        moleculeName: bucket.molecule.shortName,
        itemNames: bucket.sourceItems.map((s) => s.itemName)
      });
    } else if (w < 0 && giScore > 0) {
      giScore = Math.max(15, giScore + w);
    }
  }
  if (
    nsaidCount >= 1 &&
    (hasEthanol || moleculeBucketMap.has('warfarin') || moleculeBucketMap.has('clopidogrel'))
  ) {
    giScore += 25;
  }
  giScore = Math.max(0, Math.min(100, giScore));

  let giStatus = 'safe';
  let giLabel = isEn ? 'Low GI Risk' : '低风险 · 黏膜平稳';
  if (giScore >= 75 || nsaidCount >= 2) {
    giStatus = 'danger';
    giLabel =
      nsaidCount >= 2
        ? isEn
          ? `⛔ ${nsaidCount}x NSAIDs · GI Bleed`
          : `⛔ ${nsaidCount}重NSAIDs · 胃出血高危`
        : isEn
          ? '⛔ High GI Bleed Risk'
          : '⛔ 消化道大出血高危';
  } else if (giScore >= 40) {
    giStatus = 'high';
    giLabel = isEn ? '🟠 Take w/ Food' : '🟠 胃黏膜刺激 · 宜餐后';
  } else if (giScore >= 15) {
    giStatus = 'caution';
    giLabel = isEn ? '🟡 Mild GI Irritation' : '🟡 轻度胃肠刺激';
  }

  const giBleedingGauge = {
    score: giScore,
    status: giStatus,
    statusLabel: giLabel,
    nsaidCount,
    contributors: giContributors
  };

  // Gauge 4: Disulfiram / Cardiovascular Pressor / Enzyme Redlines
  const hasDisulfiram = ruleConflicts.some((r) => r.id.startsWith('disulfiram-'));
  const hasCardioPressor =
    ruleConflicts.some(
      (r) =>
        r.id === 'sympathomimetic-ephedra-hypertension' ||
        r.id === 'pressor-vs-antihypertensive'
    ) ||
    (moleculeBucketMap.get('pseudoephedrine')?.dailyDoseTotal || 0) >= 180;
  const hasCypLock = ruleConflicts.some(
    (r) => r.id.startsWith('cyp3a4-') || r.id === 'cyp2c19-omeprazole-clopidogrel'
  );
  const hasHypoglycemia = ruleConflicts.some((r) => r.id === 'hidden-sulfonylurea-hypoglycemia');
  const hasSpacingTrap = ruleConflicts.some(
    (r) => r.id === 'montmorillonite-adsorption-trap' || r.id === 'cation-chelation-antibiotic'
  );

  const activeRedlineFlags = [];
  if (hasDisulfiram) activeRedlineFlags.push(isEn ? '⚡ Disulfiram Shock!' : '⚡ 双硫仑样休克红线');
  if (hasHypoglycemia) activeRedlineFlags.push(isEn ? '⚡ Hypoglycemic Coma!' : '⚡ 隐形降糖药昏迷红线');
  if (hasCypLock) activeRedlineFlags.push(isEn ? '⚡ CYP Enzyme Lock!' : '⚡ 代谢酶锁死中毒/失效');
  if (hasCardioPressor) activeRedlineFlags.push(isEn ? '⚠️ BP Pressor Surge' : '⚠️ 交感升压/拮抗降压');
  if (hasSpacingTrap) activeRedlineFlags.push(isEn ? '⏳ Space >= 2 Hours' : '⏳ 吸附/螯合需隔2h');
  if (moleculeBucketMap.has('cephalosporin') || moleculeBucketMap.has('nitroimidazole')) {
    if (!hasDisulfiram) {
      activeRedlineFlags.push(isEn ? '🛡️ Strict 7d Alcohol Ban' : '🛡️ 含禁酒药(7天内忌醇)');
    }
  }

  let redlineStatus = 'safe';
  let redlineStatusLabel = isEn ? 'No Acute Redline Triggered' : '未触发急性禁忌红线';
  if (hasDisulfiram || hasHypoglycemia || hasCypLock) {
    redlineStatus = 'danger';
    redlineStatusLabel = activeRedlineFlags[0];
  } else if (hasCardioPressor || hasSpacingTrap) {
    redlineStatus = 'caution';
    redlineStatusLabel = activeRedlineFlags[0];
  } else if (activeRedlineFlags.length > 0) {
    redlineStatus = 'safe';
    redlineStatusLabel = activeRedlineFlags[0];
  }

  const redlineGauge = {
    hasDisulfiram,
    hasCardioPressor,
    hasCypLock,
    hasHypoglycemia,
    hasSpacingTrap,
    activeFlags: activeRedlineFlags,
    status: redlineStatus,
    statusLabel: redlineStatusLabel
  };

  const allConflicts = [...ruleConflicts, ...duplicateConflicts].sort(
    (a, b) => (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0)
  );

  let overallLevel = 'safe';
  for (const c of allConflicts) overallLevel = maxSeverity(overallLevel, c.severity);
  if (pediatricAlerts.some((p) => p.severity === 'critical')) {
    overallLevel = maxSeverity(overallLevel, 'critical');
  } else if (pediatricAlerts.length > 0) {
    overallLevel = maxSeverity(overallLevel, 'high');
  }

  const TRIAGE_META = isEn
    ? {
        safe: {
          level: 'safe',
          label: selectedItems.length === 0 ? 'Awaiting Medication Selection' : '🟢 No Acute Overlap or Contraindication',
          color: '#059669',
          summary:
            selectedItems.length === 0
              ? 'Select 1–6 household medicines/drinks on the left or click an overdose scenario chip above.'
              : 'No duplicate active drug overdose or acute contraindication detected in current tray. Always verify physical package inserts.'
        },
        moderate: {
          level: 'moderate',
          label: '🟡 Absorption / Spacing Caution · Adjust Schedule',
          color: '#d97706',
          summary: `${allConflicts.length} caution(s) detected (e.g. 2-hour adsorption/chelation spacing or non-recommended co-dosing). See safe actions below.`
        },
        high: {
          level: 'high',
          label: '🟠 Duplicate Active Ingredient / GI & Sedation Risk',
          color: '#ea580c',
          summary: `${allConflicts.length} significant pharmacological overlap(s) detected! High risk of ingredient double-dosing, GI bleeding, or drugged driving.`
        },
        critical: {
          level: 'critical',
          label: '🔴 CONTRAINDICATED · Acute Toxicity / Shock Redline!',
          color: '#dc2626',
          summary: `CRITICAL ALERT! Triggered ${allConflicts.filter((c) => c.severity === 'critical').length} life-threatening redline(s) (APAP hepatotoxicity, disulfiram shock, CYP enzyme lock, or hidden drug coma). Remove conflicting items!`
        }
      }
    : {
        safe: {
          level: 'safe',
          label: selectedItems.length === 0 ? '等待选入药品核查' : '🟢 未见明显叠加与禁忌冲突',
          color: '#059669',
          summary:
            selectedItems.length === 0
              ? '请从左侧家庭药箱勾选 1–6 种准备同服的药品/饮品，或点击顶部「热搜踩雷组合」一键透视。'
              : '当前核查盘内未检出重复西药过量或急性配伍禁忌。仍请按说明书温开水送服，留意特殊人群禁忌。'
        },
        moderate: {
          level: 'moderate',
          label: '🟡 存在药效干扰或吸收冲突 · 需错峰/调整',
          color: '#d97706',
          summary: `检出 ${allConflicts.length} 项用药隐患（如肠道吸附/钙离子螯合需间隔2小时，或不推荐同服组合），请查阅右侧安全拆解建议。`
        },
        high: {
          level: 'high',
          label: '🟠 检出成分重复过量 / 出血嗜睡预警 · 切勿同服',
          color: '#ea580c',
          summary: `检出 ${allConflicts.length} 项显著药理重叠或高风险冲突！存在有效成分翻倍、消化道出血或“药驾”嗜睡风险，请精简处方。`
        },
        critical: {
          level: 'critical',
          label: '🔴 严禁同服 · 触发急性中毒/休克红线！',
          color: '#dc2626',
          summary: `高危警报！当前组合触发 ${allConflicts.filter((c) => c.severity === 'critical').length} 项临床红线禁忌（如急性肝坏死剂量、双硫仑休克、代谢酶锁死或隐形西药昏迷），请立即撤下冲突项！`
        }
      };

  const moleculeNodes = Array.from(moleculeBucketMap.values()).sort((a, b) => {
    const sevDiff = (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0);
    if (sevDiff !== 0) return sevDiff;
    return b.sourceItems.length - a.sourceItems.length;
  });

  // 7. Build 24h Pharmacokinetic Concentration & Spacing Simulation
  const spacingSimulation = buildSpacingSimulation({
    selectedItems,
    moleculeBucketMap,
    ruleConflicts,
    resolvedSpacingConflicts,
    apapThresholds,
    apapDailyMg,
    apapSourceCount,
    hasDisulfiram,
    hasSpacingTrap,
    spacingHours,
    isEn
  });

  return {
    lang,
    spacingHours,
    spacingSimulation,
    population: {
      id: populationKey,
      label: popLabel,
      subtitle: popSubtitle,
      childWeightKg: populationKey === 'child' ? childWeightKg : null,
      apapThresholds
    },
    selectedItems: selectedItems.map(({ id, item: rawItem, dailyDoses }) => {
      const item = localizeMedication(rawItem, lang);
      return {
        id,
        name: item.name,
        genericName: item.genericName,
        category: item.category,
        dosageForm: item.dosageForm,
        otcBadge: item.otcBadge,
        doseSpec: item.doseSpec,
        dailyDoses,
        isTcmWithWestern: item.isTcmWithWestern,
        hasHiddenWestern: item.hasHiddenWestern,
        hiddenWesternReveal: item.hiddenWesternReveal,
        clinicalNote: item.clinicalNote,
        ingredients: item.ingredients
      };
    }),
    moleculeNodes,
    bipartiteEdges,
    contraindicatedBridges,
    conflicts: allConflicts,
    ruleConflicts,
    duplicateConflicts,
    hiddenWesternItems,
    pediatricAlerts,
    gauges: {
      apap: apapGauge,
      drowsiness: drowsinessGauge,
      giBleeding: giBleedingGauge,
      redline: redlineGauge
    },
    overallRisk: {
      ...TRIAGE_META[overallLevel],
      conflictCount: allConflicts.length
    }
  };
}

export function buildCabinetPosterSummary(bookmarkedIds = []) {
  const ids = bookmarkedIds.length > 0 ? bookmarkedIds : DEFAULT_BOOKMARKED_CABINET;
  const items = ids.map((id) => ITEM_MAP.get(id)).filter(Boolean);

  return {
    totalCount: items.length,
    items,
    apapItems: items.filter((it) => it.ingredients.some((i) => i.moleculeId === 'apap')),
    nsaidItems: items.filter((it) => it.ingredients.some((i) => i.moleculeId === 'nsaid')),
    hiddenWesternItems: items.filter((it) => it.isTcmWithWestern || it.hasHiddenWestern),
    alcoholBanItems: items.filter((it) =>
      it.ingredients.some((i) => i.moleculeId === 'cephalosporin' || i.moleculeId === 'nitroimidazole')
    ),
    ethanolContainingItems: items.filter((it) =>
      it.ingredients.some((i) => i.moleculeId === 'ethanol')
    ),
    sedatingItems: items.filter((it) =>
      it.ingredients.some((i) => MOLECULES[i.moleculeId]?.sedationWeight >= 20)
    ),
    spacingItems: items.filter((it) =>
      it.ingredients.some(
        (i) =>
          i.moleculeId === 'montmorillonite' ||
          i.moleculeId === 'fluoroquinolone' ||
          i.moleculeId === 'tetracycline'
      )
    ),
    chronicCypItems: items.filter((it) =>
      it.ingredients.some(
        (i) =>
          i.moleculeId === 'statin_cyp3a4' ||
          i.moleculeId === 'ccb_cyp3a4' ||
          i.moleculeId === 'clopidogrel' ||
          i.moleculeId === 'warfarin'
      )
    )
  };
}

/**
 * Normalized 1-compartment oral Bateman pharmacokinetic impulse (peak = 1.0 at t_max ≈ 1.15h).
 */
function oralPkWave(dt, ka = 1.6, ke = 0.32) {
  if (dt <= 0) return 0;
  const tMax = Math.log(ka / ke) / (ka - ke);
  const peakRaw = Math.exp(-ke * tMax) - Math.exp(-ka * tMax);
  if (peakRaw <= 0) return 0;
  const val = (Math.exp(-ke * dt) - Math.exp(-ka * dt)) / peakRaw;
  return Math.max(0, val);
}

function buildSpacingSimulation({
  selectedItems,
  moleculeBucketMap,
  ruleConflicts,
  resolvedSpacingConflicts,
  apapThresholds,
  apapDailyMg,
  apapSourceCount,
  hasDisulfiram,
  hasSpacingTrap,
  spacingHours,
  isEn
}) {
  const hasCyp3a4 = ruleConflicts.some((r) => r.id.startsWith('cyp3a4-'));
  const hasCyp2c19 = ruleConflicts.some((r) => r.id === 'cyp2c19-omeprazole-clopidogrel');
  const hasResolvedSpacing = resolvedSpacingConflicts.length > 0 && !hasSpacingTrap;

  let verdictStatus = 'safe';
  let verdictText = isEn ? '24h Plasma Metabolism Curve' : '24h 血药代谢浓度曲线';

  if (hasDisulfiram) {
    verdictStatus = 'locked';
    verdictText =
      spacingHours > 0
        ? isEn
          ? `❌ ${spacingHours}h gap STILL LETHAL! Stop ≥7 days (168h)`
          : `❌ 错峰 ${spacingHours}h 仍致命！需停药 ≥7天(168h)`
        : isEn
          ? '⛔ Disulfiram Lock: 0–12h spacing cannot prevent shock!'
          : '⛔ 双硫仑酶锁死：错峰数小时仍致命 (需停药 ≥7天)';
  } else if (hasCyp3a4) {
    verdictStatus = 'locked';
    verdictText =
      spacingHours > 0
        ? isEn
          ? `❌ ${spacingHours}h gap FAILS! Gut CYP3A4 locked 72h`
          : `❌ 错峰 ${spacingHours}h 无效！肠道 CYP3A4 锁死达 72h`
        : isEn
          ? '⛔ CYP3A4 Locked 72h: spacing juice & pills fails!'
          : '⛔ 西柚锁死 CYP3A4 达 72h：早晚错峰依然中毒';
  } else if (hasCyp2c19) {
    verdictStatus = 'locked';
    verdictText = isEn
      ? '❌ Spacing fails! CYP2C19 stays blocked (switch PPI)'
      : '❌ 错峰无效！CYP2C19 持续受抑，须换雷贝拉唑/泮托拉唑';
  } else if (hasResolvedSpacing) {
    verdictStatus = 'resolved';
    verdictText = isEn
      ? `✓ Spaced ${spacingHours}h (≥2h): Adsorption/Chelation Resolved!`
      : `✓ 已错峰 ${spacingHours}h (≥2h)：物理吸附/钙镁螯合已解除！`;
  } else if (hasSpacingTrap) {
    verdictStatus = 'caution';
    verdictText = isEn
      ? `⏳ Absorbed by clay/ions at ${spacingHours}h — drag ≥2.0h to unlock!`
      : `⏳ 间隔 ${spacingHours}h 药物被吸附/螯合失效 — 拖至 ≥2.0h 解锁！`;
  } else if (apapDailyMg >= apapThresholds.redlineMg) {
    verdictStatus = 'locked';
    verdictText = isEn
      ? `⛔ Peak shifts, but 24h APAP (${apapDailyMg}mg) > ${apapThresholds.redlineMg}mg redline!`
      : `⛔ 错峰仅压低单次洪峰，24h总肝负荷(${apapDailyMg}mg)仍超红线！`;
  } else if (apapSourceCount >= 2) {
    verdictStatus = 'caution';
    verdictText =
      spacingHours >= 4
        ? isEn
          ? `🟡 Peaks staggered by ${spacingHours}h (still prune extra APAP boxes)`
          : `🟡 血药峰值已错开 ${spacingHours}h（仍建议撤下多余退烧药）`
        : isEn
          ? '🟠 Simultaneous APAP peaks superpose — drag slider or prune'
          : '🟠 多盒同吞血药洪峰叠加 — 拖动错峰或一键撤下重复药';
  }

  // Sample 97 points across 0..24h (step 0.25h)
  const points = [];
  const doseMarkers = [];
  let mode = 'exposure';
  let unit = '%';
  let ceilingValue = 100;
  let ceilingLabel = isEn ? 'Safety Ceiling' : '安全警戒线';

  if (apapSourceCount > 0) {
    mode = 'apap';
    unit = 'mg';
    ceilingValue = apapThresholds.maxSingleMg;
    ceilingLabel = isEn
      ? `Toxic Peak ${ceilingValue}mg`
      : `单次肝毒警戒峰 ${ceilingValue}mg`;

    const apapBucket = moleculeBucketMap.get('apap');
    apapBucket.sourceItems.forEach((src, idx) => {
      const interval = 24 / Math.max(1, src.dailyDoses);
      const offset = 1.5 + idx * spacingHours;
      for (let d = 0; d < src.dailyDoses; d++) {
        const tDose = offset + d * interval;
        if (tDose < 23.5) {
          doseMarkers.push({ hour: round1(tDose), label: src.itemName, amount: src.singleAmount });
        }
      }
    });

    for (let step = 0; step <= 96; step++) {
      const t = step * 0.25;
      let conc = 0;
      apapBucket.sourceItems.forEach((src, idx) => {
        const interval = 24 / Math.max(1, src.dailyDoses);
        const offset = 1.5 + idx * spacingHours;
        for (let d = 0; d < src.dailyDoses; d++) {
          const tDose = offset + d * interval;
          conc += src.singleAmount * oralPkWave(t - tDose, 1.65, 0.3);
        }
      });
      if (moleculeBucketMap.has('ethanol')) conc *= 1.25; // CYP2E1 NAPQI amplification visual weight
      points.push({ t, v: round1(conc) });
    }
  } else if (hasSpacingTrap || hasResolvedSpacing) {
    mode = 'absorption';
    unit = '%';
    ceilingValue = 65;
    ceilingLabel = isEn ? 'Min Effective Conc 65%' : '最低有效血药线 65%';
    const bioFactor = spacingHours >= 2.0 ? 1.0 : 0.22 + 0.78 * Math.pow(spacingHours / 2.0, 2);
    const tAntibiotic = 2.0;
    const tAdsorbent = round1(2.0 + spacingHours);
    doseMarkers.push({ hour: tAntibiotic, label: isEn ? 'Target Med' : '主药服用' });
    doseMarkers.push({ hour: Math.min(23.5, tAdsorbent), label: isEn ? 'Clay/Ca²⁺' : '蒙脱石/钙奶' });

    for (let step = 0; step <= 96; step++) {
      const t = step * 0.25;
      const v = 100 * bioFactor * (oralPkWave(t - tAntibiotic, 1.5, 0.22) + 0.45 * oralPkWave(t - (tAntibiotic + 12), 1.5, 0.22));
      points.push({ t, v: round1(Math.min(115, v)) });
    }
  } else if (hasDisulfiram || hasCyp3a4 || hasCyp2c19) {
    mode = 'enzyme_lock';
    unit = '%';
    ceilingValue = 80;
    ceilingLabel = isEn ? 'Enzyme Lock Danger Zone' : '代谢酶锁死中毒红线';
    const tTrigger = Math.min(22, 2.0 + spacingHours);
    doseMarkers.push({ hour: 1.5, label: isEn ? 'Enzyme Blocker' : '酶抑制剂' });
    doseMarkers.push({ hour: round1(tTrigger), label: isEn ? 'Trigger Intake' : '触发物摄入' });

    for (let step = 0; step <= 96; step++) {
      const t = step * 0.25;
      const baseLock = t >= 1.5 ? 76 : 10;
      const surge = 68 * oralPkWave(t - tTrigger, 2.0, 0.24);
      points.push({ t, v: round1(Math.min(148, baseLock + surge)) });
    }
  } else {
    mode = 'exposure';
    unit = '%';
    ceilingValue = 100;
    ceilingLabel = isEn ? 'Combined Peak Ceiling' : '复合血药警戒线';

    selectedItems.forEach((entry, idx) => {
      const offset = 1.5 + idx * spacingHours;
      if (offset < 23.5) doseMarkers.push({ hour: round1(offset), label: entry.item.name });
    });

    for (let step = 0; step <= 96; step++) {
      const t = step * 0.25;
      let v = 0;
      selectedItems.forEach((entry, idx) => {
        const interval = 24 / Math.max(1, entry.dailyDoses);
        const offset = 1.5 + idx * spacingHours;
        const itemWeight = entry.item.ingredients.length > 0 ? 46 : 8;
        for (let d = 0; d < entry.dailyDoses; d++) {
          v += itemWeight * oralPkWave(t - (offset + d * interval), 1.5, 0.28);
        }
      });
      points.push({ t, v: round1(v) });
    }
  }

  const peakValue = points.reduce((mx, p) => Math.max(mx, p.v), 0);

  return {
    spacingHours,
    mode,
    unit,
    verdictStatus,
    verdictText,
    resolvedCount: resolvedSpacingConflicts.length,
    resolvedRules: resolvedSpacingConflicts,
    curve24h: {
      points,
      peakValue,
      ceilingValue,
      ceilingLabel,
      unit,
      doseMarkers
    }
  };
}

/**
 * Prunes duplicate sources of a specific molecule down to the single cleanest item.
 */
export function pruneMoleculeDuplicates(trayInput = [], moleculeId) {
  const list = normalizeTrayInput(trayInput);
  const matching = list.filter((e) =>
    e.item.ingredients.some((i) => i.moleculeId === moleculeId)
  );
  if (matching.length <= 1) {
    return list.map(({ id, dailyDoses }) => ({ id, dailyDoses }));
  }

  // Prefer single-ingredient non-hidden western medicine if available
  const sortedKeep = [...matching].sort((a, b) => {
    const aSingle = a.item.ingredients.length === 1 ? 0 : 1;
    const bSingle = b.item.ingredients.length === 1 ? 0 : 1;
    if (aSingle !== bSingle) return aSingle - bSingle;
    return (a.item.isTcmWithWestern ? 1 : 0) - (b.item.isTcmWithWestern ? 1 : 0);
  });

  const keepId = sortedKeep[0].id;
  const removeSet = new Set(matching.map((m) => m.id).filter((id) => id !== keepId));

  return list
    .filter((e) => !removeSet.has(e.id))
    .map(({ id, dailyDoses }) => ({ id, dailyDoses }));
}

/**
 * 1-Click Smart Conflict Resolver (`⚡ 一键撤下冲突药`):
 * Swaps alcohol tinctures to alcohol-free oral liquid, drops acute diet triggers,
 * prunes duplicate molecule boxes to 1 targeted medicine, and sets 2.5h spacing for clay.
 */
export function computeAutoFixTray(trayInput = [], options = {}) {
  let list = normalizeTrayInput(trayInput, options);
  if (list.length === 0) return { tray: [], spacingHours: 0 };

  // 1. Safe alcohol-tincture swaps
  const hasAldhOrApap = list.some((e) =>
    e.item.ingredients.some(
      (i) => i.moleculeId === 'cephalosporin' || i.moleculeId === 'nitroimidazole' || i.moleculeId === 'apap'
    )
  );
  if (hasAldhOrApap) {
    list = list.map((entry) => {
      if (entry.id === 'huoxiang-water' || entry.id === 'shidishui') {
        const safeMed = ITEM_MAP.get('huoxiang-oral');
        return { id: 'huoxiang-oral', item: safeMed, dailyDoses: safeMed.defaultDailyDoses };
      }
      return entry;
    });
  }

  // Deduplicate IDs after swap
  const seenAfterSwap = new Set();
  list = list.filter((e) => {
    if (seenAfterSwap.has(e.id)) return false;
    seenAfterSwap.add(e.id);
    return true;
  });

  // 2. Drop dietary triggers when paired with other medications
  if (list.length >= 2) {
    const dietTriggers = new Set(['alcohol-drink', 'alcohol-food', 'grapefruit', 'coffee-tea', 'milk-calcium']);
    const nonDiet = list.filter((e) => !dietTriggers.has(e.id));
    if (nonDiet.length > 0) list = nonDiet;
  }

  // 3. Protect high-alert chronic anchors (Clopidogrel, Warfarin, Antihypertensives)
  const hasId = (id) => list.some((e) => e.id === id);
  const hasMol = (mId) => list.some((e) => e.item.ingredients.some((i) => i.moleculeId === mId));

  if (hasMol('clopidogrel')) {
    list = list.filter(
      (e) => !e.item.ingredients.some((i) => i.moleculeId === 'omeprazole_ppi' || i.moleculeId === 'nsaid')
    );
  }
  if (hasMol('warfarin')) {
    list = list.filter(
      (e) =>
        !e.item.ingredients.some(
          (i) => i.moleculeId === 'nsaid' || i.moleculeId === 'nitroimidazole' || i.moleculeId === 'macrolide'
        )
    );
  }
  if (hasMol('mucolytic')) {
    list = list.filter(
      (e) =>
        !e.item.ingredients.some(
          (i) => i.moleculeId === 'dextromethorphan' || i.moleculeId === 'opioid_antitussive'
        ) || e.item.ingredients.some((i) => i.moleculeId === 'mucolytic')
    );
  }

  // 4. Prune duplicate molecule overlaps down to 1 cleanest medicine
  let simpleTray = list.map(({ id, dailyDoses }) => ({ id, dailyDoses }));
  for (const molId of [
    'apap',
    'nsaid',
    'glibenclamide',
    'chlorpheniramine',
    'diphenhydramine',
    'pseudoephedrine',
    'dextromethorphan',
    'amantadine',
    'herbal_clearing'
  ]) {
    simpleTray = pruneMoleculeDuplicates(simpleTray, molId);
  }

  // Cross-class deduplication: APAP + NSAID co-dosing, multiple antihistamines, or pseudoephedrine + ephedra
  list = normalizeTrayInput(simpleTray);
  if (
    list.some((e) => e.item.ingredients.some((i) => i.moleculeId === 'apap')) &&
    list.some((e) => e.item.ingredients.some((i) => i.moleculeId === 'nsaid'))
  ) {
    // Keep pure single-agent fever/pain item
    const keepFirst = list[0].id;
    list = list.filter(
      (e) => e.id === keepFirst || !e.item.ingredients.some((i) => i.moleculeId === 'apap' || i.moleculeId === 'nsaid')
    );
  }

  const antihistamineItems = list.filter((e) =>
    e.item.ingredients.some((i) => MOLECULES[i.moleculeId]?.isAntihistamine)
  );
  if (antihistamineItems.length >= 2) {
    const keepAh = antihistamineItems[0].id;
    const dropAh = new Set(antihistamineItems.slice(1).map((x) => x.id));
    list = list.filter((e) => e.id === keepAh || !dropAh.has(e.id));
  }

  const pressorItems = list.filter((e) =>
    e.item.ingredients.some((i) => MOLECULES[i.moleculeId]?.isSympathomimetic)
  );
  if (pressorItems.length >= 2) {
    const dropPr = new Set(pressorItems.slice(1).map((x) => x.id));
    list = list.filter((e) => !dropPr.has(e.id));
  }

  // 5. Clamp doses & auto-space montmorillonite clay by 2.5h
  const nextSpacing =
    list.length >= 2 && list.some((e) => e.item.ingredients.some((i) => i.moleculeId === 'montmorillonite'))
      ? 2.5
      : Number(options.spacingHours) || 0;

  const finalTray = list.map(({ id, item, dailyDoses }) => ({
    id,
    dailyDoses: Math.min(dailyDoses, item.maxRecommendedDailyDoses || 3)
  }));

  return {
    tray: finalTray,
    spacingHours: nextSpacing
  };
}
