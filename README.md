<div align="center">

# 辨药 (BianYao) · 家庭药箱「混吃冲突 & 中成药隐形西药」视觉化雷达

**Interactive Household OTC Medication Overlap, Hidden Ingredient & APAP Dose Conflict Radar**

[🇺🇸 **English Documentation**](./README.en.md) · [🇨🇳 **简体中文**](./README.md) · [🚀 **在线体验 (中文)**](https://aicuc.github.io/otc-conflict-radar/) · [🌍 **Live Demo (English)**](https://aicuc.github.io/otc-conflict-radar/?lang=en) · [🧩 **Web Component 演示**](https://aicuc.github.io/otc-conflict-radar/examples/embed-demo.html)

[![GitHub Stars](https://img.shields.io/github/stars/aicuc/otc-conflict-radar?style=flat-square&logo=github&color=0f172a)](https://github.com/aicuc/otc-conflict-radar/stargazers)
[![CI Status](https://img.shields.io/github/actions/workflow/status/aicuc/otc-conflict-radar/ci.yml?branch=main&style=flat-square&label=CI%20%26%20Pharmacology%20Tests)](https://github.com/aicuc/otc-conflict-radar/actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-059669?style=flat-square)](./LICENSE)
[![Zero Dependencies](https://img.shields.io/badge/Runtime_Deps-0-dc2626?style=flat-square)](./package.json)
[![Web Component](https://img.shields.io/badge/Web_Component-%3Cotc--conflict--radar%3E-7c3aed?style=flat-square)](./src/lib/otc-radar-viewer.js)
[![Curated Dataset](https://img.shields.io/badge/OTC_%26_Molecules-70_Items_%2F_33_Targets-2563eb?style=flat-square)](./data/otc-conflict-radar.json)

<br />

<a href="https://aicuc.github.io/otc-conflict-radar/">
  <img src="./assets/preview.png" alt="辨药 BianYao — 家庭药箱混吃冲突与中成药隐形西药双部雷达" width="100%" />
</a>

</div>

---

## ⚠️ 重要临床药学免责声明 / Medical Disclaimer

> **教育科普参考声明（非临床处方建议）**：本项目收录的 70 款中西非处方药/慢病锚点药成分、剂量及 20 类药食相互作用规则整理自**中国国家药监局（NMPA）与美国 FDA 公开药品说明书（Drug Facts）**及临床药理学共识，**仅供公众健康科普教育与家庭药箱风险自查，绝不构成医疗诊断或个体化处方建议**。不同厂家、剂型或国家地区版本规格可能存在差异；实际服药前请务必核对实物说明书，儿童、孕产妇、肝肾功能不全及慢病联用请咨询**执业药师或临床医师**。

---

## 🔥 解决什么真实痛点？（点击链接直接复现热搜踩雷现场）

每年流感季与酷暑季，无数家庭因药盒商品名五花八门而无意触发严重药物不良反应：

1. [**`#感冒药混吃致急性肝衰竭#`**](https://aicuc.github.io/otc-conflict-radar/?tray=999-ganmaoling:3,vc-yinqiao:3,tylenol-er:3,bufferin-dn:3&lang=zh)：发烧嫌退得慢，冲泡“中成药” `999感冒灵` + `维C银翘片`，又吃西药 `泰诺林` + `日夜百服咛`（或海淘 `NyQuil` / `Theraflu`）——殊不知 4 盒药全部内含**对乙酰氨基酚 (APAP)**，24 小时累计高达 `4680 mg`，直接击穿 `4000 mg` 急性肝坏死红线！
2. [**`#头孢配藿香正气水休克#`**](https://aicuc.github.io/otc-conflict-radar/?tray=cefixime:2,huoxiang-water:2&lang=zh) / [**`#牙痛吃甲硝唑配酒心巧克力#`**](https://aicuc.github.io/otc-conflict-radar/?tray=metronidazole:3,alcohol-food:1&lang=zh)：只知“头孢不喝酒”，忽略了**藿香正气水含 40%–50% 药用乙醇**（无醇版叫“藿香正气口服液”），也不知治智齿牙痛的**甲硝唑/奥硝唑**同样锁死乙醛脱氢酶引发致命双硫仑休克。
3. [**`#中成药里居然含强效西药#`**](https://aicuc.github.io/otc-conflict-radar/?tray=xiaokewan:3,sulfonylurea-dm:2&lang=zh)：长辈在常规降糖西药之外私自加服“中药滋补” `消渴丸`，不知每 10 丸实藏 `2.5 mg` 强效西药**格列本脲**，导致夜间重度低血糖昏迷。
4. [**`#降压降脂药配西柚汁中毒#`**](https://aicuc.github.io/otc-conflict-radar/?tray=atorvastatin:1,nifedipine:1,grapefruit:1&lang=zh)：早餐一杯西柚汁不可逆灭活肠道 `CYP3A4` 代谢酶长达 72 小时，令他汀与地平类降压药血药浓度暴增数倍。

---

## ✨ v1.1.0 旗舰核心特性

- **🔬 高分屏双部分子冲突雷达 (`BipartiteRadar`)**：零外部依赖的 High-DPI HTML5 Canvas + 悬浮交互卡片层，实时将同服药盒（左弧）拆解投射至 33 类活性分子靶点（右弧）；重复成分与禁忌配伍自动激发琥珀色/深绯红脉冲电弧，支持 `1x / 2x / 3x / 4x` 每日服药频次动态重算。
- **🟣 中成药「隐形西药」X光透视**：对 `999感冒灵`、`维C银翘片`、`感冒清片`、`鼻炎康片`、`消渴丸`、`新复方大青叶片`、`珍菊降压片`、`重感灵片`、`复方甘草片` 及欧美柠檬茶冲剂 `Theraflu` / `NyQuil` 直接剥开表象，透视精确化学西药毫克数。
- **🌍 中英双语实时切换 (`?lang=en` / `?lang=zh`) & 70 款中外常备药**：原生支持 `Tylenol Extra Strength`、`NyQuil Severe`、`Theraflu`、`Excedrin`、`Advil / Motrin`、`Sudafed`、`Benadryl`、`Zyrtec`、`Claritin`、`Mucinex DM`、`Plavix + Prilosec` 等国际品牌检索与全英文药理拆解。
- **📊 四维实时毒理安全负荷槽**：
  1. **对乙酰氨基酚 (APAP) 单日肝负荷槽**：支持 `[成人标准 4000mg / 饮酒史或肝功弱 2000mg / 儿童按体重估算 60mg/kg]` 三档动态切换。
  2. **嗜睡与药驾风险指数**：量化一代/二代抗组胺、巴比妥与乙醇中枢抑制协同。
  3. **胃黏膜出血风险指数**：监控多路 NSAIDs 天花板叠加与抗血小板/华法林出血风险。
  4. **双硫仑 / 升压 / 代谢酶红线**：监测 ALDH 阻断、`CYP3A4/CYP2C19` 锁死、麻黄升压与蒙脱石散/牛奶 2 小时吸附螯合陷阱。
- **🔗 一键复制配药核查深链 (`?tray=...`)**：将当前核查盘药品与每日频次编码进 URL，1 秒分享到微信家族群或社交平台。
- **🏷️ 适老化「我家药箱混吃警示贴」生成器**：基于收藏的常备药一键导出 **2x 高清 PNG 图片（存手机相册）** 与 **矢量 SVG（打印贴药箱盖）**。
- **➕ 零代码「补充药品」开源贡献向导**：内置表单勾选活性成分与毫克数即可实时生成标准 JSON 词条，支持一键 Fork 编辑 `medications.js` 或一键提交预填 GitHub Issue。
- **🌙 凌晨 3 点发烧护眼暗色模式 & 💊 8 题避坑实战测验**。

---

## 🍴 为什么值得 Fork 本项目？（5 分钟定制专属药房/诊所冲突雷达）

本项目采用**纯数据驱动架构 + 零构建工具链依赖**，非常适合药师、医学科普作者、基层诊所、养老院与海外华人社区直接 Fork 改造：

1. **定制地区/港澳台/海外常备药目录**：只需在 [`src/data/medications.js`](./src/data/medications.js)（或使用应用顶部 `➕ 补充药品` 向导）添加当地常见成药（如日本大正感冒药、EVE 止痛片、港版幸福伤风素），运行 `npm run build:data` 即刻获得全套双部雷达与肝脏负荷验算。
2. **嵌入医院公众号科普与慢病随访系统**：通过标准 `<otc-conflict-radar>` Web Component（Shadow DOM 样式隔离），一行标签即可嵌入任何网页、React/Vue 应用或静态博客。
3. **教学与数据可视化案例**：在无 D3 / Three.js 等任何外部库的前提下，演示如何用不到 900 行原生 Canvas + DOM 混合渲染实现 60fps 高分屏二分图药理网络。

---

## 🚀 本地零依赖快速启动

```bash
git clone https://github.com/aicuc/otc-conflict-radar.git
cd otc-conflict-radar

# 启动本地预览服务器 (http://127.0.0.1:4173/)
npm run dev

# 构建 JSON 数据集、执行药理完整性检查与自动化测试
npm run build:data
npm run check
npm test
```

---

## 🧩 Web Component 与纯函数引擎调用 (`SDK`)

```html
<!-- 1. 直接作为 Web Component 嵌入网页 -->
<script type="module" src="https://aicuc.github.io/otc-conflict-radar/src/lib/index.js"></script>

<otc-conflict-radar
  items="999-ganmaoling:3,vc-yinqiao:3,tylenol-er:3"
  population="adult"
  lang="zh"
  theme="light"
></otc-conflict-radar>
```

```js
// 2. 在 Node.js / 前端工程中调用纯函数药理核查引擎
import { evaluateMedicationTray } from 'bianyao-otc-conflict-radar';

const report = evaluateMedicationTray(
  ['nyquil-severe:4', 'tylenol-er:2'],
  { population: 'adult', lang: 'en' }
);
console.log(report.gauges.apap.dailyDoseMg); // 3900 mg + Ethanol NAPQI synergy -> 'danger'!
```

---

## 🌌 开放交互式 3D 与视觉图谱生态矩阵 / Open Interactive Visual Atlas Ecosystem

| 项目名称 | 领域与核心视觉引擎 | 在线体验 & 源码仓库 |
| :--- | :--- | :--- |
| **辨药 BianYao** (`otc-conflict-radar`) | 家庭药箱混吃冲突、APAP 肝负荷与中成药隐形西药双部药理雷达 | [Live Demo](https://aicuc.github.io/otc-conflict-radar/) · [GitHub](https://github.com/aicuc/otc-conflict-radar) |
| **观穴 GuanXue** (`3d-acupoint-atlas`) | 零依赖交互式人体经络与标准针灸穴位三维解剖图谱 | [Live Demo](https://aicuc.github.io/3d-acupoint-atlas/) · [GitHub](https://github.com/aicuc/3d-acupoint-atlas) |
| **破门 PoMen** (`ev-escape-atlas`) | 新能源车断电机械应急开门位置、破窗点与黄金自救三维图谱 | [Live Demo](https://aicuc.github.io/ev-escape-atlas/) · [GitHub](https://github.com/aicuc/ev-escape-atlas) |
| **透壁 TouBi** (`home-xray-lab`) | 家装隐蔽工程（水电管线/承重墙/防水层）三维透视实验室 | [Live Demo](https://aicuc.github.io/home-xray-lab/) · [GitHub](https://github.com/aicuc/home-xray-lab) |
| **观构 GuanGou** (`dougong-3d-atlas`) | 中国古建筑木构斗拱榫卯层级拆解与力学传递三维图谱 | [Live Demo](https://aicuc.github.io/dougong-3d-atlas/) · [GitHub](https://github.com/aicuc/dougong-3d-atlas) |

---

## 🤝 参与贡献与开源协议

非常欢迎执业药师、临床医学生与前端开发者提交新药品词条或交互规则！请参阅 [CONTRIBUTING.md](./CONTRIBUTING.md) 或直接点击在线应用右上角的 **`➕ 补充药品`** 向导。

本项目基于 [MIT License](./LICENSE) 开源发布。如果它能帮家人避开一次混吃风险，欢迎点亮一颗 **⭐ Star** 分享给更多人！
