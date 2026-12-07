/**
 * BianYao (辨药) — Full Bilingual Localization & International OTC Brand Mapping (`zh` / `en`)
 * Powers live `?lang=en` / `?lang=zh` UI switching, international brand search, and English clinical reports.
 */

export const UI_TEXT = {
  zh: {
    brandTitle: '辨药 BianYao',
    brandSubCn: '· 家庭药箱「混吃冲突 & 中成药隐形西药」视觉化雷达',
    brandSubEn: 'Interactive Household OTC Overlap, Hidden Ingredient & APAP Dose Conflict Radar',
    popAdult: '成人标准',
    popLiver: '饮酒史/肝功弱',
    popChild: '儿童体重',
    childWeightPrefix: '儿童',
    btnShare: '🔗 分享链接',
    btnAddMed: '➕ 补充药品',
    btnPoster: '🏷️ 药箱警示贴',
    btnQuiz: '💊 避坑测验',
    btnNightOn: '🌙 夜间护眼',
    btnNightOff: '☀️ 日间药房',
    btnLang: '🌐 EN',
    btnStar: '⭐ Star',
    cabinetHeader: '🗄️ 药箱 (点选或拖拽入雷达)',
    cabinetSearchPlaceholder: '搜药名/成分：999、Tylenol、头孢、西柚…',
    countUnit: '款',
    bookmarkTab: '★ 常备',
    presetsLabel: '🔥 踩雷场景：',
    emptyTrayHint: '拖拽或点击左侧药块入盘 (0/6)',
    xrayOn: '🔬 底牌: 开',
    xrayOff: '🔬 底牌: 关',
    saveTrayToCabinet: '⭐ 存药箱',
    clearTray: '清空',
    selectInTray: '✓',
    selectAdd: '+',
    autoFixAllBtn: '⚡ 一键撤下冲突药',
    pruneDuplicateBtn: '⚡ 撤下多余来源',
    set2hSpacingBtn: '⏱️ 调至 2.5h 错峰解除',
    detailsToggle: '📖 药理详情',
    dropZonePrompt: '🧲 松手投入雷达拆解成分',
    resetNodesBtn: '↺ 复位节点',
    lockedSpotlightTag: '🎯 已锁定靶点 (再点取消)',
    spacingTitle: '⏱️ 错峰间隔模拟',
    spacingZeroTag: '0h 同吞',
    shortDisclaimerSummary: '⚕️ 药学声明 (NMPA/FDA说明书参考 · 非处方建议)',
    toastAutoFixed: '⚡ 已自动精简重复与禁忌冲突项！',
    toastPrunedMol: '⚡ 已撤下该成分多余叠加来源！',
    radarLeftCol: '今日同服药盒',
    radarRightCol: '拆解活性分子靶点',
    radarEmptySeal: '辨药 · 双部药理雷达待命',
    radarEmptyDesc: '请从左侧家庭药箱点选 <strong>1–6 种</strong> 准备同服的药物/食物，或一键加载高频踩雷现场：',
    dosesPerDaySuffix: 'x/日',
    perDayUnitSuffix: '/日',
    sourcesDetectedSuffix: '源检出',
    boxesStackedSuffix: '盒叠加',
    hiddenPillPrefix: '⚠️ 隐形西药: ',
    compoundPillPrefix: '🔬 实含: ',
    singleDosePrefix: '单次',
    gaugeApapTitle: '🧪 对乙酰氨基酚 (APAP) 肝负荷',
    gaugeApapFoot: (pop, n) => `基准: ${pop} · 检出 ${n} 个APAP源`,
    gaugeApapSub: (single, red) => `单次 ${single}mg / 红线 ${red}mg`,
    gaugeDrowsyTitle: '🚗 嗜睡与药驾风险指数',
    gaugeDrowsyBan: '🚫 禁驾/禁高空',
    gaugeDrowsyOk: '警觉度正常',
    gaugeDrowsyFoot: (n) => `抗组胺源: ${n} 盒 · 中枢镇静协同评估`,
    gaugeGiTitle: '🩸 胃黏膜出血风险指数',
    gaugeGiFoot: '评估布洛芬/阿司匹林/散利痛/抗凝/酒精叠加',
    gaugeRedlineTitle: '⚡ 双硫仑 / 升压 / 酶红线',
    gaugeRedlineFoot: '头孢·甲硝唑禁酒 / 西柚CYP3A4 / 麻黄升压监控',
    badgeHighRisk: '高危触发',
    badgeCaution: '需干预',
    badgeSafe: '安全',
    presetStoryHeader: '热搜案例复盘',
    pediatricCardBadge: '👶 儿童用药年龄/体重安全警报',
    xrayDossierTitle: (n) => `⚠️ 隐形西药与复方底牌透视 (${n} 项)`,
    herbalFacadePrefix: '表面印象/草本：',
    mechanismLabel: '药理机制：',
    symptomsLabel: '典型症状：',
    safeActionLabel: '✅ 药师安全拆解建议：',
    safeSingleNotesHeader: '🟢 当前盘内未触发配伍冲突 · 单药服用要点：',
    disclaimerHtml:
      '<strong>⚕️ 临床药学科普免责声明：</strong>本系统成分数据与相互作用规则整理自国家药监局（NMPA）与 FDA 公开非处方药/处方药说明书及临床药理学共识，仅供公众健康科普与家庭药箱自查参考，<strong>不构成医疗诊断或个体化处方建议</strong>。服药前请务必核对实物说明书，慢病、孕产妇及婴幼儿用药请咨询执业药师或医师。',
    toastMaxTray: '同服核查盘最多同时拆解 6 款药饮，请先移除一项',
    toastLinkCopied: '🔗 已复制当前配药核查深链！可直接粘贴分享至微信/微博/论坛',
    toastJsonCopied: '📋 药品 JSON 条目已复制！可直接粘贴至 PR 或 Issue',
    noSearchMatch: '未检索到匹配药饮，可尝试搜索「Tylenol」「NyQuil」「扑尔敏」「藿香」「头孢」'
  },
  en: {
    brandTitle: 'BianYao 辨药',
    brandSubCn: '· Household OTC Conflict & Hidden Ingredient Radar',
    brandSubEn: 'Zero-Dependency Bipartite Pharmacology Graph, Hidden TCM Chemicals & APAP Liver Load Engine',
    popAdult: 'Adult Std',
    popLiver: 'Alcohol / Liver Risk',
    popChild: 'Pediatric (kg)',
    childWeightPrefix: 'Child',
    btnShare: '🔗 Share Tray URL',
    btnAddMed: '➕ Add OTC / Fork',
    btnPoster: '🏷️ Safety Poster',
    btnQuiz: '💊 Safety Quiz',
    btnNightOn: '🌙 3AM Night Mode',
    btnNightOff: '☀️ Daylight Lab',
    btnLang: '🌐 中文',
    btnStar: '⭐ Star',
    cabinetHeader: '🗄️ Cabinet (Click or Drag to Radar)',
    cabinetSearchPlaceholder: 'Search OTC / molecule: Tylenol, NyQuil, Advil, APAP…',
    countUnit: 'items',
    bookmarkTab: '★ Saved',
    presetsLabel: '🔥 Scenarios:',
    emptyTrayHint: 'Drag or click tiles on left into radar (0/6)',
    xrayOn: '🔬 X-Ray: ON',
    xrayOff: '🔬 X-Ray: OFF',
    saveTrayToCabinet: '⭐ Save',
    clearTray: 'Clear',
    selectInTray: '✓',
    selectAdd: '+',
    autoFixAllBtn: '⚡ 1-Click Auto-Fix Conflicts',
    pruneDuplicateBtn: '⚡ Prune Extra Sources',
    set2hSpacingBtn: '⏱️ Space 2.5h to Resolve',
    detailsToggle: '📖 Pharmacology Details',
    dropZonePrompt: '🧲 Drop Tile onto Radar to Analyze',
    resetNodesBtn: '↺ Reset Layout',
    lockedSpotlightTag: '🎯 Target Locked (Click to clear)',
    spacingTitle: '⏱️ Dose Spacing Sim',
    spacingZeroTag: '0h Co-dose',
    shortDisclaimerSummary: '⚕️ Disclaimer (FDA/NMPA Insert Ref · Not Medical Advice)',
    toastAutoFixed: '⚡ Auto-pruned overlapping & contraindicated items!',
    toastPrunedMol: '⚡ Removed redundant sources for this molecule!',
    radarLeftCol: 'Active Medication Tray',
    radarRightCol: 'Extracted Active Molecules',
    radarEmptySeal: 'BianYao · Bipartite Toxicology Radar Ready',
    radarEmptyDesc: 'Select <strong>1–6 items</strong> from the left cabinet, or load an ER case preset below:',
    dosesPerDaySuffix: 'x/d',
    perDayUnitSuffix: '/d',
    sourcesDetectedSuffix: 'src',
    boxesStackedSuffix: 'x Stack',
    hiddenPillPrefix: '⚠️ Hidden Drug: ',
    compoundPillPrefix: '🔬 Contains: ',
    singleDosePrefix: 'Per dose:',
    gaugeApapTitle: '🧪 Acetaminophen (APAP) Liver Load',
    gaugeApapFoot: (pop, n) => `Profile: ${pop} · ${n} APAP source(s)`,
    gaugeApapSub: (single, red) => `Single ${single}mg / Max ${red}mg`,
    gaugeDrowsyTitle: '🚗 Sedation & Driving Risk',
    gaugeDrowsyBan: '🚫 DO NOT DRIVE',
    gaugeDrowsyOk: 'Normal Alertness',
    gaugeDrowsyFoot: (n) => `Antihistamines: ${n} · CNS depression synergy`,
    gaugeGiTitle: '🩸 GI Mucosal Bleeding Risk',
    gaugeGiFoot: 'Tracks NSAID ceiling stacking, anticoagulants & alcohol',
    gaugeRedlineTitle: '⚡ Disulfiram / CYP / Pressor Redlines',
    gaugeRedlineFoot: 'Cephalosporin+Alcohol / Grapefruit CYP3A4 / Ephedra',
    badgeHighRisk: 'CRITICAL',
    badgeCaution: 'CAUTION',
    badgeSafe: 'CLEAR',
    presetStoryHeader: 'Clinical Case Breakdown',
    pediatricCardBadge: '👶 Pediatric Age & Weight Contraindication Alert',
    xrayDossierTitle: (n) => `⚠️ Hidden Western Drug & Combo X-Ray (${n})`,
    herbalFacadePrefix: 'Front-Label Facade: ',
    mechanismLabel: 'Mechanism: ',
    symptomsLabel: 'Clinical Signs: ',
    safeActionLabel: '✅ Pharmacist Safe Action: ',
    safeSingleNotesHeader: '🟢 No Acute Overlap Detected · Administration Notes:',
    disclaimerHtml:
      '<strong>⚕️ Clinical Pharmacology Disclaimer:</strong> Curated from public FDA & NMPA OTC/Rx package inserts for health literacy and medication safety education. <strong>Not clinical medical advice.</strong> Formulations vary by region and manufacturer—always check physical Drug Facts labels and consult a licensed pharmacist or physician.',
    toastMaxTray: 'Active Tray supports up to 6 simultaneous items. Remove one first.',
    toastLinkCopied: '🔗 Deep-link URL copied to clipboard! Ready to share.',
    toastJsonCopied: '📋 Medication JSON copied! Ready to paste into a GitHub PR or Issue.',
    noSearchMatch: 'No matching item. Try "Tylenol", "NyQuil", "Advil", "Grapefruit", or "Acetaminophen".'
  }
};

