/**
 * BianYao (辨药) — Clinical Interaction Rules, 8 Hot-Search Tragedy Presets & Scenario Quiz
 */

export const CONFLICT_RULES = [
  {
    id: 'disulfiram-cephalosporin-ethanol',
    severity: 'critical',
    badge: '⛔ 致命双硫仑红线',
    title: '头孢菌素 × 乙醇（含藿香正气水/隐形酒食）：双硫仑样休克',
    shortArcLabel: '⚡ 双硫仑休克红线',
    moleculesA: ['cephalosporin'],
    moleculesB: ['ethanol'],
    mechanism: '头孢类药物抑制肝脏乙醛脱氢酶（ALDH），使酒精代谢中间产物“乙醛”在体内暴增 5–10 倍，引发剧烈中毒反应。',
    symptoms: '服后 5–30 分钟即可出现面部潮红、眼结膜充血、剧烈搏动性头痛、心率飙升、呼吸困难、血压骤降甚至过敏性休克死亡。',
    safeAction: '立即停止同服！服头孢期间及停药后至少 7 天内严禁饮酒、严禁喝藿香正气水/十滴水、忌食酒心巧克力/醉虾。若需解暑化湿，请换用【藿香正气口服液（无醇版）】。',
    swapSuggestion: {
      fromItemId: 'huoxiang-water',
      toItemId: 'huoxiang-oral',
      buttonLabel: '🔄 一键替换为「藿香正气口服液(无醇版)」'
    }
  },
  {
    id: 'disulfiram-nitroimidazole-ethanol',
    severity: 'critical',
    badge: '⛔ 致命双硫仑红线',
    title: '甲硝唑/奥硝唑 × 乙醇（含藿香正气水/酒心食品）：牙痛药双硫仑休克',
    shortArcLabel: '⚡ 牙痛药双硫仑红线',
    moleculesA: ['nitroimidazole'],
    moleculesB: ['ethanol'],
    mechanism: '甲硝唑、替硝唑、奥硝唑虽名字不带“头孢”，但同样强力阻断乙醛脱氢酶，遇微量乙醇即可诱发典型双硫仑样反应！',
    symptoms: '面色紫红、胸闷气短、恶心剧吐、心律失常、低血压休克。',
    safeAction: '治牙痛服用甲硝唑/奥硝唑期间及停药后 7 天内滴酒不沾，避开藿香正气水、十滴水、酒心巧克力与酒酿！解暑可改用无醇版藿香正气口服液。',
    swapSuggestion: {
      fromItemId: 'huoxiang-water',
      toItemId: 'huoxiang-oral',
      buttonLabel: '🔄 一键替换为「藿香正气口服液(无醇版)」'
    }
  },
  {
    id: 'apap-ethanol-hepatotoxicity',
    severity: 'critical',
    badge: '⛔ 急性肝损伤红线',
    title: '对乙酰氨基酚 (APAP) × 乙醇：毒性代谢物 NAPQI 肝脏双重暴击',
    shortArcLabel: '⚡ 肝坏死协同毒性',
    moleculesA: ['apap'],
    moleculesB: ['ethanol'],
    mechanism: '酒精诱导肝脏 CYP2E1 酶活性并耗竭谷胱甘肽储备，使对乙酰氨基酚大量转化为剧毒代谢物 NAPQI，即使未超 4000mg 也可触发急性肝衰竭！',
    symptoms: '早期恶心厌食、右上腹隐痛，24–72 小时后转氨酶飙升、黄疸、凝血障碍甚至肝性脑病。',
    safeAction: '吃任何含对乙酰氨基酚的退烧药或感冒药（含999感冒灵、维C银翘片、泰诺、快克、散利痛）前后严禁饮酒，也切勿同服含醇藿香正气水。',
    swapSuggestion: {
      fromItemId: 'huoxiang-water',
      toItemId: 'huoxiang-oral',
      buttonLabel: '🔄 一键替换为「藿香正气口服液(无醇版)」'
    }
  },
  {
    id: 'hidden-sulfonylurea-hypoglycemia',
    severity: 'critical',
    badge: '⛔ 重度低血糖昏迷',
    title: '消渴丸（隐形格列本脲）× 降糖西药：双磺脲叠加致死性低血糖',
    shortArcLabel: '⚡ 双倍促胰岛素低血糖',
    moleculesA: ['glibenclamide'],
    moleculesB: ['glibenclamide'],
    requiresDistinctItems: true,
    mechanism: '消渴丸并非纯中药！每 10 丸内含 2.5mg 强效长效磺脲西药“格列本脲”。与格列美脲/格列齐特等同服相当于双倍猛踩胰岛素油门。',
    symptoms: '冷汗淋漓、心慌手抖、意识模糊、夜间熟睡中陷入重度低血糖脑损伤或昏迷。',
    safeAction: '切勿将消渴丸当作“无副作用中药调理品”私自加在常规降糖方案之上！调整降糖药必须由内分泌科医生统一核算。'
  },
  {
    id: 'cyp3a4-grapefruit-statin',
    severity: 'critical',
    badge: '⛔ CYP3A4酶锁死中毒',
    title: '西柚（葡萄柚汁）× 阿托伐他汀/辛伐他汀：血药浓度暴增致横纹肌溶解',
    shortArcLabel: '⚡ CYP3A4锁死·肌溶解',
    moleculesA: ['furanocoumarin'],
    moleculesB: ['statin_cyp3a4'],
    mechanism: '西柚呋喃香豆素不可逆灭活肠道壁 CYP3A4 酶长达 24–72 小时，阻断他汀首过消除，使进入血液的药量暴增数倍至十余倍！',
    symptoms: '不明原因大腿/肩背部肌肉酸痛无力、肌酸激酶（CK）飙升、茶色/酱油色尿（肌红蛋白尿）及急性肾衰竭。',
    safeAction: '服阿托伐他汀、辛伐他汀期间全程禁食西柚及西柚汁（错开几小时也没用！）。送服请用温白开水。',
    swapSuggestion: {
      fromItemId: 'grapefruit',
      toItemId: 'warm-water',
      buttonLabel: '🔄 撤下西柚汁，改用「40℃温白开水」'
    }
  },
  {
    id: 'cyp3a4-grapefruit-ccb',
    severity: 'critical',
    badge: '⛔ 恶性低血压红线',
    title: '西柚（葡萄柚汁）× 硝苯地平/地平类降压药：血压断崖下跌晕厥',
    shortArcLabel: '⚡ CYP3A4锁死·低血压',
    moleculesA: ['furanocoumarin'],
    moleculesB: ['ccb_cyp3a4'],
    mechanism: '二氢吡啶类钙通道阻滞剂（硝苯地平、非洛地平等）经 CYP3A4 代谢，西柚锁死该酶后导致降压药生物利用度激增 2–4 倍。',
    symptoms: '剧烈头晕目眩、面色潮红、反射性心动过速、体位性低血压跌倒甚至心肌缺血。',
    safeAction: '服地平类降压药期间严禁饮用西柚汁或食用西柚、杨桃。',
    swapSuggestion: {
      fromItemId: 'grapefruit',
      toItemId: 'warm-water',
      buttonLabel: '🔄 撤下西柚汁，改用「40℃温白开水」'
    }
  },
  {
    id: 'cyp2c19-omeprazole-clopidogrel',
    severity: 'critical',
    badge: '⛔ 支架血栓高危冲突',
    title: '奥美拉唑 × 氯吡格雷（波立维）：CYP2C19 酶受抑致抗血栓失效',
    shortArcLabel: '⚡ 阻断活化·血栓风险',
    moleculesA: ['omeprazole_ppi'],
    moleculesB: ['clopidogrel'],
    mechanism: '氯吡格雷是无活性前体药，必须依靠肝脏 CYP2C19 酶转化为活性代谢物才能抗血小板；奥美拉唑强力抢占抑制 CYP2C19，导致波立维药效衰减近半！',
    symptoms: '抗血小板保护失效，显著增加心脏冠脉支架内再狭窄、急性心肌梗死或脑梗复发风险。',
    safeAction: '国家药监局与FDA黑框级警示：服氯吡格雷期间如需护胃PPI，请找医生换用不抑制 CYP2C19 的【雷贝拉唑】或【泮托拉唑】，严禁自行买奥美拉唑/艾司奥美拉唑同服！'
  },
  {
    id: 'warfarin-bleeding-amplifiers',
    severity: 'critical',
    badge: '⛔ 致命内出血红线',
    title: '华法林 × 解热镇痛药(NSAIDs/高量APAP)/甲硝唑/阿奇霉素：INR 失控大出血',
    shortArcLabel: '⚡ 抗凝失控大出血',
    moleculesA: ['warfarin'],
    moleculesB: ['nsaid', 'nitroimidazole', 'macrolide'],
    mechanism: 'NSAIDs同时破坏胃黏膜并抑制血小板聚集；甲硝唑与大环内酯强抑制华法林代谢清除，双重夹击使凝血酶原时间（INR）急剧升高。',
    symptoms: '牙龈出血不止、皮肤大片瘀斑、黑便柏油样便、呕血甚至颅内出血。',
    safeAction: '服华法林患者严禁自行加服布洛芬、阿司匹林、散利痛或甲硝唑！任何感冒发烧用药前必须由医师/药师核查并加密监测 INR。'
  },
  {
    id: 'nsaid-duplicate-gi-bleed',
    severity: 'high',
    badge: '🟠 胃出血/肾损伤预警',
    title: '多源 NSAIDs 止痛退烧药叠加：镇痛天花板效应 + 胃黏膜崩溃出血',
    shortArcLabel: '⚠️ 双NSAIDs伤胃伤肾',
    moleculesA: ['nsaid'],
    moleculesB: ['nsaid'],
    requiresDistinctItems: true,
    mechanism: '布洛芬、阿司匹林、散利痛(异丙安替比林)、双氯芬酸、洛索洛芬、塞来昔布、重感灵(安乃近)同属解热镇痛抗炎药，抑制保护胃黏膜的前列腺素合成；叠加后止痛不翻倍，消化道溃疡穿孔与急性肾损伤风险飙升 3–5 倍！（布洛芬还会削弱阿司匹林抗血栓作用）。',
    symptoms: '上腹灼痛、反酸恶心、黑便、消化道出血、少尿水肿。',
    safeAction: '退烧止痛永远只选一种单一成分药物！若长期吃小剂量阿司匹林护心，需止痛前请咨询心内科/药师（切勿同吞布洛芬）。'
  },
  {
    id: 'nsaid-clopidogrel-ethanol-bleed',
    severity: 'high',
    badge: '🟠 消化道出血高危',
    title: 'NSAIDs（布洛芬/散利痛等）× 氯吡格雷 / 酒精：胃黏膜出血风险倍增',
    shortArcLabel: '⚠️ 黏膜侵蚀+凝血受抑',
    moleculesA: ['nsaid'],
    moleculesB: ['clopidogrel', 'ethanol'],
    mechanism: 'NSAIDs 剥夺胃黏膜前列腺素保护屏障，酒精直接腐蚀胃壁毛细血管，氯吡格雷阻断血小板止血，一旦发生微小糜烂极易演变为上消化道大出血。',
    symptoms: '胃痛呕吐咖啡色物、柏油样黑便、贫血乏力。',
    safeAction: '服止痛退烧药期间严禁饮酒；抗血小板慢病患者避免自行服用布洛芬、双氯芬酸或散利痛。'
  },
  {
    id: 'sympathomimetic-ephedra-hypertension',
    severity: 'high',
    badge: '🟠 心血管升压预警',
    title: '伪麻黄碱 × 中药麻黄 / 多源缩血管剂：交感风暴与血压骤升',
    shortArcLabel: '⚠️ 双麻黄升压心悸',
    moleculesA: ['pseudoephedrine'],
    moleculesB: ['ephedra', 'pseudoephedrine'],
    requiresDistinctItems: true,
    mechanism: '西药复方中的盐酸伪麻黄碱（泰诺、白加黑、康泰克）与中药麻黄（连花清瘟、鼻炎康、麻杏止咳）药理同源，叠加激活 α/β 肾上腺素受体，导致全身血管剧烈收缩。',
    symptoms: '心慌心悸、脉搏过速、血压急剧飙升、剧烈头痛、失眠手抖，严重时诱发心绞痛或脑血管意外。',
    safeAction: '吃连花清瘟或麻杏止咳糖浆期间，切勿再叠吃含“麻”字的复方感冒药（泰诺、白加黑、新康泰克）！'
  },
  {
    id: 'pressor-vs-antihypertensive',
    severity: 'high',
    badge: '🟠 升压拮抗降压药',
    title: '伪麻黄碱/麻黄/NSAIDs × 降压药（硝苯地平/珍菊降压片）：血压失控波动',
    shortArcLabel: '⚠️ 拮抗降压药效',
    moleculesA: ['ccb_cyp3a4', 'clonidine_hctz'],
    moleculesB: ['pseudoephedrine', 'ephedra', 'nsaid'],
    mechanism: '伪麻黄碱与麻黄直接收缩血管升血压，NSAIDs 引起肾脏水钠潴留并抑制扩血管前列腺素，均会抵消降压药效果，导致高血压患者血压反跳失控。',
    symptoms: '服降压药后血压依然居高不下、头胀耳鸣、心率加快。',
    safeAction: '高血压患者感冒发烧首选不含“伪麻黄碱/麻黄”且不伤肾水钠的单一【对乙酰氨基酚（必理通/泰诺林）】，鼻塞可用生理盐水洗鼻替代缩血管口服药，并严密早晚测血压。'
  },
  {
    id: 'antihistamine-sedation-stacking',
    severity: 'high',
    badge: '🟠 重度嗜睡·药驾高危',
    title: '多源抗组胺药 / 镇静剂 / 酒精叠加：中枢深度抑制与“药驾”危机',
    shortArcLabel: '⚠️ 多重中枢嗜睡叠加',
    moleculesA: ['chlorpheniramine', 'diphenhydramine', 'barbiturate', 'opioid_antitussive'],
    moleculesB: ['chlorpheniramine', 'diphenhydramine', 'cetirizine', 'loratadine', 'ethanol', 'barbiturate', 'opioid_antitussive'],
    requiresDistinctItems: true,
    mechanism: '扑尔敏（藏在999、维C银翘、鼻炎康、泰诺中）、苯海拉明（白加黑夜片）、西替利嗪、异戊巴比妥及乙醇穿透血脑屏障协同抑制中枢神经系统。',
    symptoms: '难以抗拒的困倦嗜睡、反应时间延长（堪比血液酒精超标酒驾）、头晕步态不稳（老人易跌倒骨折）、口干便秘、排尿困难，重者呼吸抑制。',
    safeAction: '已服含“敏/扑/苯”感冒药或鼻炎康时，切勿再加吃开瑞坦、仙特明或扑尔敏！服药后严禁驾车、骑电动车及高空机械作业。'
  },
  {
    id: 'mucolytic-plus-central-antitussive',
    severity: 'high',
    badge: '🟠 稀痰堵塞气道预警',
    title: '祛痰药（氨溴索/乙酰半胱氨酸）× 强镇咳药（右美沙芬/复方甘草片）：痰堵风险',
    shortArcLabel: '⚠️ 化稀浓痰却锁死咳嗽',
    moleculesA: ['mucolytic'],
    moleculesB: ['dextromethorphan', 'opioid_antitussive'],
    mechanism: '氨溴索（沐舒坦）和乙酰半胱氨酸（富露施）会将大量黏痰裂解稀释等待咳出；若同时吃右美沙芬（或含“美”字的泰诺/白加黑、复方甘草片）强行关闭延髓咳嗽反射，稀化的痰液无法排出会淤积在支气管内！',
    symptoms: '喉间痰鸣音加重、胸闷憋气、排痰困难甚至继发肺部感染或气道阻塞（老人与幼儿尤甚）。',
    safeAction: '遵循“有痰只化痰、无痰才镇咳”原则：痰多黏稠时单用氨溴索/富露施多喝温水促排，不要同服含右美沙芬或阿片粉的镇咳药！'
  },
  {
    id: 'montmorillonite-adsorption-trap',
    severity: 'moderate',
    badge: '🟡 物理吸附失效·需隔2h',
    title: '蒙脱石散 × 其他口服药同吞：强力纳米吸附导致同服药物“全白吃”',
    shortArcLabel: '⏳ 物理吸附·须隔2小时',
    moleculesA: ['montmorillonite'],
    moleculesB: [
      'apap', 'nsaid', 'fluoroquinolone', 'tetracycline', 'macrolide',
      'cephalosporin', 'amoxicillin', 'nitroimidazole', 'ccb_cyp3a4',
      'statin_cyp3a4', 'clopidogrel', 'warfarin', 'glibenclamide'
    ],
    mechanism: '蒙脱石散具有层纹状结构与非均匀电荷分布，不仅吸附肠道病毒毒素，也会无差别把同时吞下的抗菌药、退烧药、慢病药分子牢牢吸附包裹随粪便排出！',
    symptoms: '同服的抗菌药、退烧药或降压抗凝药血药浓度大幅下降，感染退热久治不愈。',
    safeAction: '黄金间隔法则：先吃其他口服药（如左氧氟沙星或慢病药），等待 1.5–2 小时药物吸收完毕后，再单独冲服蒙脱石散！'
  },
  {
    id: 'cation-chelation-antibiotic',
    severity: 'moderate',
    badge: '🟡 螯合沉淀失效·需隔2h',
    title: '牛奶/钙片/铝镁胃药 × 左氧氟沙星/多西环素：金属离子螯合使抗菌药报废',
    shortArcLabel: '⏳ 钙镁螯合沉淀失效',
    moleculesA: ['polyvalent_cation'],
    moleculesB: ['fluoroquinolone', 'tetracycline', 'macrolide'],
    mechanism: 'Ca²⁺、Mg²⁺、Al³⁺ 等多价金属阳离子会与喹诺酮类（沙星）和四环素类药物分子上的羰基/羟基形成不溶性螯合物沉淀，肠道根本无法吸收（吸收率可暴跌 50%–80%）。',
    symptoms: '抗菌治疗失败、感染迁延反复甚至诱导耐药菌产生。',
    safeAction: '绝对不要用牛奶、酸奶送服抗菌药！服左氧氟沙星、多西环素前后至少间隔 2 小时再喝牛奶或吃钙片/铝碳酸镁。',
    swapSuggestion: {
      fromItemId: 'milk-calcium',
      toItemId: 'warm-water',
      buttonLabel: '🔄 撤下牛奶钙片，改用「40℃温白开水」送服'
    }
  },
  {
    id: 'glycyrrhiza-hypokalemia',
    severity: 'moderate',
    badge: '🟡 低血钾与水钠潴留',
    title: '多源甘草制剂 × 排钾利尿降压药（珍菊降压片）：假性醛固酮增多与低血钾',
    shortArcLabel: '⚠️ 叠加排钾升压',
    moleculesA: ['glycyrrhiza'],
    moleculesB: ['clonidine_hctz'],
    mechanism: '甘草甜素代谢物抑制 11β-HSD2 酶，产生类盐皮质激素效应（保钠排钾升血压），与珍菊降压片内的氢氯噻嗪排钾效应叠加，加速血钾流失。',
    symptoms: '四肢软弱无力、肌肉痉挛、腹胀、心律失常及血压波动。',
    safeAction: '服用含氢氯噻嗪类降压药的长辈，避免长期或同服复方甘草片、甘草凉茶及多盒含甘草中成药。'
  },
  {
    id: 'apap-nsaid-blind-alternation',
    severity: 'moderate',
    badge: '🟡 不推荐盲目混吃/交替',
    title: '对乙酰氨基酚 × 布洛芬/NSAIDs 同服：肝肾双重代谢负担（指南不推荐自行联用）',
    shortArcLabel: '⚠️ 退烧药勿混吃交替',
    moleculesA: ['apap'],
    moleculesB: ['nsaid'],
    requiresDistinctItems: true,
    mechanism: '国内外发热管理指南均强调：单一退热药足以控制绝大多数发热。将泰诺林与美林/芬必得同吃或频繁交替，退热获益极有限，却在发烧出汗脱水状态下显著增加肝肾急性损伤与给药记错剂量的风险！',
    symptoms: '体温骤降伴大量虚汗脱水、胃部不适、肝肾负担加重。',
    safeAction: '发烧只需选定【对乙酰氨基酚】或【布洛芬】其中一种按说明书间隔（4–6h 或 6–8h）规律服用并多补水；吃退烧药目的是缓解不适而非强行把体温压回36.5℃。'
  },
  {
    id: 'caffeine-sympathomimetic-jitter',
    severity: 'moderate',
    badge: '🟡 心悸手抖失眠预警',
    title: '高剂量咖啡因（散利痛/美式浓茶）× 复方感冒药：交感兴奋过载',
    shortArcLabel: '⚠️ 咖啡因过载心悸',
    moleculesA: ['caffeine'],
    moleculesB: ['pseudoephedrine', 'ephedra'],
    requiresDistinctItems: true,
    mechanism: '咖啡因阻断腺苷受体并促儿茶酚胺释放，与伪麻黄碱或麻黄协同刺激心脏 β1 受体。',
    symptoms: '心跳过速心慌、手部细微震颤、焦虑烦躁、夜间彻夜失眠、反酸胃痛。',
    safeAction: '服感冒药与止痛药期间暂停饮用美式咖啡、浓茶与功能饮料，改喝温白开水休息助愈。',
    swapSuggestion: {
      fromItemId: 'coffee-tea',
      toItemId: 'warm-water',
      buttonLabel: '🔄 撤下咖啡浓茶，改用「40℃温白开水」'
    }
  },
  {
    id: 'herbal-cold-clearing-stacking',
    severity: 'moderate',
    badge: '🟡 寒凉中药重复伤胃',
    title: '多种清热解毒中成药盲目叠吃（连花清瘟+双黄连+板蓝根等）：苦寒败胃腹泻',
    shortArcLabel: '⚠️ 苦寒清热叠加伤脾胃',
    moleculesA: ['herbal_clearing'],
    moleculesB: ['herbal_clearing'],
    requiresDistinctItems: true,
    minSharedCount: 2,
    mechanism: '中医中成药讲究辨证单选；金银花、连翘、板蓝根、黄芩、石膏、大黄等苦寒药味在多盒中成药里高度重叠，叠吃并不能“双倍抗病毒”，反而重创胃肠黏膜动力。',
    symptoms: '腹痛肠鸣、水样腹泻、胃寒呕吐、食欲大减。',
    safeAction: '同类清热解毒中成药最多只选一种对症服用，切忌“三四种冲剂一起泡水喝”！'
  }
];

