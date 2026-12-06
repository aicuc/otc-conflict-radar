/**
 * BianYao (辨药) — Toxicology & Bipartite Medication Overlap Engine
 * Pure zero-dependency ES Module usable in Browser, Web Component & Node.js.
 */

import { CATEGORIES, MOLECULES } from './molecules.js';
import { MEDICATION_ITEMS } from './medications.js';
import {
  CONFLICT_RULES,
  TRAGEDY_PRESETS,
  QUIZ_QUESTIONS,
  DEFAULT_BOOKMARKED_CABINET
} from './rules-and-presets.js';

export {
  CATEGORIES,
  MOLECULES,
  MEDICATION_ITEMS,
  CONFLICT_RULES,
  TRAGEDY_PRESETS,
  QUIZ_QUESTIONS,
  DEFAULT_BOOKMARKED_CABINET
};

const ITEM_MAP = new Map(MEDICATION_ITEMS.map((item) => [item.id, item]));

export function getMedicationById(id) {
  return ITEM_MAP.get(id) || null;
}

export function getMoleculeById(id) {
  return MOLECULES[id] || null;
}

export const POPULATION_PROFILES = {
  adult: {
    id: 'adult',
    label: '成人标准',
    subtitle: '健康成人肝脏代谢基准 (保守警戒 2000mg/d · 严禁超 4000mg/d)',
    getApapThresholds() {
      return { cautionMg: 2000, redlineMg: 4000, maxSingleMg: 1000 };
    }
  },
  liver_sensitive: {
    id: 'liver_sensitive',
    label: '饮酒史 / 肝功弱 / 高龄',
    subtitle: '慢性饮酒、脂肪肝/肝炎史、营养不良或高龄长辈 (日上限收紧至 2000mg/d)',
    getApapThresholds() {
      return { cautionMg: 1000, redlineMg: 2000, maxSingleMg: 650 };
    }
  },
  child: {
    id: 'child',
    label: '儿童按体重估算',
    subtitle: '儿科安全红线：单次 ≤15mg/kg，24h 累计 ≤60mg/kg (封顶 2000mg)',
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
 * Normalize tray input from string IDs or `{ id, dailyDoses }` entries.
 */
export function normalizeTrayInput(trayInput = [], options = {}) {
  if (!Array.isArray(trayInput)) return [];
  const dosesById = options.dosesById || {};
  const seen = new Set();
  const normalized = [];

  for (const entry of trayInput) {
    const id = typeof entry === 'string' ? entry : entry?.id;
    if (!id || seen.has(id)) continue;
    const item = ITEM_MAP.get(id);
    if (!item) continue;
    seen.add(id);

    const rawDoses =
      (typeof entry === 'object' && entry !== null && entry.dailyDoses != null
        ? entry.dailyDoses
        : dosesById[id]) ?? item.defaultDailyDoses ?? 1;

    const dailyDoses = Math.max(1, Math.min(8, Math.round(Number(rawDoses) || 1)));
    normalized.push({ id: item.id, item, dailyDoses });
  }

  return normalized;
}

/**
 * Core Clinical Evaluation Engine:
 * Computes extracted molecule nodes, bipartite links, duplicate ingredient overlaps,
 * cross-molecule contraindications, hidden western TCM alerts, and 4 cumulative toxicology gauges.
 */
export function evaluateMedicationTray(trayInput = [], options = {}) {
  const populationKey = POPULATION_PROFILES[options.population] ? options.population : 'adult';
  const profile = POPULATION_PROFILES[populationKey];
  const childWeightKg = Math.max(5, Math.min(60, Number(options.childWeightKg) || 20));
  const apapThresholds = profile.getApapThresholds(childWeightKg);

  const selectedItems = normalizeTrayInput(trayInput, options);

  // 1. Extract molecules & build Drug -> Molecule edges
  const moleculeBucketMap = new Map();
  const bipartiteEdges = [];

  for (const { item, dailyDoses } of selectedItems) {
    for (const ing of item.ingredients) {
      const mol = MOLECULES[ing.moleculeId];
      if (!mol) continue;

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
        isHiddenWesternEdge: Boolean(item.isTcmWithWestern && mol.isWesternChemical),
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
          badge: isOverRedline ? '⛔ APAP 重复超标·肝损伤红线' : '🟠 对乙酰氨基酚重复叠加',
          title: `${bucket.sourceItems.length} 盒药物重复含「对乙酰氨基酚 (APAP)」`,
          involvedItemIds: bucket.sourceItems.map((s) => s.itemId),
          involvedItemNames: bucket.sourceItems.map((s) => s.itemName),
          singleTotal: bucket.singleDoseTotal,
          dailyTotal: bucket.dailyDoseTotal,
          unit: bucket.unit,
          mechanism: `当前同服盘中有 ${bucket.sourceItems.length} 种药均含对乙酰氨基酚：单次同吞即达 ${bucket.singleDoseTotal} mg，按所选频次24小时累计达 ${bucket.dailyDoseTotal} mg（${profile.label}红线 ${apapThresholds.redlineMg} mg/d，警戒线 ${apapThresholds.cautionMg} mg/d）。`,
          safeAction: '请只保留其中 1 种退烧/感冒药（高热优选单一成分泰诺林或必理通），立即撤下其余含“氨酚”字样或含隐形西药的中成药！'
        });
      } else if (mol.id !== 'herbal_clearing' && mol.id !== 'nsaid' && mol.id !== 'glibenclamide') {
        // Note: nsaid, glibenclamide, herbal_clearing have dedicated detailed CONFLICT_RULES;
        // still mark their molecule bucket severity and generate crystal-clear duplicate breakdown for others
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
          badge: sev === 'high' ? '🟠 相同西药成分重复过量' : '🟡 同类成分叠加预警',
          title: `${bucket.sourceItems.length} 种药饮重复叠加「${mol.name}」`,
          involvedItemIds: bucket.sourceItems.map((s) => s.itemId),
          involvedItemNames: bucket.sourceItems.map((s) => s.itemName),
          singleTotal: bucket.singleDoseTotal,
          dailyTotal: bucket.dailyDoseTotal,
          unit: bucket.unit,
          mechanism: `${mol.summary} 当前多盒累加单次达 ${bucket.singleDoseTotal}${bucket.unit}，单日达 ${bucket.dailyDoseTotal}${bucket.unit}${mol.maxDailyMg ? `（常规成人单日上限 ${mol.maxDailyMg}${bucket.unit}）` : ''}。`,
          safeAction: `避免同时服用多种含「${mol.shortName}」的复方制剂，保留对症单一药物即可。`
        });
      }
    } else if (bucket.moleculeId === 'apap') {
      // Even a single APAP item at excessive dailyDoses (e.g. 4x 650mg = 2600mg or child overdose)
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
          badge: '⛔ 单药超量·肝毒性红线',
          title: `对乙酰氨基酚剂量突破「${profile.label}」安全红线`,
          involvedItemIds: bucket.sourceItems.map((s) => s.itemId),
          involvedItemNames: bucket.sourceItems.map((s) => s.itemName),
          singleTotal: bucket.singleDoseTotal,
          dailyTotal: bucket.dailyDoseTotal,
          unit: 'mg',
          mechanism: `当前对乙酰氨基酚单次 ${bucket.singleDoseTotal} mg（上限 ${apapThresholds.maxSingleMg} mg）、24h累计 ${bucket.dailyDoseTotal} mg（红线 ${apapThresholds.redlineMg} mg）。`,
          safeAction: populationKey === 'child'
            ? '儿童严禁直接掰服成人高剂量片剂，请换用儿童混悬液并严格按 10–15 mg/kg 体重核定单次剂量！'
            : '请严格下调每日服药频次，遵循说明书每 6–8 小时一次且不超日极限量！'
        });
      } else if (bucket.dailyDoseTotal >= apapThresholds.cautionMg) {
        bucket.severity = maxSeverity(bucket.severity, 'moderate');
      }
    }
  }

  // 3. Evaluate cross-molecule & class interaction CONFLICT_RULES
  const ruleConflicts = [];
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

    // Collect distinct item pairs that satisfy (item1 has molA, item2 has molB)
    const matchedItemIds = new Set();
    const matchedMolPairs = [];

    for (const bA of bucketsA) {
      for (const bB of bucketsB) {
        for (const srcA of bA.sourceItems) {
          for (const srcB of bB.sourceItems) {
            if (rule.requiresDistinctItems !== false && srcA.itemId === srcB.itemId) {
              continue;
            }
            // Special check: avoid self-duplicate rules redundantly firing if already covered unless intended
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

    // Upgrade molecule severities & record bridges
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
          label: rule.shortArcLabel
        });
      }
    }

    const involvedIds = Array.from(matchedItemIds);
    const involvedNames = involvedIds
      .map((id) => ITEM_MAP.get(id)?.name)
      .filter(Boolean);

    let activeSwap = null;
    if (
      rule.swapSuggestion &&
      selectedItemIdSet.has(rule.swapSuggestion.fromItemId) &&
      !selectedItemIdSet.has(rule.swapSuggestion.toItemId)
    ) {
      activeSwap = rule.swapSuggestion;
    }

    ruleConflicts.push({
      id: rule.id,
      type: 'interaction',
      severity: rule.severity,
      badge: rule.badge,
      title: rule.title,
      shortArcLabel: rule.shortArcLabel,
      involvedItemIds: involvedIds,
      involvedItemNames: involvedNames,
      mechanism: rule.mechanism,
      symptoms: rule.symptoms,
      safeAction: rule.safeAction,
      swapSuggestion: activeSwap
    });
  }

  // Also check Warfarin + High-Dose APAP (>= 2000mg/d) interaction!
  const warfarinBucket = moleculeBucketMap.get('warfarin');
  const apapBucket = moleculeBucketMap.get('apap');
  if (warfarinBucket && apapBucket && apapBucket.dailyDoseTotal >= 2000) {
    warfarinBucket.severity = maxSeverity(warfarinBucket.severity, 'high');
    apapBucket.severity = maxSeverity(apapBucket.severity, 'high');
    contraindicatedBridges.push({
      id: 'warfarin-apap-inr',
      ruleId: 'warfarin-apap-inr',
      fromMoleculeId: 'warfarin',
      toMoleculeId: 'apap',
      severity: 'high',
      label: '⚠️ 升高INR出血风险'
    });
    ruleConflicts.push({
      id: 'warfarin-apap-inr',
      type: 'interaction',
      severity: 'high',
      badge: '🟠 华法林 INR 升高预警',
      title: '华法林 × 每日 ≥2000mg 对乙酰氨基酚：增强抗凝出血效应',
      shortArcLabel: '⚠️ 升高INR出血风险',
      involvedItemIds: [
        ...warfarinBucket.sourceItems.map((s) => s.itemId),
        ...apapBucket.sourceItems.map((s) => s.itemId)
      ],
      involvedItemNames: [
        ...warfarinBucket.sourceItems.map((s) => s.itemName),
        ...apapBucket.sourceItems.map((s) => s.itemName)
      ],
      mechanism: '对乙酰氨基酚虽比布洛芬相对安全，但每日剂量达 2000mg 以上连用数日时，其代谢物可干扰维生素 K 循环，显著推高华法林患者 INR。',
      symptoms: '牙龈渗血、鼻出血、皮下瘀斑。',
      safeAction: '服华法林患者短期退烧应采用最低有效剂量对乙酰氨基酚（尽量 <1500mg/d）并监测 INR。',
      swapSuggestion: null
    });
  }

  // Sync edge severities from target molecule severities
  for (const edge of bipartiteEdges) {
    const targetMol = moleculeBucketMap.get(edge.toMoleculeId);
    if (targetMol) {
      edge.severity = targetMol.severity;
    }
  }

  // 4. Hidden Western Ingredient Spotlight (`中成药隐形西药透视` & deceptive compound reveal)
  const hiddenWesternItems = selectedItems
    .filter(({ item }) => item.isTcmWithWestern || item.hasHiddenWestern)
    .map(({ item, dailyDoses }) => ({
      id: item.id,
      name: item.name,
      genericName: item.genericName,
      isTcmWithWestern: item.isTcmWithWestern,
      badge: item.isTcmWithWestern ? '⚠️ 中成药含西药' : '🔍 复方底牌拆解',
      herbalFacade: item.herbalFacade,
      revealText: item.hiddenWesternReveal,
      dailyDoses,
      westernIngredients: item.ingredients
        .filter((ing) => MOLECULES[ing.moleculeId]?.isWesternChemical || ing.moleculeId === 'ethanol' || ing.moleculeId === 'furanocoumarin')
        .map((ing) => ({
          moleculeId: ing.moleculeId,
          moleculeName: MOLECULES[ing.moleculeId]?.name || ing.moleculeId,
          singleAmount: ing.amount,
          dailyAmount: round1(ing.amount * dailyDoses),
          unit: ing.unit,
          label: ing.label
        }))
    }));

  // 5. Pediatric Safety Alerts when population === 'child'
  const pediatricAlerts = [];
  if (populationKey === 'child') {
    for (const { item } of selectedItems) {
      if (item.pediatricAlert) {
        const isHardBan = /禁用|严禁/.test(item.pediatricAlert);
        pediatricAlerts.push({
          itemId: item.id,
          itemName: item.name,
          severity: isHardBan ? 'critical' : 'high',
          message: item.pediatricAlert
        });
      }
    }
  }

  // 6. Compute the 4 Live Cumulative Safety Gauges
  // Gauge 1: APAP Liver Load
  const apapSingleMg = apapBucket ? apapBucket.singleDoseTotal : 0;
  const apapDailyMg = apapBucket ? apapBucket.dailyDoseTotal : 0;
  const apapSourceCount = apapBucket ? apapBucket.sourceItems.length : 0;
  const hasEthanol = moleculeBucketMap.has('ethanol');
  const hasEthanolSynergy = apapSourceCount > 0 && hasEthanol;

  let apapStatus = 'safe';
  let apapStatusLabel = apapDailyMg === 0 ? '0 mg · 未检出' : '安全区间内';
  if (
    apapDailyMg >= apapThresholds.redlineMg ||
    apapSingleMg > apapThresholds.maxSingleMg ||
    hasEthanolSynergy
  ) {
    apapStatus = 'danger';
    apapStatusLabel = hasEthanolSynergy
      ? '⛔ 混酒高危肝毒性'
      : apapDailyMg >= apapThresholds.redlineMg
        ? '⛔ 突破肝衰竭红线!'
        : '⛔ 单次超 1000mg 上限!';
  } else if (apapDailyMg >= apapThresholds.cautionMg || apapSourceCount >= 2) {
    apapStatus = 'caution';
    apapStatusLabel = apapSourceCount >= 2 ? '🟠 多药重复含APAP' : '🟠 超肝脏保守警戒线';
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
    populationLabel: profile.label,
    breakdown: apapBucket ? apapBucket.sourceItems : []
  };

  // Gauge 2: Drowsiness & Drugged-Driving Risk Index (0..100)
  let sedationScore = 0;
  let antihistamineSourceCount = 0;
  const sedationContributors = [];

  for (const bucket of moleculeBucketMap.values()) {
    const w = bucket.molecule.sedationWeight || 0;
    if (w > 0) {
      const sourceMultiplier = 1 + (bucket.sourceItems.length - 1) * 0.65;
      const contrib = Math.round(w * sourceMultiplier);
      sedationScore += contrib;
      if (bucket.molecule.isAntihistamine) {
        antihistamineSourceCount += bucket.sourceItems.length;
      }
      sedationContributors.push({
        moleculeId: bucket.moleculeId,
        moleculeName: bucket.molecule.shortName,
        itemNames: bucket.sourceItems.map((s) => s.itemName)
      });
    }
  }
  if (sedationContributors.length >= 2) {
    sedationScore += 14; // Central CNS depression synergy bonus
  }
  sedationScore = Math.min(100, sedationScore);

  let drowsinessStatus = 'safe';
  let drowsinessLabel = '清醒 · 无镇静成分';
  if (sedationScore >= 70) {
    drowsinessStatus = 'danger';
    drowsinessLabel = '⛔ 重度嗜睡 · 绝对禁驾';
  } else if (sedationScore >= 35) {
    drowsinessStatus = 'high';
    drowsinessLabel = '🟠 明显困倦 · 严禁驾车';
  } else if (sedationScore > 0) {
    drowsinessStatus = 'caution';
    drowsinessLabel = '🟡 轻度乏力 · 谨慎驾驶';
  }

  const drowsinessGauge = {
    score: sedationScore,
    status: drowsinessStatus,
    statusLabel: drowsinessLabel,
    drivingBan: sedationScore >= 35,
    antihistamineCount: antihistamineSourceCount,
    contributors: sedationContributors
  };

  // Gauge 3: GI Mucosal Bleeding Risk Index (0..100)
  const nsaidBucket = moleculeBucketMap.get('nsaid');
  const nsaidCount = nsaidBucket ? nsaidBucket.sourceItems.length : 0;
  let giScore = 0;
  const giContributors = [];

  for (const bucket of moleculeBucketMap.values()) {
    const w = bucket.molecule.giRiskWeight || 0;
    if (w > 0) {
      const mult = bucket.moleculeId === 'nsaid' && nsaidCount >= 2 ? nsaidCount * 1.35 : 1;
      giScore += Math.round(w * mult);
      giContributors.push({
        moleculeId: bucket.moleculeId,
        moleculeName: bucket.molecule.shortName,
        itemNames: bucket.sourceItems.map((s) => s.itemName)
      });
    } else if (w < 0 && giScore > 0) {
      // PPI partial gastroprotection (note: does NOT make double NSAID safe!)
      giScore = Math.max(15, giScore + w);
    }
  }
  if (nsaidCount >= 1 && (hasEthanol || moleculeBucketMap.has('warfarin') || moleculeBucketMap.has('clopidogrel'))) {
    giScore += 25;
  }
  giScore = Math.max(0, Math.min(100, giScore));

  let giStatus = 'safe';
  let giLabel = '低风险 · 黏膜平稳';
  if (giScore >= 75 || nsaidCount >= 2) {
    giStatus = 'danger';
    giLabel = nsaidCount >= 2 ? `⛔ ${nsaidCount}重NSAIDs · 胃出血高危` : '⛔ 消化道大出血高危';
  } else if (giScore >= 40) {
    giStatus = 'high';
    giLabel = '🟠 胃黏膜刺激 · 宜餐后';
  } else if (giScore >= 15) {
    giStatus = 'caution';
    giLabel = '🟡 轻度胃肠刺激';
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
  if (hasDisulfiram) activeRedlineFlags.push('⚡ 双硫仑样休克红线');
  if (hasHypoglycemia) activeRedlineFlags.push('⚡ 隐形降糖药昏迷红线');
  if (hasCypLock) activeRedlineFlags.push('⚡ 代谢酶锁死中毒/失效');
  if (hasCardioPressor) activeRedlineFlags.push('⚠️ 交感升压/拮抗降压');
  if (hasSpacingTrap) activeRedlineFlags.push('⏳ 吸附/螯合需隔2h');
  if (moleculeBucketMap.has('cephalosporin') || moleculeBucketMap.has('nitroimidazole')) {
    if (!hasDisulfiram) activeRedlineFlags.push('🛡️ 含禁酒药(7天内忌醇)');
  }

  let redlineStatus = 'safe';
  let redlineStatusLabel = '未触发急性禁忌红线';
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

  // Combine & sort all conflicts by severity descending
  const allConflicts = [...ruleConflicts, ...duplicateConflicts].sort(
    (a, b) => (SEVERITY_RANK[b.severity] || 0) - (SEVERITY_RANK[a.severity] || 0)
  );

  // Overall triage assessment
  let overallLevel = 'safe';
  for (const c of allConflicts) {
    overallLevel = maxSeverity(overallLevel, c.severity);
  }
  if (pediatricAlerts.some((p) => p.severity === 'critical')) {
    overallLevel = maxSeverity(overallLevel, 'critical');
  } else if (pediatricAlerts.length > 0) {
    overallLevel = maxSeverity(overallLevel, 'high');
  }

  const TRIAGE_META = {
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

  return {
    population: {
      id: populationKey,
      label: profile.label,
      subtitle: profile.subtitle,
      childWeightKg: populationKey === 'child' ? childWeightKg : null,
      apapThresholds
    },
    selectedItems: selectedItems.map(({ id, item, dailyDoses }) => ({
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
    })),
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

/**
 * Generates customized household cabinet warning summary for the downloadable
 * "我家药箱混吃警示贴" (PNG/SVG elder-friendly fridge/box poster).
 */
export function buildCabinetPosterSummary(bookmarkedIds = []) {
  const ids = bookmarkedIds.length > 0 ? bookmarkedIds : DEFAULT_BOOKMARKED_CABINET;
  const items = ids.map((id) => ITEM_MAP.get(id)).filter(Boolean);

  const apapItems = items.filter((it) => it.ingredients.some((i) => i.moleculeId === 'apap'));
  const nsaidItems = items.filter((it) => it.ingredients.some((i) => i.moleculeId === 'nsaid'));
  const hiddenWesternItems = items.filter((it) => it.isTcmWithWestern || it.hasHiddenWestern);
  const alcoholBanItems = items.filter((it) =>
    it.ingredients.some((i) => i.moleculeId === 'cephalosporin' || i.moleculeId === 'nitroimidazole')
  );
  const ethanolContainingItems = items.filter((it) =>
    it.ingredients.some((i) => i.moleculeId === 'ethanol')
  );
  const sedatingItems = items.filter((it) =>
    it.ingredients.some((i) => MOLECULES[i.moleculeId]?.sedationWeight >= 20)
  );
  const spacingItems = items.filter((it) =>
    it.ingredients.some(
      (i) =>
        i.moleculeId === 'montmorillonite' ||
        i.moleculeId === 'fluoroquinolone' ||
        i.moleculeId === 'tetracycline'
    )
  );
  const chronicCypItems = items.filter((it) =>
    it.ingredients.some(
      (i) =>
        i.moleculeId === 'statin_cyp3a4' ||
        i.moleculeId === 'ccb_cyp3a4' ||
        i.moleculeId === 'clopidogrel' ||
        i.moleculeId === 'warfarin'
    )
  );

  return {
    totalCount: items.length,
    items,
    apapItems,
    nsaidItems,
    hiddenWesternItems,
    alcoholBanItems,
    ethanolContainingItems,
    sedatingItems,
    spacingItems,
    chronicCypItems
  };
}