export const CATEGORY_EN = {
  all: { label: 'All Items', shortLabel: 'All' },
  'tcm-hidden-western': { label: '⚠️ Herbal w/ Hidden Drugs', shortLabel: '⚠️ Hidden Drugs' },
  'cold-compound': { label: 'Multi-Symptom Cold/Flu', shortLabel: 'Cold/Flu Combos' },
  'antipyretic-nsaid': { label: 'Fever & Pain (APAP/NSAID)', shortLabel: 'Fever / NSAIDs' },
  'tcm-herbal': { label: 'Botanical / Herbal Remedies', shortLabel: 'Botanicals' },
  antibiotic: { label: 'Antibiotics (Rx Misuse)', shortLabel: 'Antibiotics' },
  'allergy-gi-chronic': { label: 'Allergy, Cough, GI & Chronic', shortLabel: 'Allergy/GI/Chronic' },
  'diet-trigger': { label: 'Food & Drink Triggers', shortLabel: 'Food/Alcohol' }
};

export const MOLECULE_EN = {
  apap: {
    shortName: 'Acetaminophen (APAP)',
    organ: 'Liver (CYP2E1)',
    summary: 'Most common fever/pain reducer worldwide; overdose depletes hepatic glutathione, causing toxic NAPQI accumulation and acute liver necrosis.'
  },
  nsaid: {
    shortName: 'NSAIDs (Ibuprofen/ASA)',
    organ: 'GI Mucosa / Kidney',
    summary: 'COX inhibitors (Ibuprofen/Advil, Aspirin, Naproxen/Aleve, Diclofenac, Loxoprofen). Stacking 2+ NSAIDs hits an analgesic ceiling while multiplying GI hemorrhage & AKI risk.'
  },
  chlorpheniramine: {
    shortName: 'Chlorpheniramine',
    organ: 'CNS H1 Receptor',
    summary: '1st-gen sedating antihistamine hidden in many cold & rhinitis tablets; crosses blood-brain barrier causing drowsiness and impaired driving.'
  },
  diphenhydramine: {
    shortName: 'Diphenhydramine / Doxylamine',
    organ: 'CNS Sedation',
    summary: 'Potent 1st-gen sedating antihistamine (Benadryl, NyQuil, Nighttime cold tabs); strongly impairs reaction time—do not drive.'
  },
  cetirizine: {
    shortName: 'Cetirizine (Zyrtec)',
    organ: 'H1 / Mild CNS',
    summary: '2nd-gen antihistamine; still causes mild drowsiness in 10–15% of users—avoid stacking with cold meds or alcohol.'
  },
  loratadine: {
    shortName: 'Loratadine (Claritin)',
    organ: 'Peripheral H1',
    summary: '2nd-gen non-drowsy antihistamine; do not duplicate with antihistamine-containing cold combos.'
  },
  pseudoephedrine: {
    shortName: 'Pseudoephedrine (Sudafed)',
    organ: 'Cardiovascular α/β',
    summary: 'Sympathomimetic nasal decongestant; constricts systemic blood vessels, raising blood pressure and heart rate.'
  },
  dextromethorphan: {
    shortName: 'Dextromethorphan (DXM)',
    organ: 'Medullary Cough Ctr',
    summary: 'Central cough suppressant for dry cough; suppressing cough while taking mucolytics can trap liquefied sputum in airways.'
  },
  caffeine: {
    shortName: 'Caffeine (Anhydrous)',
    organ: 'CNS / Heart Rate',
    summary: 'Analgesic adjuvant found in Excedrin, Saridon & cold capsules; stacking with coffee/energy drinks triggers palpitations and tremors.'
  },
  amantadine: {
    shortName: 'Amantadine HCl',
    organ: 'Renal / CNS',
    summary: 'Legacy antiviral in compound cold capsules; renally excreted, contraindicated in infants, causes dizziness & anticholinergic effects when stacked.'
  },
  ethanol: {
    shortName: 'Ethanol (Alcohol)',
    organ: 'Liver / ALDH Enzyme',
    summary: 'Found in alcoholic drinks, liqueur chocolates, NyQuil (10%), and Huoxiang tincture (40–50%); lethal disulfiram shock with cephalosporins/metronidazole and severe APAP hepatotoxicity.'
  },
  cephalosporin: {
    shortName: 'Cephalosporins',
    organ: 'Blocks ALDH Enzyme',
    summary: 'Beta-lactam antibiotics that inhibit hepatic aldehyde dehydrogenase (ALDH); alcohol within 7 days triggers severe disulfiram-like shock.'
  },
  nitroimidazole: {
    shortName: 'Metronidazole (Flagyl)',
    organ: 'Blocks ALDH / CYP2C9',
    summary: 'Common dental/anaerobic antibiotic; potently blocks acetaldehyde metabolism (strictly no alcohol!) and spikes Warfarin INR.'
  },
  ephedra: {
    shortName: 'Ephedra Alkaloids',
    organ: 'Sympathetic Pressor',
    summary: 'Botanical ephedrine source in Lianhua Qingwen & asthma syrups; synergizes with Sudafed/pseudoephedrine to spike blood pressure.'
  },
  glycyrrhiza: {
    shortName: 'Glycyrrhizin (Licorice)',
    organ: 'Renal K+ / Sodium',
    summary: 'High-dose licorice induces pseudoaldosteronism (sodium retention, hypertension, potassium loss), worsening diuretic-induced hypokalemia.'
  },
  opioid_antitussive: {
    shortName: 'Opium / Camphor Antitussive',
    organ: 'Respiratory Center',
    summary: 'Controlled central antitussive in Compound Licorice Tablets; respiratory depression hazard with alcohol or sedatives.'
  },
  barbiturate: {
    shortName: 'Amobarbital (Barbiturate)',
    organ: 'CNS GABA Receptor',
    summary: 'Barbiturate sedative hidden inside legacy herbal-western tablets (Xin Fufang Daqingye); causes heavy sedation and dependence.'
  },
  glibenclamide: {
    shortName: 'Glibenclamide (Sulfonylurea)',
    organ: 'Pancreatic β-Cells',
    summary: 'Potent insulin secretagogue hidden inside Xiaokewan ("herbal" diabetes pills); stacking with Rx sulfonylureas causes life-threatening hypoglycemic coma.'
  },
  clonidine_hctz: {
    shortName: 'Clonidine + HCTZ',
    organ: 'Central BP / K+ Loss',
    summary: 'Potent antihypertensive + thiazide diuretic hidden inside Zhenju Jiangya tablets; abrupt cessation risks rebound hypertensive crisis.'
  },
  furanocoumarin: {
    shortName: 'Grapefruit Furanocoumarins',
    organ: 'Gut CYP3A4 Lock',
    summary: 'Irreversibly inactivates intestinal CYP3A4 for 24–72 hours, multiplying oral bioavailability of statins and calcium-channel blockers.'
  },
  statin_cyp3a4: {
    shortName: 'Statins (Lipitor / Simvastatin)',
    organ: 'Liver / Skeletal Muscle',
    summary: 'CYP3A4-metabolized cholesterol drugs; grapefruit juice spikes blood levels up to 10x, risking rhabdomyolysis and renal failure.'
  },
  ccb_cyp3a4: {
    shortName: 'Dihydropyridine CCBs (Nifedipine)',
    organ: 'Vascular Smooth Muscle',
    summary: 'Calcium-channel antihypertensives (Procardia/Adalat/Felodipine); grapefruit triggers severe hypotension, while decongestants antagonize BP control.'
  },
  omeprazole_ppi: {
    shortName: 'Omeprazole (Prilosec PPI)',
    organ: 'Gastric / CYP2C19',
    summary: 'Proton-pump inhibitor that competitively blocks hepatic CYP2C19, preventing Plavix (clopidogrel) activation.'
  },
  clopidogrel: {
    shortName: 'Clopidogrel (Plavix)',
    organ: 'Platelet Aggregation',
    summary: 'Prodrug antiplatelet therapy after coronary stents; loses efficacy with Omeprazole and risks GI hemorrhage with NSAIDs.'
  },
  warfarin: {
    shortName: 'Warfarin (Coumadin)',
    organ: 'Coagulation / INR',
    summary: 'Narrow-therapeutic-index anticoagulant; NSAIDs, metronidazole, macrolides, or high-dose APAP (>=2g/d) can dangerously spike INR.'
  },
  montmorillonite: {
    shortName: 'Smectite Clay (Smecta)',
    organ: 'Gut Surface Adsorption',
    summary: 'Layered physical intestinal adsorbent; swallows co-administered oral drugs unless spaced by at least 2 hours.'
  },
  polyvalent_cation: {
    shortName: 'Ca²⁺ / Mg²⁺ / Al³⁺ Ions',
    organ: 'GI Chelation',
    summary: 'Dairy milk, calcium supplements, and antacids chelate fluoroquinolones & tetracyclines into insoluble precipitates, slashing absorption by >50%.'
  },
  fluoroquinolone: {
    shortName: 'Levofloxacin (Quinolone)',
    organ: 'Bacterial DNA Gyrase',
    summary: 'Broad-spectrum antibiotic (contraindicated <18 yrs); inactivated by milk/calcium chelation or smectite clay adsorption.'
  },
  tetracycline: {
    shortName: 'Doxycycline (Tetracycline)',
    organ: '30S Ribosome / Chelation',
    summary: 'Antibiotic chelated by dairy calcium/iron/magnesium; contraindicated in children <8 yrs due to tooth enamel staining.'
  },
  macrolide: {
    shortName: 'Azithromycin (Zithromax)',
    organ: '50S / QT Interval',
    summary: 'Macrolide antibiotic ineffective for viral colds; monitor QT interval and Warfarin/statin interactions.'
  },
  amoxicillin: {
    shortName: 'Amoxicillin (Penicillin)',
    organ: 'Bacterial Cell Wall',
    summary: 'Penicillin antibiotic (useless against viral flu/colds); verify absence of beta-lactam allergy.'
  },
  mucolytic: {
    shortName: 'Mucolytics (Ambroxol/NAC/Guaifenesin)',
    organ: 'Bronchial Mucus',
    summary: 'Thins viscous phlegm for expectoration; co-administering strong central cough suppressants risks airway mucus plugging.'
  },
  herbal_clearing: {
    shortName: 'Cooling Botanicals',
    organ: 'Herbal Antipyretic',
    summary: ' Drug-free cooling herbal extracts; stacking multiple bitter-cold formulas irritates GI motility and causes diarrhea.'
  }
};