export const TRAGEDY_PRESETS = [
  {
    id: 'apap-liver-crisis',
    hashtag: '#感冒药混吃致急性肝衰竭#',
    shortTitle: '四药叠吃 · APAP破红线',
    severity: 'critical',
    population: 'adult',
    tray: [
      { id: '999-ganmaoling', dailyDoses: 3 },
      { id: 'vc-yinqiao', dailyDoses: 3 },
      { id: 'tylenol-er', dailyDoses: 3 },
      { id: 'bufferin-dn', dailyDoses: 3 }
    ],
    scenario: '高烧 39.2℃ 急着退烧上班：冲泡“中成药”999感冒灵 + 维C银翘片，又吃退烧药泰诺林 + 日夜百服咛——殊不知 4 盒药全含对乙酰氨基酚，单日累计高达 4680 mg 冲破 4000mg 急性肝坏死红线，扑尔敏/苯海拉明更四重叠加！'
  },
  {
    id: 'disulfiram-huoxiang',
    hashtag: '#头孢配藿香正气水休克#',
    shortTitle: '头孢+藿香正气水 · 休克',
    severity: 'critical',
    population: 'adult',
    tray: [
      { id: 'cefixime', dailyDoses: 2 },
      { id: 'huoxiang-water', dailyDoses: 2 }
    ],
    scenario: '扁桃体发炎吃了头孢克肟，中午闷热头晕顺手喝下一支藿香正气水——忽略了藿香正气水含 40%–50% 药用乙醇，15分钟内诱发双硫仑样过敏性休克！（可在右侧一键替换为无醇口服液对比）。'
  },
  {
    id: 'toothache-metronidazole',
    hashtag: '#牙痛甲硝唑配酒心巧克力#',
    shortTitle: '甲硝唑+酒心糖 · 双硫仑',
    severity: 'critical',
    population: 'adult',
    tray: [
      { id: 'metronidazole', dailyDoses: 3 },
      { id: 'alcohol-food', dailyDoses: 1 }
    ],
    scenario: '智齿发炎吃甲硝唑止痛消炎，以为“不是头孢就不怕”，下午吃了两颗酒心巧克力/一碗酒酿圆子——甲硝唑同样强锁乙醛脱氢酶，隐形乙醇照样触发急诊抢救！'
  },
  {
    id: 'hidden-tcm-hypoglycemia',
    hashtag: '#中成药里居然含强效西药#',
    shortTitle: '消渴丸+降糖药 · 昏迷',
    severity: 'critical',
    population: 'adult',
    tray: [
      { id: 'xiaokewan', dailyDoses: 3 },
      { id: 'sulfonylurea-dm', dailyDoses: 2 }
    ],
    scenario: '家里长辈按医嘱吃格列美脲降糖，听说“消渴丸是纯中药滋阴补肾”便自行加服——不知每10丸消渴丸实含 2.5mg 强效西药格列本脲，双磺脲叠加导致半夜重度低血糖昏迷！'
  },
  {
    id: 'double-nsaid-bleed',
    hashtag: '#止痛退烧药叠吃胃大出血#',
    shortTitle: '布洛芬+散利痛+阿司匹林',
    severity: 'high',
    population: 'adult',
    tray: [
      { id: 'fenbid', dailyDoses: 2 },
      { id: 'saridon', dailyDoses: 3 },
      { id: 'aspirin', dailyDoses: 1 }
    ],
    scenario: '偏头痛伴发热：吃了芬必得(布洛芬)觉得起效慢又加吃散利痛(含异丙安替比林+APAP)，且日常在吃阿司匹林——三重 NSAIDs 剥夺胃黏膜保护层，极易诱发急性消化道大出血！'
  },
  {
    id: 'drugged-driving-sedation',
    hashtag: '#吃鼻炎感冒药开车如酒驾#',
    shortTitle: '鼻炎康+白加黑+仙特明',
    severity: 'high',
    population: 'adult',
    tray: [
      { id: 'biyankang', dailyDoses: 3 },
      { id: 'baijiahei', dailyDoses: 3 },
      { id: 'cetirizine', dailyDoses: 1 }
    ],
    scenario: '换季鼻炎加重：出门前吃4片“中成药”鼻炎康（实含4mg扑尔敏）+ 白加黑片（含苯海拉明）+ 仙特明（西替利嗪）——三重抗组胺穿透血脑屏障，高速行车反应迟钝堪比酒驾！'
  },
  {
    id: 'grapefruit-statin-ccb',
    hashtag: '#降压降脂药配西柚汁中毒#',
    shortTitle: '他汀+地平降压+西柚汁',
    severity: 'critical',
    population: 'adult',
    tray: [
      { id: 'atorvastatin', dailyDoses: 1 },
      { id: 'nifedipine', dailyDoses: 1 },
      { id: 'grapefruit', dailyDoses: 1 }
    ],
    scenario: '养生早餐鲜榨西柚汁配阿托伐他汀与硝苯地平控释片——西柚呋喃香豆素不可逆灭活肠道 CYP3A4 酶达72小时，药效失控放大引发恶性低血压与横纹肌溶解！'
  },
  {
    id: 'diarrhea-adsorption-fail',
    hashtag: '#拉肚子一把药混牛奶全白吃#',
    shortTitle: '蒙脱石散+沙星+纯牛奶',
    severity: 'moderate',
    population: 'adult',
    tray: [
      { id: 'montmorillonite', dailyDoses: 3 },
      { id: 'levofloxacin', dailyDoses: 1 },
      { id: 'milk-calcium', dailyDoses: 1 }
    ],
    scenario: '急性细菌性肠炎：把左氧氟沙星跟蒙脱石散同一口吞下，还喝热牛奶“养胃”——蒙脱石散物理吸走抗菌药，牛奶钙离子与沙星螯合成沉淀，整顿药几乎零吸收！'
  }
];

