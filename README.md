# 辨药 (BianYao) · 家庭药箱「混吃冲突 & 中成药隐形西药」视觉化雷达

> **BianYao — Interactive Household OTC Medication Overlap, Hidden Ingredient & APAP Dose Conflict Radar**
>
> Zero-dependency standalone toxicology radar & installable `<otc-conflict-radar>` Web Component library for preventing household OTC duplicate overdoses, hidden western ingredients in Chinese patent medicines (中成药含西药), and lethal drug-alcohol/food interactions.

[![License: MIT](https://img.shields.io/badge/License-MIT-059669.svg)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Runtime_Dependencies-0-0f172a.svg)](./package.json)
[![Curated Dataset](https://img.shields.io/badge/Household_Items-66_Curated-7c3aed.svg)](./data/otc-conflict-radar.json)
[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-dc2626.svg)](https://aicuc.github.io/otc-conflict-radar/)

- **Live Application**: [https://aicuc.github.io/otc-conflict-radar/](https://aicuc.github.io/otc-conflict-radar/)
- **Web Component Embed Demo**: [https://aicuc.github.io/otc-conflict-radar/examples/embed-demo.html](https://aicuc.github.io/otc-conflict-radar/examples/embed-demo.html)
- **Repository**: [https://github.com/aicuc/otc-conflict-radar](https://github.com/aicuc/otc-conflict-radar)

---

## ⚠️ 重要临床药学免责声明 / Medical Disclaimer

> **教育科普参考声明（非临床处方建议）**：本项目收录的药品成分剂量、中成药复方拆解及药食相互作用规则整理自**中国国家药品监督管理局（NMPA）公开非处方药/处方药说明书**及临床药理学共识，**仅供公众健康科普教育与家庭常备药箱风险自查，绝不构成临床诊断、治疗或个体化处方建议**。不同生产厂家、剂型或批次规格可能存在含量差异；实际服药前请务必仔细核对实物药盒说明书，儿童、孕产妇、肝肾功能不全及慢病联合用药请务必咨询**执业药师或临床医师**。
>
> **Educational Reference Only**: Compiled from public package inserts and clinical toxicology references for health literacy and medication safety education. It is **not** medical advice or a substitute for consultation with a licensed pharmacist or physician. Always verify the physical package insert before taking any medication.

---

## 为什么做「辨药 (BianYao)」？ / Why BianYao?

每年流感高发季与酷暑季，急诊科反复出现以下热搜悲剧：
1. **`#感冒药混吃致急性肝衰竭#`**：发烧嫌退得慢，同时冲泡 `999感冒灵` + `维C银翘片`，再吞下 `泰诺林` + `日夜百服咛/快克`——患者误以为“中成药配西药好得快”，却不知多盒药全部含有**对乙酰氨基酚 (Acetaminophen / APAP)**，单日摄入轻易击穿 `4000 mg` 急性肝坏死红线！
2. **`#头孢配藿香正气水休克#` / `#牙痛甲硝唑配酒心巧克力#`**：只知道“头孢不喝酒”，却忽略了**藿香正气水含 40%–50% 药用乙醇**（而无醇版叫“藿香正气口服液”），也不知道治智齿牙痛的**甲硝唑/奥硝唑**同样强力阻断乙醛代谢诱发致命双硫仑样休克。
3. **`#中成药里居然含强效西药#`**：长辈在常规降糖西药之外把 `消渴丸` 当作“纯中药滋补丸”加服，不知每 10 丸实含 `2.5 mg` 强效西药**格列本脲**，引发夜间重度低血糖昏迷；或吃 `鼻炎康片`（含扑尔敏）+ `白加黑` 上高速诱发严重“药驾”。

**辨药 (BianYao)** 采用瑞士临床药房网格设计（Swiss Clinical Pharmacy Precision）与**双部药理分子网络雷达（Drug ↔ Active Molecule Bipartite Radar）**，把药盒外壳剥开，让隐藏的化学分子与叠加剂量一眼可见。

---

## 核心特性 / Key Features

- **🔬 交互式双部分子冲突雷达 (`BipartiteRadar`)**：高分屏（High-DPI HTML5 Canvas + Crisp Overlay）实时将 1–6 款同服药饮拆解映射到 33 类核心药理靶点分子；重复叠加或跨分子禁忌自动激发琥珀色/深绯红脉冲电弧，支持 `1x / 2x / 3x / 4x` 每日服药频次动态核算。
- **🟣 中成药「隐形西药」X光透视**：针对 `999感冒灵颗粒`、`维C银翘片`、`感冒清片`、`鼻炎康片`、`消渴丸`、`新复方大青叶片`、`珍菊降压片`、`重感灵片`、`复方甘草片` 等中西药复方制剂，直观剥开草本表象展示精确化学西药毫克数。
- **📊 四维实时毒理安全负荷槽**：
  1. **对乙酰氨基酚 (APAP) 单日肝脏负荷槽**：同步计算单次同吞量与 24h 累计量，支持 **`[成人标准 / 饮酒史或肝功弱 / 儿童按体重估算]`** 三档红线动态切换。
  2. **嗜睡与药驾风险指数**：量化扑尔敏、苯海拉明、西替利嗪、异戊巴比妥及乙醇的中枢抑制协同效应。
  3. **胃黏膜出血风险指数**：监控布洛芬、阿司匹林、散利痛、双氯芬酸、洛索洛芬等 NSAIDs 天花板叠加及华法林/氯吡格雷出血协同。
  4. **双硫仑 / 心血管升压 / 代谢酶红线警报**：覆盖头孢/甲硝唑双硫仑、伪麻黄碱+麻黄升压、西柚汁不可逆锁死 `CYP3A4`、奥美拉唑抑制 `CYP2C19` 削弱氯吡格雷、蒙脱石散物理吸附及牛奶钙镁螯合失效。
- **🔄 一键安全替代测试**：冲突拆解档案内置药师替代按钮（如将含醇 `藿香正气水` 一键替换为无醇 `藿香正气口服液`），实时见证红色冲突电弧解除。
- **🏷️ 一键生成「我家药箱混吃警示贴」**：支持收藏家庭常备药（`localStorage` 持久化），自动定制导出适老化大字版 **高清 2x PNG 图片（存手机相册发家族群）** 与 **矢量 SVG（打印贴药箱盖）**。
- **🌙 夜间发烧护眼模式 & 💊 用药避坑实战测验**：专为凌晨 3 点家长核查退烧药设计的低眩光暗色主题，以及 8 道经典混吃情景闯关题（每题可一键载入雷达验证）。
- **🧩 零依赖 `<otc-conflict-radar>` Web Component SDK**：标准 Shadow DOM 自定义元素 + 纯函数 `evaluateMedicationTray()` 引擎，支持直接通过 npm 或原生 ES Module 引入。

---

## 快速运行与验证 / Quick Start

本项目**零外部运行时依赖**（无需安装第三方框架即可运行，仅需 Node.js >= 18）：

```bash
# 1. 启动本地开发预览服务器 (默认 http://127.0.0.1:4173/)
npm run dev

# 2. 重新生成确定性结构化 JSON 数据集 (data/otc-conflict-radar.json)
npm run build:data

# 3. 执行结构与药理引用完整性校验
npm run check

# 4. 运行全部 Node.js 毒理计算与双硫仑/隐形西药单元测试
npm test
```

---

## 作为 Web Component 或 JS 库集成 / SDK Usage

### 1. HTML Web Component (`<otc-conflict-radar>`)

```html
<script type="module" src="https://aicuc.github.io/otc-conflict-radar/src/lib/index.js"></script>

<otc-conflict-radar
  items="999-ganmaoling:3,vc-yinqiao:3,tylenol-er:3"
  population="adult"
  theme="light"
></otc-conflict-radar>
```

### 2. Pure Pharmacology Engine (`evaluateMedicationTray`)

```js
import { evaluateMedicationTray } from 'bianyao-otc-conflict-radar';

const report = evaluateMedicationTray(
  [
    { id: 'cefixime', dailyDoses: 2 },
    { id: 'huoxiang-water', dailyDoses: 2 }
  ],
  { population: 'adult' }
);

console.log(report.overallRisk.level); // 'critical'
console.log(report.gauges.redline.hasDisulfiram); // true
console.log(report.conflicts[0].title); // '头孢菌素 × 乙醇（含藿香正气水/隐形酒食）：双硫仑样休克'
```

---

## 项目结构 / Directory Layout

```text
otc-conflict-radar/
├── index.html                    # 主应用入口 (Swiss Clinical Pharmacy 三栏零外滚工作台)
├── data/
│   └── otc-conflict-radar.json   # 构建生成的 66 款药饮与 20 条冲突规则结构化 JSON
├── examples/
│   └── embed-demo.html           # <otc-conflict-radar> Web Component 独立嵌入演示
├── src/
│   ├── app.js                    # 主界面状态、筛选、警示贴与避坑测验控制器
│   ├── styles/main.css           # 瑞士药房瓷白主题 + 凌晨护眼暗色模式样式系统
│   ├── data/
│   │   ├── molecules.js          # 33 类活性化学成分与草本药理靶点定义
│   │   ├── medications.js        # 66 款家庭常备OTC、含西药中成药、慢病药与饮食刺客
│   │   ├── rules-and-presets.js  # 20 条临床配伍规则、8 大热搜预设与 8 道实战测验
│   │   └── index.js              # 纯函数 evaluateMedicationTray() 与药箱警示汇总引擎
│   ├── radar/
│   │   ├── bipartite-radar.js    # 高分屏 HTML5 Canvas + 悬浮节点双部冲突雷达
│   │   ├── radar-styles.js       # 主应用与 Shadow DOM 共享雷达节点样式
│   │   └── poster-generator.js   # 适老化「我家药箱混吃警示贴」SVG / 高清 PNG 生成器
│   └── lib/
│       ├── otc-radar-viewer.js   # <otc-conflict-radar> 自定义元素实现
│       ├── index.js              # NPM / ESM SDK 统一导出入口
│       └── index.d.ts            # 完整 TypeScript 类型声明
├── scripts/
│   ├── build-data.mjs            # 生成 data/otc-conflict-radar.json
│   ├── check-integrity.mjs       # 校验零外部依赖、ID 唯一性、药理引用与 JSON 同步
│   └── dev-server.mjs            # 零依赖本地静态开发服务器
└── tests/
    └── radar.test.mjs            # node:test 全面毒理与交互规则自动化测试
```

---

## 开源协议 / License

Released under the [MIT License](./LICENSE).