export const MEDICATION_EN = {
  '999-ganmaoling': {
    name: '999 Ganmaoling Granules (TCM + APAP)',
    genericName: 'Herbal Cold Granules w/ Hidden Acetaminophen 200mg',
    otcBadge: 'TCM+Drug',
    doseSpec: '1 packet (10g)',
    herbalFacade: 'Wild Chrysanthemum, Evodia lepta, Menthol',
    hiddenWesternReveal: 'Hidden inside herbal tea packet: Acetaminophen 200mg + Chlorpheniramine 4mg + Caffeine 4mg!',
    clinicalNote: 'China’s #1 household cold tea packet—millions mistake it for 100% herbal tea and stack it with Tylenol or NyQuil.'
  },
  'vc-yinqiao': {
    name: 'VC Yinqiao Tablets (Herbal + APAP)',
    genericName: 'Vitamin C & Honeysuckle Tabs w/ Hidden APAP',
    otcBadge: 'TCM+Drug',
    doseSpec: '2 tablets',
    herbalFacade: 'Honeysuckle, Forsythia, Vitamin C',
    hiddenWesternReveal: '2 tablets secretly deliver Acetaminophen 210mg (105mg/tab) + Chlorpheniramine 2.1mg!',
    clinicalNote: 'Marketed around Vitamin C & honeysuckle herbs, causing frequent accidental APAP & antihistamine double-dosing.'
  },
  ganmaoqing: {
    name: 'Ganmaoqing Tablets (Herbal + 3 Drugs)',
    genericName: 'Isatis Root Compound w/ APAP & Chlorpheniramine',
    otcBadge: 'Rx/OTC',
    doseSpec: '4 tablets',
    herbalFacade: 'Isatis Root, Folium Isatidis, Andrographis',
    hiddenWesternReveal: '4 tablets contain Acetaminophen 96mg + Chlorpheniramine 4mg + Moroxydine 96mg!',
    clinicalNote: 'Sounds purely botanical, yet packs three synthetic drugs—never combine with multi-symptom cold remedies.'
  },
  biyankang: {
    name: 'Biyankang Rhinitis Tabs (Herbal + H1)',
    genericName: 'Herbal Sinus Tablets w/ Chlorpheniramine 4mg',
    otcBadge: 'TCM+Drug',
    doseSpec: '4 tablets',
    herbalFacade: 'Xanthium Fruit, Ephedra, Wild Chrysanthemum',
    hiddenWesternReveal: 'Single 4-tab dose contains full-strength Chlorpheniramine 4mg + Ephedra alkaloids! High drowsy-driving risk.',
    clinicalNote: 'Commuters take Biyankang thinking herbal sinus pills are non-drowsy, then stack Zyrtec or cold pills before driving.'
  },
  'xin-daqingye': {
    name: 'Xin Fufang Daqingye (Herbal + Barbiturate)',
    genericName: 'Folium Isatidis Compound w/ Amobarbital & NSAID',
    otcBadge: 'Rx Alert',
    doseSpec: '2 tablets',
    herbalFacade: 'Folium Isatidis, Honeysuckle, Rhubarb',
    hiddenWesternReveal: '2 tablets hide Propyphenazone (NSAID) 200mg + Amobarbital (Barbiturate) 30mg + Caffeine 30mg!',
    clinicalNote: 'Contains a sedative barbiturate and pyrazolone NSAID behind a botanical leaf name.'
  },
  zhongganling: {
    name: 'Zhongganling Tablets (Herbal + Metamizole)',
    genericName: 'Compound Cold Tabs w/ Metamizole & Chlorpheniramine',
    otcBadge: 'Rx Alert',
    doseSpec: '6 tablets',
    herbalFacade: 'Pueraria, Artemisia annua, Gypsum',
    hiddenWesternReveal: 'Contains legacy high-risk pyrazolone Metamizole (Analgin) 150mg + Chlorpheniramine 3mg!',
    clinicalNote: 'Metamizole carries agranulocytosis risk and is restricted in many countries; never combine with NSAIDs.'
  },
  xiaokewan: {
    name: 'Xiaokewan Pills (TCM + Glibenclamide)',
    genericName: 'Herbal Diabetes Pills w/ Glibenclamide 2.5mg',
    otcBadge: 'Rx Danger',
    doseSpec: '10 pills',
    herbalFacade: 'Astragalus, Rehmannia, Chinese Yam, Pueraria',
    hiddenWesternReveal: '10 tiny "herbal" pills contain 2.5mg Glibenclamide (Glyburide)—equal to a full Western sulfonylurea tablet!',
    clinicalNote: 'Classic geriatric emergency: seniors add Xiaokewan onto prescribed glimepiride thinking herbs are gentle, causing nocturnal hypoglycemic coma.'
  },
  'zhenju-jiangya': {
    name: 'Zhenju Jiangya Tabs (TCM + Clonidine/HCTZ)',
    genericName: 'Pearl & Chrysanthemum BP Tabs w/ Clonidine + HCTZ',
    otcBadge: 'Rx Alert',
    doseSpec: '1 tablet',
    herbalFacade: 'Wild Chrysanthemum, Pearl Powder, Rutin',
    hiddenWesternReveal: 'Contains Clonidine HCl 0.03mg + Hydrochlorothiazide (HCTZ) 5mg diuretic!',
    clinicalNote: 'Relies on central alpha-agonist clonidine & potassium-wasting diuretic HCTZ; abrupt stopping risks rebound hypertension.'
  },
  'fufang-gancao': {
    name: 'Compound Licorice Tabs (Opium + Licorice)',
    genericName: 'Compound Liquorice Tablets w/ Opium Powder',
    otcBadge: 'Controlled Rx',
    doseSpec: '3 tablets',
    herbalFacade: 'Licorice Extract, Star Anise Oil',
    hiddenWesternReveal: '3 tablets contain Opium Powder 12mg (morphine antitussive) + Camphor 6mg + Glycyrrhizin!',
    clinicalNote: 'Controlled narcotic cough suppressant—never mix with alcohol, DXM, or mucolytics; raises BP and lowers potassium.'
  },
  'jingzhi-yinqiao': {
    name: 'Refined Yinqiao Detox Tabs (w/ APAP)',
    genericName: 'Jingzhi Yinqiao Jiedu Tablets (APAP 176mg)',
    otcBadge: 'TCM+Drug',
    doseSpec: '4 tablets',
    herbalFacade: 'Honeysuckle, Forsythia, Platycodon, Licorice',
    hiddenWesternReveal: 'Unlike plain herbal Yinqiao, "Refined (精制)" Yinqiao adds 176mg Acetaminophen per 4 tablets!',
    clinicalNote: 'A subtle two-character prefix difference separates pure herbal tablets from an APAP-containing compound.'
  },
  'tylenol-cold': {
    name: 'Tylenol Cold Multi-Symptom (泰诺)',
    genericName: 'APAP 325mg + Pseudoephedrine + DXM + Chlorpheniramine',
    otcBadge: 'OTC Combo',
    doseSpec: '1 tablet',
    hiddenWesternReveal: '4-in-1 combo: Acetaminophen 325mg + Pseudoephedrine 30mg + DXM 15mg + Chlorpheniramine 2mg.',
    clinicalNote: 'Often confused with plain single-ingredient Tylenol; combining both immediately double-stacks Acetaminophen.'
  },
  baijiahei: {
    name: 'Baijiahei Day/Night Cold Tabs (白加黑)',
    genericName: 'APAP 325mg + Pseudoephedrine + DXM + Diphenhydramine (Night)',
    otcBadge: 'OTC Combo',
    doseSpec: '1 Night tablet',
    hiddenWesternReveal: 'Both Day & Night tabs pack APAP 325mg + Pseudoephedrine 30mg + DXM 15mg; Night tab adds Benadryl 25mg!',
    clinicalNote: 'Day/Night split prevents daytime sleepiness, but taking Night tabs before commuting causes severe sedation.'
  },
  'bufferin-dn': {
    name: 'Bufferin Day & Night Cold (日夜百服咛)',
    genericName: 'High-APAP 500mg + Pseudoephedrine + DXM + Diphenhydramine',
    otcBadge: 'OTC Combo',
    doseSpec: '1 tablet (500mg APAP)',
    hiddenWesternReveal: 'Packs a full 500mg Acetaminophen per tablet + Pseudoephedrine 30mg + DXM 15mg + Diphenhydramine 25mg!',
    clinicalNote: '4 tablets/day alone reaches 2000mg APAP; stacking with Tylenol ER or NyQuil rapidly breaches the 4000mg hepatotoxic ceiling.'
  },
  'contac-red': {
    name: 'Contac Severe Cold Red Box (新康泰克红装)',
    genericName: 'APAP 500mg + Pseudoephedrine 30mg + DXM + Chlorpheniramine',
    otcBadge: 'OTC Combo',
    doseSpec: '1 tablet',
    hiddenWesternReveal: 'Red Box contains Acetaminophen 500mg + Pseudoephedrine 30mg + DXM 15mg + Chlorpheniramine 2mg.',
    clinicalNote: 'Contains 500mg APAP per tablet—distinct from Blue Box Contac.'
  },
  'contac-blue': {
    name: 'Sudafed / Contac Blue SR (新康泰克蓝装)',
    genericName: 'Pseudoephedrine HCl 90mg + Chlorpheniramine 4mg SR',
    otcBadge: 'Behind-Counter',
    doseSpec: '1 SR capsule',
    hiddenWesternReveal: 'APAP-free, but packs high-dose Pseudoephedrine 90mg + Chlorpheniramine 4mg per capsule!',
    clinicalNote: '90mg pseudoephedrine strongly constricts vessels; stacking with Ephedra herbs or caffeine risks severe hypertension.'
  },
  kuaike: {
    name: 'Kuaike Cold Capsules (快克 氨酚烷胺)',
    genericName: 'APAP 250mg + Amantadine 100mg + Chlorpheniramine + Caffeine',
    otcBadge: 'OTC Combo',
    doseSpec: '1 capsule',
    hiddenWesternReveal: 'Contains Acetaminophen 250mg + Amantadine 100mg + Chlorpheniramine 2mg + Caffeine 15mg.',
    clinicalNote: 'Identical active formula to Gankang tablets under a different brand name—taking both doubles every ingredient.'
  },
  gankang: {
    name: 'Gankang Cold Tablets (感康 氨酚烷胺)',
    genericName: 'APAP 250mg + Amantadine 100mg + Chlorpheniramine + Caffeine',
    otcBadge: 'OTC Combo',
    doseSpec: '1 tablet',
    hiddenWesternReveal: '100% identical chemical formula to Kuaike: APAP 250mg + Amantadine 100mg + Chlorpheniramine 2mg + Caffeine 15mg.',
    clinicalNote: 'Never combine with alcohol, driving, or other APAP fever reducers.'
  },
  saridon: {
    name: 'Saridon Pain Tablets (散利痛)',
    genericName: 'APAP 250mg + Propyphenazone (NSAID) 150mg + Caffeine 50mg',
    otcBadge: 'OTC Combo',
    doseSpec: '1 tablet',
    hiddenWesternReveal: 'Dual-class painkiller: Acetaminophen 250mg + Propyphenazone (NSAID) 150mg + Caffeine 50mg!',
    clinicalNote: 'Bridges both APAP and NSAID classes—conflicts with Tylenol (liver load) AND Ibuprofen/Advil (GI bleeding).'
  },
  ankahuangmin: {
    name: 'Ankahuangmin Cold Caps (速效伤风胶囊)',
    genericName: 'APAP 250mg + Caffeine 15mg + Chlorpheniramine 1mg',
    otcBadge: 'OTC Combo',
    doseSpec: '1 capsule',
    hiddenWesternReveal: 'Contains Acetaminophen 250mg + Caffeine 15mg + Chlorpheniramine 1mg.',
    clinicalNote: 'Classic inexpensive cold capsule—do not stack with other fever or allergy meds.'
  },
  'huoxiang-water': {
    name: 'Huoxiang Zhengqi Tincture (40–50% Alcohol!)',
    genericName: 'Herbal Summer-Heat Tincture in 40%–50% Ethanol',
    otcBadge: '⚠️ 45% Alcohol',
    doseSpec: '1 vial (10ml)',
    herbalFacade: 'Patchouli, Perilla, Angelica, Magnolia Bark',
    hiddenWesternReveal: 'Excipient shock: contains 40%–50% pharmaceutical ethanol (~4g pure alcohol per 10ml vial, like a shot of liquor)!',
    clinicalNote: 'Infamous ER trigger when taken alongside Cephalosporins or Metronidazole (fatal disulfiram shock) or before driving!'
  },
  'huoxiang-oral': {
    name: 'Huoxiang Zhengqi Oral Liquid (Alcohol-Free ✅)',
    genericName: 'Alcohol-Free Patchouli Herbal Oral Solution',
    otcBadge: '0% Alcohol ✅',
    doseSpec: '1 vial (10ml)',
    clinicalNote: 'Water-extracted alcohol-free formulation—the safe swap for drivers and patients on antibiotics.'
  },
  'lianhua-qingwen': {
    name: 'Lianhua Qingwen Capsules (连花清瘟 · Ephedra)',
    genericName: 'Forsythia, Honeysuckle & Ephedra Herbal Capsules',
    otcBadge: 'Herbal OTC',
    doseSpec: '4 capsules',
    clinicalNote: 'APAP-free, but contains Ephedra (麻黄) sympathetic alkaloids—avoid stacking with Sudafed/pseudoephedrine or in uncontrolled hypertension.'
  },
  shuanghuanglian: {
    name: 'Shuanghuanglian Oral Liquid (双黄连)',
    genericName: 'Honeysuckle, Scutellaria & Forsythia Liquid',
    otcBadge: 'Herbal OTC',
    doseSpec: '2 vials (20ml)',
    clinicalNote: 'Pure cooling botanical without western drugs or alcohol; stacking multiple cooling herbs causes diarrhea.'
  },
  banlangen: {
    name: 'Banlangen Isatis Granules (板蓝根)',
    genericName: 'Isatis Root Herbal Granules',
    otcBadge: 'Herbal OTC',
    doseSpec: '1 packet (10g)',
    clinicalNote: 'Single-herb formula without APAP; do not confuse with Ganmaoqing or 999 Granules.'
  },
  'chuanbei-pipagao': {
    name: 'Nin Jiom Pei Pa KoaLoquat Syrup (川贝枇杷膏)',
    genericName: 'Fritillaria & Loquat Honey Herbal Cough Syrup',
    otcBadge: 'Herbal Syrup',
    doseSpec: '1 tbsp (15ml)',
    clinicalNote: 'Alcohol-free soothing herbal syrup with licorice & high honey/sugar content (caution in diabetes; no honey <1 yr).'
  },
  shidishui: {
    name: 'Shidishui Heatstroke Drops (60–70% Alcohol!)',
    genericName: 'Camphor & Ginger Tincture in 60%–70% Ethanol',
    otcBadge: '⚠️ 65% Alcohol',
    doseSpec: '1 vial (5ml)',
    hiddenWesternReveal: 'Contains 60%–70% ethanol (~2.8g pure alcohol per 5ml vial)! Lethal disulfiram trigger with antibiotics.',
    clinicalNote: 'Even higher proof than Huoxiang tincture; strictly avoid with cephalosporins, metronidazole, or APAP.'
  },
  'maxing-zhike': {
    name: 'Maxing Cough Syrup (麻杏止咳 · Ephedra)',
    genericName: 'Ephedra, Apricot Kernel, Gypsum & Licorice Syrup',
    otcBadge: 'Herbal OTC',
    doseSpec: '15ml',
    clinicalNote: 'Contains Ephedra & Licorice—avoid combining with pseudoephedrine cold tablets.'
  },
  'tylenol-er': {
    name: 'Tylenol ER / 8hr Arthritis Pain (泰诺林 650mg)',
    genericName: 'Acetaminophen Extended-Release 650mg Bi-Layer Tab',
    otcBadge: 'Single APAP',
    doseSpec: '1 caplet (650mg)',
    clinicalNote: 'Gold-standard single-ingredient fever/pain reducer (q8h, max 3–6 caplets/24h per regional label; never exceed 4000mg/d). Danger arises when stacked with cold combos or alcohol.'
  },
  panadol: {
    name: 'Panadol / Tylenol Extra Strength (必理通 500mg)',
    genericName: 'Acetaminophen / Paracetamol 500mg Tablet',
    otcBadge: 'Single APAP',
    doseSpec: '1 tablet (500mg)',
    clinicalNote: 'Gentle on stomach compared to NSAIDs, but strictly avoid combining with NyQuil, Theraflu, Excedrin, or 999 Granules.'
  },
  'tylenol-suspension': {
    name: 'Children’s Tylenol Oral Suspension (儿童泰诺林)',
    genericName: 'Pediatric Acetaminophen Suspension (32mg/ml)',
    otcBadge: 'Pediatric APAP',
    doseSpec: '8ml (256mg for ~18–20kg child)',
    clinicalNote: 'Dose strictly by weight (10–15 mg/kg); never co-administer pediatric multi-symptom APAP cold packets.'
  },
  'pediatric-anfen': {
    name: 'Pediatric APAP Cold Granules (小儿氨酚黄那敏)',
    genericName: 'Acetaminophen 125mg + Chlorpheniramine 0.5mg Packet',
    otcBadge: 'Pediatric Combo',
    doseSpec: '1 packet (125mg APAP)',
    hiddenWesternReveal: 'Contains Acetaminophen 125mg + Chlorpheniramine 0.5mg—never stack with Children’s Tylenol!',
    clinicalNote: 'Pediatric guidelines advise against multi-symptom cold combos in toddlers due to accidental overdose with liquid APAP.'
  },
  fenbid: {
    name: 'Advil / Fenbid Ibuprofen SR (芬必得 300mg)',
    genericName: 'Ibuprofen Sustained-Release 300mg (NSAID)',
    otcBadge: 'NSAID',
    doseSpec: '1 capsule (300mg)',
    clinicalNote: 'Classic COX-inhibitor NSAID; never stack with Aspirin, Aleve/Naproxen, Excedrin, Diclofenac, or alcohol.'
  },
  'motrin-suspension': {
    name: 'Children’s Motrin / Advil Suspension (美林)',
    genericName: 'Pediatric Ibuprofen Oral Suspension (20mg/ml)',
    otcBadge: 'Pediatric NSAID',
    doseSpec: '8ml (160mg)',
    clinicalNote: 'Use single-agent Ibuprofen OR Acetaminophen—clinical guidelines discourage routine blind alternation due to dosing errors & renal stress in dehydrated children.'
  },
  aspirin: {
    name: 'Bayer Aspirin Enteric-Coated 100mg (阿司匹林)',
    genericName: 'Acetylsalicylic Acid 100mg (NSAID / Antiplatelet)',
    otcBadge: 'NSAID/Cardio',
    doseSpec: '1 tablet (100mg)',
    clinicalNote: 'Contraindicated in children/teens with viral fever (Reye’s syndrome!). Co-taking Ibuprofen increases GI bleeding AND blocks aspirin’s cardioprotective COX-1 binding.'
  },
  'voltaren-oral': {
    name: 'Voltaren Oral Diclofenac Tabs (扶他林口服)',
    genericName: 'Diclofenac Sodium Enteric-Coated 25mg×2 (NSAID)',
    otcBadge: 'Rx NSAID',
    doseSpec: '2 tablets (50mg)',
    clinicalNote: 'Potent prescription NSAID with elevated GI ulcer and cardiovascular risk; never stack with Ibuprofen or Aspirin.'
  },
  celecoxib: {
    name: 'Celebrex / Celecoxib 200mg (西乐葆)',
    genericName: 'Celecoxib 200mg Capsule (COX-2 Selective NSAID)',
    otcBadge: 'Rx NSAID',
    doseSpec: '1 capsule (200mg)',
    clinicalNote: 'Selective COX-2 NSAID (contraindicated in sulfonamide allergy); stacking with other NSAIDs destroys its GI safety profile.'
  },
  loxoprofen: {
    name: 'Loxonin / Loxoprofen Sodium 60mg (乐松)',
    genericName: 'Loxoprofen Sodium 60mg Tablet (Potent NSAID)',
    otcBadge: 'Rx NSAID',
    doseSpec: '1 tablet (60mg)',
    clinicalNote: 'Widely prescribed for wisdom-tooth & orthopedic pain in East Asia; stacking with Advil/Ibuprofen triggers acute erosive gastritis.'
  },
  'naproxen-ketoprofen': {
    name: 'Aleve / Naproxen 250mg (萘普生/酮洛芬)',
    genericName: 'Naproxen 250mg / Ketoprofen 100mg (Long-Acting NSAID)',
    otcBadge: 'NSAID',
    doseSpec: '1 tablet (250mg)',
    clinicalNote: 'Long-half-life propionic acid NSAID; strictly do not combine with Ibuprofen, Aspirin, Excedrin, or Warfarin.'
  },
  cefixime: {
    name: 'Cefixime / Cephalexin (头孢克肟/头孢菌素)',
    genericName: 'Oral Cephalosporin Antibiotic',
    otcBadge: 'Rx · No Alcohol',
    doseSpec: '1 capsule (100mg)',
    clinicalNote: 'Strictly avoid ALL alcohol, NyQuil, and alcohol-containing herbal tinctures during therapy and for 7 days after stopping (Disulfiram shock!). Ineffective for viral colds.'
  },
  cefoperazone: {
    name: 'Cefoperazone / Ceftriaxone (高危MTT侧链头孢)',
    genericName: 'MTT-Side-Chain Cephalosporin (Highest Disulfiram Risk)',
    otcBadge: 'Rx · Extreme Risk',
    doseSpec: '1 dose',
    clinicalNote: 'Carries methylthiotetrazole (MTT) moiety that potently locks ALDH—even liqueur chocolates or cooking wine within 7–10 days can trigger anaphylactoid hypotension.'
  },
  metronidazole: {
    name: 'Flagyl / Metronidazole / Ornidazole (甲硝唑)',
    genericName: 'Nitroimidazole Dental & Anaerobic Antibiotic',
    otcBadge: 'Rx · No Alcohol',
    doseSpec: '2 tablets (400mg)',
    clinicalNote: 'Frequently prescribed for toothaches/gum infections; potently blocks acetaldehyde metabolism (severe disulfiram reaction with alcohol!) and inhibits Warfarin clearance.'
  },
  amoxicillin: {
    name: 'Amoxicillin 500mg Capsules (阿莫西林)',
    genericName: 'Beta-Lactam Penicillin Antibiotic',
    otcBadge: 'Rx · Allergy Check',
    doseSpec: '1 capsule (500mg)',
    clinicalNote: 'Treats bacterial infections only—zero effect on viral flu or sore throats. Confirm no penicillin allergy.'
  },
  azithromycin: {
    name: 'Zithromax / Azithromycin 500mg (阿奇霉素)',
    genericName: 'Macrolide Antibiotic (Z-Pak)',
    otcBadge: 'Rx Antibiotic',
    doseSpec: '1 tablet (500mg)',
    clinicalNote: '68-hour tissue half-life; separate from aluminum/magnesium antacids and monitor QT interval / Warfarin INR.'
  },
  levofloxacin: {
    name: 'Levaquin / Levofloxacin 500mg (左氧氟沙星)',
    genericName: 'Fluoroquinolone Antibiotic',
    otcBadge: 'Rx · Chelation Risk',
    doseSpec: '1 tablet (500mg)',
    clinicalNote: 'Chelated and inactivated by milk, yogurt, calcium/iron/zinc pills, or Smecta clay—space by >=2 hours! Contraindicated under age 18.'
  },
  doxycycline: {
    name: 'Doxycycline 100mg Tablets (多西环素)',
    genericName: 'Tetracycline-Class Antibiotic',
    otcBadge: 'Rx · Chelation Risk',
    doseSpec: '1 tablet (100mg)',
    clinicalNote: 'Dairy calcium and antacids slash absorption via insoluble chelation—space dairy by >=2 hours and take upright with plenty of water.'
  },
  loratadine: {
    name: 'Claritin / Loratadine 10mg (开瑞坦)',
    genericName: '2nd-Gen Antihistamine 10mg',
    otcBadge: 'Allergy OTC',
    doseSpec: '1 tablet (10mg)',
    clinicalNote: 'Once-daily non-drowsy allergy relief; do not double up with antihistamine-containing cold packets.'
  },
  cetirizine: {
    name: 'Zyrtec / Cetirizine 10mg (仙特明)',
    genericName: '2nd-Gen Antihistamine 10mg',
    otcBadge: 'Allergy OTC',
    doseSpec: '1 tablet (10mg)',
    clinicalNote: 'Fast-acting allergy relief with mild sedation potential—avoid stacking with Benadryl, Chlorpheniramine, or alcohol.'
  },
  diphenhydramine: {
    name: 'Benadryl / Diphenhydramine 25mg (苯海拉明)',
    genericName: '1st-Gen Sedating Antihistamine 25mg',
    otcBadge: 'Sedating OTC',
    doseSpec: '1 tablet (25mg)',
    clinicalNote: 'Potent CNS sedative & anticholinergic—never combine with NyQuil, Theraflu, nighttime cold tabs, or alcohol.'
  },
  'chlorpheniramine-tab': {
    name: 'Chlor-Trimeton / Chlorpheniramine 4mg (扑尔敏)',
    genericName: '1st-Gen Antihistamine 4mg',
    otcBadge: 'Sedating OTC',
    doseSpec: '1 tablet (4mg)',
    clinicalNote: 'Already included inside ~80% of Asian multi-symptom cold remedies—never take extra standalone tablets alongside cold meds.'
  },
  'dextromethorphan-tab': {
    name: 'Robitussin Dry Cough / DXM 15mg (右美沙芬)',
    genericName: 'Dextromethorphan HBr Central Antitussive',
    otcBadge: 'Antitussive',
    doseSpec: '1 tablet (15mg)',
    clinicalNote: 'For dry non-productive cough only; do not combine with NyQuil/Mucinex DM (DXM overdose) or with mucolytics during heavy phlegm.'
  },
  ambroxol: {
    name: 'Mucosolvan / Ambroxol 30mg (沐舒坦)',
    genericName: 'Ambroxol HCl Mucolytic Expectorant',
    otcBadge: 'Mucolytic OTC',
    doseSpec: '1 tablet (30mg)',
    clinicalNote: 'Liquefies thick bronchial mucus; avoid co-administering strong cough suppressants (DXM/opioids) so liquefied phlegm can be cleared.'
  },
  acetylcysteine: {
    name: 'Fluimucil / NAC Effervescent 600mg (富露施)',
    genericName: 'N-Acetylcysteine 600mg Mucolytic',
    otcBadge: 'Mucolytic OTC',
    doseSpec: '1 effervescent tab (600mg)',
    clinicalNote: 'Cleaves mucus disulfide bonds (and IV high-dose NAC is the hospital antidote for APAP poisoning!); avoid combining with central antitussives.'
  },
  montmorillonite: {
    name: 'Smecta / Dioctahedral Smectite 3g (蒙脱石散)',
    genericName: 'Intestinal Adsorbent Clay Powder',
    otcBadge: '⏳ Space 2h',
    doseSpec: '1 packet (3g in 50ml water)',
    clinicalNote: 'Acts like an intestinal sponge—swallowing antibiotics, fever meds, or heart meds together traps them in clay and excretes them unabsorbed! Space >=2h.'
  },
  omeprazole: {
    name: 'Prilosec / Losec Omeprazole 20mg (奥美拉唑)',
    genericName: 'Proton-Pump Inhibitor (CYP2C19 Inhibitor)',
    otcBadge: 'PPI · CYP2C19',
    doseSpec: '1 capsule (20mg)',
    clinicalNote: 'FDA Boxed Warning with Plavix (Clopidogrel): Omeprazole inhibits CYP2C19, blocking clopidogrel activation and risking stent thrombosis (switch to pantoprazole/rabeprazole).'
  },
  clopidogrel: {
    name: 'Plavix / Clopidogrel 75mg (波立维)',
    genericName: 'Antiplatelet Prodrug (Requires CYP2C19)',
    otcBadge: 'Rx Stent Anchor',
    doseSpec: '1 tablet (75mg)',
    clinicalNote: 'Critical post-stent antiplatelet therapy: avoid Omeprazole/Esomeprazole (blocks activation) and OTC NSAIDs (GI bleeding).'
  },
  atorvastatin: {
    name: 'Lipitor / Atorvastatin 20mg (立普妥)',
    genericName: 'CYP3A4-Metabolized Statin (Atorvastatin / Simvastatin)',
    otcBadge: 'Rx Statin',
    doseSpec: '1 tablet (20mg)',
    clinicalNote: 'Grapefruit juice locks intestinal CYP3A4 for up to 72h, spiking statin exposure several-fold and risking rhabdomyolysis & acute kidney injury.'
  },
  nifedipine: {
    name: 'Procardia XL / Adalat Nifedipine 30mg (拜新同)',
    genericName: 'Extended-Release Dihydropyridine CCB',
    otcBadge: 'Rx BP Anchor',
    doseSpec: '1 osmotic tab (30mg)',
    clinicalNote: 'Grapefruit juice triggers dangerous hypotension; pseudoephedrine/ephedra and NSAIDs antagonize blood pressure control.'
  },
  warfarin: {
    name: 'Coumadin / Warfarin Sodium 2.5mg (华法林)',
    genericName: 'Vitamin K Antagonist Anticoagulant',
    otcBadge: 'Rx High-Alert',
    doseSpec: '1 tablet (2.5mg)',
    clinicalNote: 'Extreme interaction sensitivity: Aspirin/NSAIDs, Metronidazole, Azithromycin, or APAP >=2000mg/d can dangerously elevate INR and trigger major bleeding.'
  },
  'sulfonylurea-dm': {
    name: 'Amaryl / Glimepiride 2mg (格列美脲)',
    genericName: 'Rx Sulfonylurea Oral Hypoglycemic',
    otcBadge: 'Rx Diabetes',
    doseSpec: '1 tablet (2mg)',
    clinicalNote: 'Never stack with "herbal" Xiaokewan (which secretly contains glibenclamide)—dual sulfonylureas precipitate severe hypoglycemic coma.'
  },
  'alcohol-drink': {
    name: 'Beer / Wine / Spirits (啤酒/白酒/红酒)',
    genericName: 'Alcoholic Beverage (~14g Ethanol / Standard Drink)',
    otcBadge: 'Alcohol Trigger',
    doseSpec: '1 standard drink (14g ethanol)',
    clinicalNote: 'Universal toxicological multiplier: Disulfiram shock with cephalosporins/metronidazole, NAPQI liver necrosis with APAP, GI bleed with NSAIDs, and CNS depression with antihistamines.'
  },
  'alcohol-food': {
    name: 'Liqueur Chocolates / Drunken Shrimp / Cooking Wine',
    genericName: 'Hidden Dietary Ethanol (~2.5g Ethanol)',
    otcBadge: 'Hidden Alcohol',
    doseSpec: '1 serving',
    hiddenWesternReveal: 'Liqueur chocolates, fermented rice soup, drunken seafood, and unboiled cooking wine contain free ethanol!',
    clinicalNote: 'Even 2–3g of hidden dietary alcohol can trigger full-blown disulfiram shock in patients on Cefoperazone or Metronidazole.'
  },
  grapefruit: {
    name: 'Grapefruit / Grapefruit Juice (西柚汁)',
    genericName: 'Furanocoumarin Irreversible CYP3A4 Inhibitor',
    otcBadge: 'CYP3A4 Lock',
    doseSpec: '1 glass (200ml)',
    hiddenWesternReveal: 'Irreversibly destroys intestinal CYP3A4 enzymes for 24–72 hours—spacing morning juice and evening pills does NOT prevent toxicity!',
    clinicalNote: 'Avoid completely while taking Atorvastatin, Simvastatin, Nifedipine, Felodipine, and dozens of CYP3A4 substrates.'
  },
  'coffee-tea': {
    name: 'Espresso / Americano / Energy Drink (美式咖啡/浓茶)',
    genericName: 'High-Caffeine Beverage (~150mg Caffeine)',
    otcBadge: 'Stimulant',
    doseSpec: '1 large cup (150mg)',
    clinicalNote: 'Washing down Excedrin, Saridon, or Sudafed with iced coffee stacks caffeine + sympathomimetics, triggering tachycardia, jitters, and insomnia.'
  },
  'milk-calcium': {
    name: 'Dairy Milk / Calcium / Tums / Maalox (牛奶/钙镁剂)',
    genericName: 'Polyvalent Cations (Ca²⁺ / Mg²⁺ / Al³⁺)',
    otcBadge: 'Chelation Trap',
    doseSpec: '250ml milk or 1 calcium/antacid tab',
    clinicalNote: 'Calcium, magnesium, and aluminum bind Levofloxacin, Ciprofloxacin, and Doxycycline into insoluble chelates, cutting antibiotic absorption by 50–80%.'
  },
  'licorice-herbal-tea': {
    name: 'Licorice Herbal Tea / Lozenges (甘草凉茶/含片)',
    genericName: 'High-Glycyrrhizin Herbal Beverage',
    otcBadge: 'K+ Depletion',
    doseSpec: '1 daily serving',
    clinicalNote: 'Excess glycyrrhizin causes sodium retention and potassium loss, compounding diuretic-induced hypokalemia.'
  },
  'warm-water': {
    name: 'Plain Warm Water 200ml (标准温白开水 ✅)',
    genericName: 'Pure H₂O — Zero CYP Inhibition, Zero Chelation, Zero Alcohol',
    otcBadge: '✅ Gold Standard',
    doseSpec: '200ml',
    clinicalNote: 'Pharmacist gold standard: swallow oral medications with 150–200ml plain water unless specifically instructed otherwise.'
  },
  'nyquil-severe': {
    name: 'Vicks NyQuil Severe Cold & Flu (Liquid)',
    genericName: 'APAP 650mg + 10% Alcohol + Doxylamine + DXM + Decongestant',
    otcBadge: 'US-OTC · 10% Alc',
    doseSpec: '1 dose cup (30ml)',
    herbalFacade: 'Nighttime soothing berry/menthol syrup',
    hiddenWesternReveal: 'One 30ml cup packs 650mg Acetaminophen + 10% Alcohol (2.4g ethanol) + Sedating Antihistamine + DXM 20mg + Decongestant!',
    clinicalNote: 'Top Western OTC overdose culprit: combining NyQuil with a Tylenol Extra Strength caplet or an evening glass of wine double-hits hepatic CYP2E1 and CNS respiration.'
  },
  'theraflu-severe': {
    name: 'Theraflu Severe Cold Hot Liquid Powder',
    genericName: 'APAP 650mg + Diphenhydramine 25mg + Decongestant Packet',
    otcBadge: 'US/EU-OTC',
    doseSpec: '1 hot drink packet',
    herbalFacade: 'Honey-lemon green tea flavored warm infusion',
    hiddenWesternReveal: 'Tastes like soothing lemon herbal tea, yet delivers 650mg Acetaminophen + 25mg Benadryl (Diphenhydramine) per packet!',
    clinicalNote: 'The Western twin of 999 Ganmaoling: patients sip multiple hot packets like tea while popping Tylenol, rapidly exceeding 4000mg APAP/day.'
  },
  'excedrin-migraine': {
    name: 'Excedrin Migraine / Extra Strength',
    genericName: 'Acetaminophen 500mg + Aspirin 500mg + Caffeine 130mg (2 Caps)',
    otcBadge: 'US-OTC Triple',
    doseSpec: '2 caplets',
    hiddenWesternReveal: '2 caplets deliver Acetaminophen 500mg + Aspirin (NSAID) 500mg + Caffeine 130mg (more than a double espresso)!',
    clinicalNote: 'Triple-class landmine: conflicts with Tylenol (APAP liver ceiling), Advil/Aleve (dual-NSAID GI bleed), Warfarin, AND coffee!'
  },
  'mucinex-dm': {
    name: 'Mucinex DM Extended-Release (Guaifenesin + DXM)',
    genericName: 'Guaifenesin 600mg + Dextromethorphan HBr 30mg ER',
    otcBadge: 'US-OTC Combo',
    doseSpec: '1 bi-layer tablet',
    hiddenWesternReveal: 'The "-DM" suffix adds 30mg Dextromethorphan to 600mg Guaifenesin—stacking with NyQuil or Tylenol Cold doubles DXM!',
    clinicalNote: 'Distinguish plain Mucinex (guaifenesin only) from Mucinex DM to avoid accidental DXM overdose and phlegm retention.'
  }
};