export const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: '牙痛去口腔科配了「甲硝唑片」，中午天热中暑头晕，能喝一支「藿香正气水」解暑吗？',
    options: [
      '可以，只有头孢不能配酒，甲硝唑不是头孢',
      '绝对不行！甲硝唑同样抑制乙醛代谢，藿香正气水含40%-50%酒精会诱发双硫仑休克',
      '只要隔开 1 小时喝就完全没问题'
    ],
    answerIndex: 1,
    explanation: '高危误区！甲硝唑、替硝唑、奥硝唑虽不叫头孢，但同样强力阻断乙醛脱氢酶；而“藿香正气水”含高达40%–50%药用乙醇（停药7天内都禁碰）！解暑应认准不含酒精的「藿香正气口服液」。',
    radarTray: [
      { id: 'metronidazole', dailyDoses: 3 },
      { id: 'huoxiang-water', dailyDoses: 2 }
    ]
  },
  {
    id: 'q2',
    question: '发烧38.9℃，刚冲了一袋「999感冒灵颗粒」和两片「维C银翘片」没退烧，能立刻加吃一颗「泰诺林(650mg)」吗？',
    options: [
      '可以，前两个是中药清热，泰诺林是西药退烧，中西结合退烧快',
      '不能！999感冒灵(200mg)和维C银翘片(210mg)都藏有对乙酰氨基酚，再加泰诺林单次突破1060mg易伤肝',
      '只要多喝美式咖啡加速排泄就可以同吃'
    ],
    answerIndex: 1,
    explanation: '999感冒灵每袋含对乙酰氨基酚200mg+扑尔敏4mg，维C银翘片2片含对乙酰氨基酚210mg+扑尔敏2.1mg，均为中西药复方！再叠泰诺林650mg，单次摄入即超1000mg安全上限，一日3次将逼近肝衰竭红线！',
    radarTray: [
      { id: '999-ganmaoling', dailyDoses: 3 },
      { id: 'vc-yinqiao', dailyDoses: 3 },
      { id: 'tylenol-er', dailyDoses: 3 }
    ]
  },
  {
    id: 'q3',
    question: '家里爷爷每天吃「格列美脲」降血糖，最近听邻居推荐纯中药调理，自己加服「消渴丸」每顿10丸，安全吗？',
    options: [
      '非常危险！消渴丸每10丸实含2.5mg强效降糖西药“格列本脲”，叠加极易致夜间低血糖昏迷',
      '安全，消渴丸全是黄芪山药葛根等滋补中药，温和不伤身',
      '只要饭后吃就不会低血糖'
    ],
    answerIndex: 0,
    explanation: '消渴丸是最著名的“含西药中成药”之一：每10丸内含2.5mg格列本脲（即优降糖），降糖力极猛且半衰期长。与常规磺脲类西药叠吃等于双倍剂量，极易造成老年人脑损伤级低血糖昏迷！',
    radarTray: [
      { id: 'xiaokewan', dailyDoses: 3 },
      { id: 'sulfonylurea-dm', dailyDoses: 2 }
    ]
  },
  {
    id: 'q4',
    question: '心脏放过支架的长辈每天服用「波立维(氯吡格雷)」，最近胃反酸，能去药店买「奥美拉唑」一起吃护胃吗？',
    options: [
      '可以，护胃药跟心脏药互不干扰，还能防胃出血',
      '严禁自行搭配！奥美拉唑强抑制CYP2C19酶，会导致氯吡格雷无法活化而长血栓（应遵医嘱换雷贝拉唑/泮托拉唑）',
      '把奥美拉唑胶囊拆开倒粉冲水喝就没事'
    ],
    answerIndex: 1,
    explanation: 'NMPA与FDA明确警示：氯吡格雷是前体药，必须经肝脏CYP2C19酶转化为活性成分才能抗血小板；奥美拉唑和艾司奥美拉唑会锁死该酶，使护心救命药失效！',
    radarTray: [
      { id: 'clopidogrel', dailyDoses: 1 },
      { id: 'omeprazole', dailyDoses: 1 }
    ]
  },
  {
    id: 'q5',
    question: '早上喝了一大杯鲜榨西柚汁（葡萄柚汁），只要等到晚上睡前再吃「阿托伐他汀」或「硝苯地平降压药」就安全了吗？',
    options: [
      '安全，隔开12小时西柚汁早消化完了',
      '不安全！西柚呋喃香豆素对肠道CYP3A4酶是不可逆灭活，抑制作用长达24–72小时，服药期间应全程忌食西柚',
      '配一片钙片就能中和西柚果酸'
    ],
    answerIndex: 1,
    explanation: '西柚与普通药物间隔完全不同！其呋喃香豆素直接破坏肠道壁CYP3A4酶蛋白，身体需要长达3天重新合成新酶，因此早晚错开依然会导致他汀横纹肌溶解或降压药恶性低血压！',
    radarTray: [
      { id: 'atorvastatin', dailyDoses: 1 },
      { id: 'nifedipine', dailyDoses: 1 },
      { id: 'grapefruit', dailyDoses: 1 }
    ]
  },
  {
    id: 'q6',
    question: '急性腹泻拉肚子，医生开了抗菌药「左氧氟沙星」和止泻药「蒙脱石散」，最正确的吃法是？',
    options: [
      '两样药一起倒进温牛奶里一口闷，既杀菌止泻又护胃',
      '先用温开水服左氧氟沙星，间隔至少 2 小时后再单独冲服蒙脱石散，且前后2小时忌喝牛奶',
      '先吃蒙脱石散铺好肠道，5分钟后立刻吃左氧氟沙星'
    ],
    answerIndex: 1,
    explanation: '双重陷阱：①蒙脱石散是强物理吸附剂，同服会把左氧氟沙星吸走排掉；②牛奶中的钙离子会与左氧氟沙星螯合成不溶物。必须用温白开水送服抗菌药，间隔 ≥2 小时再服蒙脱石散！',
    radarTray: [
      { id: 'montmorillonite', dailyDoses: 3 },
      { id: 'levofloxacin', dailyDoses: 1 },
      { id: 'milk-calcium', dailyDoses: 1 }
    ]
  },
  {
    id: 'q7',
    question: '支气管炎黄浓痰特别多，正在吃「沐舒坦(氨溴索)」化痰，咳嗽烦人能再吃「右美沙芬」或「复方甘草片」强力止咳吗？',
    options: [
      '不建议同服！祛痰药把浓痰化稀后需要靠咳嗽排出，强镇咳药关死咳嗽反射会导致稀痰淤积堵塞气道',
      '化痰加止咳双管齐下好得最快',
      '再加一颗泰诺效果更好'
    ],
    answerIndex: 0,
    explanation: '呼吸科基本原则“痰多不强镇咳”：氨溴索/乙酰半胱氨酸使痰量变稀增多，若用右美沙芬或阿片粉（复方甘草片）压制咳嗽反射，痰液滞留支气管极易引发窒息或加重肺部感染！',
    radarTray: [
      { id: 'ambroxol', dailyDoses: 3 },
      { id: 'dextromethorphan-tab', dailyDoses: 3 },
      { id: 'fufang-gancao', dailyDoses: 3 }
    ]
  },
  {
    id: 'q8',
    question: '上午需要自驾上高速200公里，出门前鼻炎犯了，吃4片中成药「鼻炎康片」再加1粒「快克」安全吗？',
    options: [
      '安全，鼻炎康是中药，快克是白天吃的胶囊',
      '极度危险！鼻炎康(含4mg扑尔敏) + 快克(含2mg扑尔敏+金刚烷胺)，双倍一代抗组胺会导致严重嗜睡“药驾”！',
      '喝半罐啤酒提神就行'
    ],
    answerIndex: 1,
    explanation: '鼻炎康片单次4片含足量4mg马来酸氯苯那敏（扑尔敏），快克又含2mg扑尔敏与金刚烷胺，叠加后中枢警觉度严重下降，说明书明确标注服药期间不得驾驶机、车、船！',
    radarTray: [
      { id: 'biyankang', dailyDoses: 3 },
      { id: 'kuaike', dailyDoses: 2 }
    ]
  }
];

export const DEFAULT_BOOKMARKED_CABINET = [
  '999-ganmaoling',
  'vc-yinqiao',
  'tylenol-er',
  'fenbid',
  'tylenol-cold',
  'huoxiang-water',
  'lianhua-qingwen',
  'cefixime',
  'metronidazole',
  'montmorillonite',
  'loratadine',
  'omeprazole'
];