export const RULE_EN = {
  'disulfiram-cephalosporin-ethanol': {
    badge: '⛔ Lethal Disulfiram Shock',
    title: 'Cephalosporins × Ethanol (Huoxiang Tincture / NyQuil / Alcohol): Disulfiram-Like Shock',
    shortArcLabel: '⚡ Disulfiram Shock',
    mechanism: 'Cephalosporins inhibit hepatic aldehyde dehydrogenase (ALDH), causing toxic acetaldehyde to surge 5–10x upon any ethanol exposure.',
    symptoms: 'Facial flushing, throbbing headache, tachycardia, dyspnea, precipitous hypotension, and potentially fatal shock within 5–30 minutes.',
    safeAction: 'Strictly avoid ALL alcohol, Huoxiang tincture (45% alcohol), NyQuil (10% alcohol), and liqueur chocolates during therapy and for 7 days after stopping! Swap to Alcohol-Free Huoxiang Oral Liquid.',
    swapButton: '🔄 Swap to Alcohol-Free Huoxiang Oral Liquid'
  },
  'disulfiram-nitroimidazole-ethanol': {
    badge: '⛔ Dental Med Disulfiram Shock',
    title: 'Metronidazole (Flagyl) × Ethanol (Tinctures / Hidden Food Alcohol): Acetaldehyde Toxicity',
    shortArcLabel: '⚡ Flagyl + Alcohol Shock',
    mechanism: 'Nitroimidazoles (metronidazole, ornidazole, tinidazole) potently block ALDH enzyme clearance of acetaldehyde.',
    symptoms: 'Flushing, severe nausea/vomiting, chest tightness, arrhythmia, and hypotensive shock.',
    safeAction: 'Zero alcohol (including cooking wine, liqueur chocolates, NyQuil, or herbal tinctures) while taking metronidazole and for 7 days after completion.',
    swapButton: '🔄 Swap to Alcohol-Free Huoxiang Oral Liquid'
  },
  'apap-ethanol-hepatotoxicity': {
    badge: '⛔ Acute Hepatotoxicity Redline',
    title: 'Acetaminophen (APAP) × Ethanol: Synergistic NAPQI Liver Necrosis',
    shortArcLabel: '⚡ Hepatic NAPQI Toxicity',
    mechanism: 'Ethanol induces hepatic CYP2E1 and depletes glutathione stores, funneling Acetaminophen into hepatotoxic NAPQI—even below 4000mg/day!',
    symptoms: 'Nausea, RUQ abdominal pain, followed at 24–72h by skyrocketing AST/ALT, jaundice, coagulopathy, and acute liver failure.',
    safeAction: 'Never combine Tylenol/APAP cold remedies with beer/wine or alcohol-based liquids (watch out for NyQuil’s built-in 10% alcohol and Huoxiang’s 45% alcohol!).',
    swapButton: '🔄 Swap to Alcohol-Free Huoxiang Oral Liquid'
  },
  'hidden-sulfonylurea-hypoglycemia': {
    badge: '⛔ Severe Hypoglycemic Coma',
    title: 'Xiaokewan (Hidden Glibenclamide) × Rx Sulfonylureas: Double Insulin Surge',
    shortArcLabel: '⚡ Dual Sulfonylurea Coma',
    mechanism: 'Xiaokewan is NOT pure herbal medicine—10 pills contain 2.5mg Glibenclamide (Glyburide). Stacking with glimepiride/gliclazide doubles beta-cell stimulation.',
    symptoms: 'Cold sweats, tremors, confusion, nocturnal seizures, and life-threatening hypoglycemic coma in older adults.',
    safeAction: 'Never add Xiaokewan on top of prescribed oral diabetes drugs without endocrinologist supervision.'
  },
  'cyp3a4-grapefruit-statin': {
    badge: '⛔ CYP3A4 Lock · Rhabdomyolysis',
    title: 'Grapefruit Juice × Atorvastatin / Simvastatin: Massive Statin Surge',
    shortArcLabel: '⚡ CYP3A4 Lock · Myopathy',
    mechanism: 'Grapefruit furanocoumarins irreversibly destroy gut-wall CYP3A4 for 24–72 hours, multiplying systemic statin exposure up to 10-fold.',
    symptoms: 'Diffuse muscle pain/weakness, sky-high creatine kinase (CK), dark tea-colored myoglobinuria, and acute kidney failure.',
    safeAction: 'Avoid grapefruit and pomelo hybrids completely while on atorvastatin/simvastatin (spacing doses by hours does NOT work!). Take with plain water.',
    swapButton: '🔄 Replace Grapefruit w/ Plain Warm Water'
  },
  'cyp3a4-grapefruit-ccb': {
    badge: '⛔ Severe Hypotension Crisis',
    title: 'Grapefruit Juice × Nifedipine / Felodipine: Uncontrolled BP Drop',
    shortArcLabel: '⚡ CYP3A4 Lock · Hypotension',
    mechanism: 'Irreversible gut CYP3A4 inactivation boosts dihydropyridine calcium-channel blocker bioavailability by 2–4x.',
    symptoms: 'Severe dizziness, flushing, reflex tachycardia, syncope falls, and myocardial ischemia.',
    safeAction: 'Eliminate grapefruit juice entirely while taking dihydropyridine blood pressure medications.',
    swapButton: '🔄 Replace Grapefruit w/ Plain Warm Water'
  },
  'cyp2c19-omeprazole-clopidogrel': {
    badge: '⛔ Stent Thrombosis Conflict',
    title: 'Omeprazole (Prilosec) × Clopidogrel (Plavix): CYP2C19 Blockade',
    shortArcLabel: '⚡ Prodrug Activation Blocked',
    mechanism: 'Clopidogrel requires hepatic CYP2C19 bioactivation to inhibit platelets; Omeprazole potently blocks CYP2C19, slashing antiplatelet protection by ~45%.',
    symptoms: 'Loss of antiplatelet efficacy, sharply elevating risk of coronary stent thrombosis, MI, or recurrent stroke.',
    safeAction: 'FDA/NMPA Warning: Do NOT pair Omeprazole or Esomeprazole with Plavix! Ask your physician for Pantoprazole or Rabeprazole if gastroprotection is needed.'
  },
  'warfarin-bleeding-amplifiers': {
    badge: '⛔ Major Hemorrhage Redline',
    title: 'Warfarin × NSAIDs / Metronidazole / Azithromycin: Uncontrolled INR Surge',
    shortArcLabel: '⚡ INR Spike & Hemorrhage',
    mechanism: 'NSAIDs erode GI mucosa and block platelets, while metronidazole & macrolides inhibit Warfarin metabolism, causing runaway INR.',
    symptoms: 'Gingival bleeding, ecchymoses, melena, hematemesis, or intracranial hemorrhage.',
    safeAction: 'Patients on Warfarin must never self-medicate with Ibuprofen, Aspirin, Excedrin, or Metronidazole; consult anticoagulation clinic and monitor INR.'
  },
  'nsaid-duplicate-gi-bleed': {
    badge: '🟠 Dual-NSAID GI Hemorrhage',
    title: 'Multiple NSAIDs Stacked (Advil/Ibuprofen + Aspirin/Excedrin/Aleve): Ulcer & Renal Injury',
    shortArcLabel: '⚠️ Multi-NSAID GI Bleed',
    mechanism: 'Stacking COX inhibitors offers zero extra fever/pain relief beyond ceiling, while multiplying peptic ulcer perforation & acute kidney injury 3–5x (Ibuprofen also blocks cardioprotective Aspirin!).',
    symptoms: 'Epigastric burning, black tarry stools (melena), hematemesis, oliguria.',
    safeAction: 'Use strictly ONE NSAID at a time! If on daily low-dose Aspirin, consult your cardiologist/pharmacist before taking Ibuprofen or Naproxen.'
  },
  'nsaid-clopidogrel-ethanol-bleed': {
    badge: '🟠 Synergistic GI Bleeding',
    title: 'NSAIDs × Plavix (Clopidogrel) / Alcohol: Mucosal Erosion + Impaired Clotting',
    shortArcLabel: '⚠️ Ulcer + Bleed Synergy',
    mechanism: 'NSAIDs strip gastric prostaglandin protection while ethanol corrodes capillaries and clopidogrel prevents platelet plug formation.',
    symptoms: 'Coffee-ground emesis, melena, acute upper GI bleeding.',
    safeAction: 'Avoid alcohol whenever taking NSAIDs; patients on Clopidogrel should avoid OTC Ibuprofen/Naproxen/Excedrin.'
  },
  'sympathomimetic-ephedra-hypertension': {
    badge: '🟠 Sympathetic Pressor Surge',
    title: 'Pseudoephedrine (Sudafed) × Ephedra Herbs / Multi-Decongestants: Hypertensive Spike',
    shortArcLabel: '⚠️ Sympathetic BP Surge',
    mechanism: 'Synthetic pseudoephedrine and botanical Ephedra alkaloids additively stimulate cardiovascular α/β-adrenergic receptors.',
    symptoms: 'Palpitations, tachycardia, acute blood pressure spike, headache, tremors, arrhythmia.',
    safeAction: 'Never combine Sudafed/Contac/Tylenol Cold with Ephedra-containing remedies (e.g., Lianhua Qingwen).'
  },
  'pressor-vs-antihypertensive': {
    badge: '🟠 Antagonizes BP Control',
    title: 'Decongestants / Ephedra / NSAIDs × Antihypertensives: Loss of Blood Pressure Control',
    shortArcLabel: '⚠️ Blunts BP Medication',
    mechanism: 'Vasoconstrictors directly raise BP while NSAIDs induce renal sodium/water retention, counteracting Nifedipine or diuretics.',
    symptoms: 'Refractory high blood pressure, headache, tachycardia.',
    safeAction: 'Hypertensive patients should choose decongestant-free single-agent Acetaminophen for fever and saline nasal spray for congestion.'
  },
  'antihistamine-sedation-stacking': {
    badge: '🟠 Severe Sedation · Drugged Driving',
    title: 'Multi-Antihistamine / Sedative / Alcohol Stacking: Impaired Driving & CNS Depression',
    shortArcLabel: '⚠️ Multi-Sedative Stacking',
    mechanism: 'Chlorpheniramine, Diphenhydramine (Benadryl/Theraflu/NyQuil), Cetirizine, Barbiturates, and Ethanol synergistically depress central H1/GABA pathways.',
    symptoms: 'Heavy somnolence, delayed braking reaction comparable to drunk driving, falls in seniors, urinary retention.',
    safeAction: 'Never stack standalone allergy pills (Zyrtec/Claritin/Benadryl) onto multi-symptom cold remedies! Strictly no driving or operating machinery.'
  },
  'mucolytic-plus-central-antitussive': {
    badge: '🟠 Airway Mucus Plugging Risk',
    title: 'Mucolytics (Ambroxol / NAC) × Strong Central Cough Suppressants (DXM / Opioids)',
    shortArcLabel: '⚠️ Thinned Phlegm Trapped',
    mechanism: 'Mucolytics liquefy large volumes of bronchial sputum for clearance, whereas DXM or opium suppresses the cough reflex needed to expel it.',
    symptoms: 'Worsening airway congestion, wheezing, retained secretions, secondary pneumonia risk.',
    safeAction: 'Productive wet cough: hydrate and use a mucolytic alone without suppressing the cough reflex.'
  },
  'montmorillonite-adsorption-trap': {
    badge: '🟡 Adsorbed & Wasted · Space 2h',
    title: 'Smecta (Montmorillonite Clay) × Co-Administered Oral Meds: Physical Adsorption',
    shortArcLabel: '⏳ Clay Adsorption · Space 2h',
    mechanism: 'Layered smectite clay non-selectively binds co-ingested antibiotics, antipyretics, and cardiovascular drugs in the gut lumen, carrying them out in stool.',
    symptoms: 'Subtherapeutic drug levels and treatment failure.',
    safeAction: 'Take oral antibiotics or chronic medications FIRST, then wait at least 2 hours before taking Smecta clay.'
  },
  'cation-chelation-antibiotic': {
    badge: '🟡 Chelation Failure · Space 2h',
    title: 'Dairy Milk / Calcium / Antacids × Levofloxacin / Doxycycline: Insoluble Chelation',
    shortArcLabel: '⏳ Ca²⁺/Mg²⁺ Chelation',
    mechanism: 'Polyvalent cations (Ca²⁺, Mg²⁺, Al³⁺) form non-absorbable chelates with fluoroquinolones and tetracyclines, dropping bioavailability by 50–80%.',
    symptoms: 'Antibiotic failure and bacterial resistance selection.',
    safeAction: 'Swallow fluoroquinolones or tetracyclines with plain water; separate milk, yogurt, calcium, and antacids by >=2 hours.',
    swapButton: '🔄 Replace Milk/Calcium w/ Plain Warm Water'
  },
  'glycyrrhiza-hypokalemia': {
    badge: '🟡 Hypokalemia & Na+ Retention',
    title: 'Licorice Preparations × Thiazide Diuretics (HCTZ): Potassium Depletion',
    shortArcLabel: '⚠️ Additive K+ Depletion',
    mechanism: 'Glycyrrhizin inhibits 11β-HSD2 (mineralocorticoid-like K+ wasting), compounding HCTZ-induced potassium loss.',
    symptoms: 'Muscle weakness, cramps, arrhythmias, elevated blood pressure.',
    safeAction: 'Avoid frequent licorice tablets or teas while on potassium-wasting diuretics.'
  },
  'apap-nsaid-blind-alternation': {
    badge: '🟡 Avoid Blind Co-Dosing',
    title: 'Acetaminophen × Ibuprofen/NSAIDs Co-Ingestion: Additive Hepatorenal Load',
    shortArcLabel: '⚠️ Avoid Routine Alternation',
    mechanism: 'Fever guidelines emphasize single-agent antipyretic therapy; routine simultaneous or alternating APAP + Ibuprofen increases dosing confusion and kidney stress during dehydration.',
    symptoms: 'Excessive diaphoresis, GI upset, renal perfusion stress.',
    safeAction: 'Select ONE single-ingredient fever reducer (either Acetaminophen OR Ibuprofen) dosed accurately with ample fluids.'
  },
  'caffeine-sympathomimetic-jitter': {
    badge: '🟡 Tachycardia & Jitters',
    title: 'High Caffeine (Excedrin / Espresso) × Decongestants: Adrenergic Overload',
    shortArcLabel: '⚠️ Caffeine + Pressor Jitters',
    mechanism: 'Caffeine + pseudoephedrine/ephedra synergistically stimulate cardiac β1 receptors and CNS arousal.',
    symptoms: 'Racing heart, hand tremors, anxiety, insomnia, acid reflux.',
    safeAction: 'Skip coffee and energy drinks while taking multi-symptom cold or migraine combos.',
    swapButton: '🔄 Replace Coffee w/ Plain Warm Water'
  },
  'herbal-cold-clearing-stacking': {
    badge: '🟡 GI Irritation from Stacked Herbs',
    title: 'Stacking Multiple Bitter-Cold Herbal Remedies: Acute GI Diarrhea',
    shortArcLabel: '⚠️ Redundant Cooling Herbs',
    mechanism: 'Overlapping honeysuckle, forsythia, isatis, gypsum, and rhubarb across multiple boxes irritates gut motility without extra antiviral benefit.',
    symptoms: 'Abdominal cramping, watery diarrhea, nausea.',
    safeAction: 'Use at most ONE symptom-matched herbal formula rather than mixing several packets.'
  }
};

export const PRESET_EN = {
  'apap-liver-crisis': {
    hashtag: '#FluComboLiverFailure',
    shortTitle: '4x Cold/Fever Stack · APAP 4680mg',
    scenario: 'High fever at 39.2°C: patient mixes two "herbal" cold teas (999 Granules + VC Yinqiao) with Tylenol ER 650mg + Night Cold tabs—unaware ALL FOUR contain Acetaminophen, hitting 4,680 mg/day (>4,000mg hepatotoxic redline) plus 4x sedating antihistamines!'
  },
  'disulfiram-huoxiang': {
    hashtag: '#CephalosporinTinctureShock',
    shortTitle: 'Cephalosporin + 45% Alc Tincture',
    scenario: 'Taking Cefixime for tonsillitis, then drinking a 10ml vial of Huoxiang summer-heat tincture—unaware it contains 40–50% ethanol! Triggers acute disulfiram-like hypotensive shock within 15 minutes (test the 1-click alcohol-free swap on the right).'
  },
  'toothache-metronidazole': {
    hashtag: '#FlagylLiqueurChocolateER',
    shortTitle: 'Metronidazole + Liqueur Candy',
    scenario: 'On Metronidazole (Flagyl) for wisdom-tooth pain, assuming "only cephalosporins interact with alcohol", then eating liqueur chocolates—nitroimidazoles potently lock ALDH and trigger emergency disulfiram reactions!'
  },
  'hidden-tcm-hypoglycemia': {
    hashtag: '#HiddenDrugInHerbalPills',
    shortTitle: 'Herbal Xiaokewan + Rx Sulfonylurea',
    scenario: 'An older adult on prescribed Glimepiride adds "natural herbal" Xiaokewan pills—unaware every 10 pills hide 2.5mg Glibenclamide (Glyburide), causing severe nocturnal hypoglycemic coma.'
  },
  'double-nsaid-bleed': {
    hashtag: '#TripleNSAIDStomachBleed',
    shortTitle: 'Ibuprofen + Saridon + Aspirin',
    scenario: 'Migraine & fever: stacking Ibuprofen (Advil/Fenbid) with Saridon on top of daily Aspirin—triple COX inhibition strips gastric mucosal prostaglandins, risking acute upper GI hemorrhage.'
  },
  'drugged-driving-sedation': {
    hashtag: '#DruggedDrivingAntihistamines',
    shortTitle: 'Rhinitis Tabs + Night Cold + Zyrtec',
    scenario: 'Spring allergy flare before highway driving: combining "herbal" Biyankang (hides 4mg chlorpheniramine) + Nighttime Cold tab (diphenhydramine) + Zyrtec—triple CNS H1 blockade impairs reaction like drunk driving!'
  },
  'grapefruit-statin-ccb': {
    hashtag: '#GrapefruitStatinCYP3A4Lock',
    shortTitle: 'Lipitor + Nifedipine + Grapefruit',
    scenario: 'Fresh grapefruit juice at breakfast alongside Atorvastatin and Nifedipine XL—furanocoumarins irreversibly destroy gut CYP3A4 for 72h, causing severe hypotension and rhabdomyolysis risk!'
  },
  'diarrhea-adsorption-fail': {
    hashtag: '#AntibioticChelatedAndAdsorbed',
    shortTitle: 'Smecta Clay + Levofloxacin + Milk',
    scenario: 'Acute gastroenteritis: swallowing Levofloxacin together with Smecta clay washed down with warm milk—clay adsorbs the drug while dairy calcium chelates the quinolone, leaving near-zero absorption!'
  }
};

export const QUIZ_EN = {
  q1: {
    question: 'You are taking Metronidazole (Flagyl) for a dental infection on a hot afternoon. Is it safe to drink a vial of Huoxiang Zhengqi Water tincture?',
    options: [
      'Yes—only cephalosporins interact with alcohol, not metronidazole',
      'No! Metronidazole blocks acetaldehyde metabolism, and Huoxiang Water contains 40–50% ethanol (disulfiram shock!)',
      'Safe as long as you space them by 1 hour'
    ],
    explanation: 'Metronidazole potently inhibits ALDH just like cephalosporins, and Huoxiang "Water" tincture is 40–50% alcohol! Always choose the Alcohol-Free Oral Liquid formulation or plain water.'
  },
  q2: {
    question: 'With a 38.9°C fever, you drank 999 Cold Granules + 2 VC Yinqiao tablets an hour ago. Can you add a 650mg Tylenol ER caplet right now?',
    options: [
      'Yes—combining herbal teas with Western Tylenol works faster',
      'No! Both "herbal" remedies hide Acetaminophen (200mg + 210mg); adding 650mg pushes a single dose to 1,060mg!',
      'Yes, if washed down with espresso'
    ],
    explanation: '999 Granules (200mg APAP) and VC Yinqiao (210mg APAP/2 tabs) are herbal-western combos! Adding 650mg Tylenol exceeds the 1,000mg single-dose safety ceiling and risks liver injury.'
  },
  q3: {
    question: 'Grandpa takes Glimepiride daily for Type 2 diabetes and wants to add 10 "herbal" Xiaokewan pills per meal for extra control. Safe?',
    options: [
      'Dangerous! Every 10 Xiaokewan pills contain 2.5mg Glibenclamide (Glyburide), risking severe hypoglycemic coma',
      'Safe—herbal pills only nourish yin gently',
      'Safe if taken right after dinner'
    ],
    explanation: 'Xiaokewan contains potent long-acting glibenclamide. Stacking two sulfonylureas frequently causes life-threatening nocturnal hypoglycemia in seniors.'
  },
  q4: {
    question: 'A coronary stent patient on Plavix (Clopidogrel) has acid reflux. Can they self-medicate with OTC Prilosec (Omeprazole)?',
    options: [
      'Yes—stomach pills never affect heart medications',
      'No! Omeprazole blocks CYP2C19 needed to activate Clopidogrel, raising stent thrombosis risk (consult MD for Pantoprazole/Rabeprazole)',
      'Safe if capsules are opened'
    ],
    explanation: 'Clopidogrel is an inactive prodrug requiring hepatic CYP2C19 activation. Omeprazole and Esomeprazole inhibit CYP2C19 and blunt antiplatelet efficacy.'
  },
  q5: {
    question: 'If you drink fresh grapefruit juice at 8 AM, is it safe to take Atorvastatin (Lipitor) or Nifedipine at 9 PM?',
    options: [
      'Yes—13 hours is plenty of time for digestion',
      'No! Grapefruit furanocoumarins irreversibly destroy gut CYP3A4 for 24–72 hours; avoid grapefruit completely during therapy',
      'Yes, if paired with a calcium tablet'
    ],
    explanation: 'Unlike reversible competition, furanocoumarins permanently inactivate gut-wall CYP3A4 until the body synthesizes new enzyme (~3 days).'
  },
  q6: {
    question: 'For bacterial diarrhea prescribed Levofloxacin and Smecta (montmorillonite clay), what is the correct administration?',
    options: [
      'Mix both into a glass of warm milk to soothe the stomach',
      'Take Levofloxacin with plain water, wait >=2 hours before Smecta clay, and avoid dairy within 2 hours',
      'Take Smecta first and Levofloxacin 5 minutes later'
    ],
    explanation: 'Smecta clay physically adsorbs oral drugs, while milk calcium chelates fluoroquinolones into insoluble precipitates!'
  },
  q7: {
    question: 'You have thick yellow phlegm and are taking Ambroxol (Mucosolvan) to thin mucus. Should you add Dextromethorphan (DXM) to stop coughing?',
    options: [
      'Avoid combining! Suppressing the cough reflex after liquefying heavy phlegm can trap mucus in airways',
      'Yes—thinning + suppressing clears bronchitis fastest',
      'Add Compound Licorice Opium tabs too'
    ],
    explanation: 'Liquefied bronchial secretions require an intact cough reflex for clearance; strong central antitussives are reserved for dry coughs.'
  },
  q8: {
    question: 'Before a 200km highway drive, is it safe to take 4 Biyankang herbal sinus tablets + 1 Kuaike cold capsule?',
    options: [
      'Safe—sinus herbs and daytime capsules do not cause drowsiness',
      'Hazardous! Biyankang (4mg chlorpheniramine) + Kuaike (2mg chlorpheniramine + amantadine) doubles 1st-gen sedating antihistamines!',
      'Safe with half a beer'
    ],
    explanation: 'Hidden 1st-gen antihistamines severely slow reaction time and visual tracking—never drive after taking Chlorpheniramine or Diphenhydramine.'
  }
};
