/**
 * BianYao (辨药) — High-Res SVG & Retina PNG Family Medicine Cabinet Warning Poster Generator
 * Generates customized elder-friendly printable / phone-saveable cheat sheets ("我家药箱混吃警示贴").
 */

import { buildCabinetPosterSummary } from '../data/index.js';

function escXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wrapLines(text, maxChars) {
  const s = String(text || '');
  const lines = [];
  for (let i = 0; i < s.length; i += maxChars) {
    lines.push(s.slice(i, i + maxChars));
  }
  return lines.length > 0 ? lines : [''];
}

/**
 * Generates a complete standalone SVG poster string (900x1240 viewBox)
 * customized to the user's bookmarked household medicines.
 */
export function generateCabinetPosterSvg(bookmarkedIds = [], options = {}) {
  const summary = buildCabinetPosterSummary(bookmarkedIds);
  const familyName = (options.familyName || '我家常备药箱').trim().slice(0, 16);
  const dateStr = options.dateStr || new Date().toISOString().slice(0, 10);

  const apapNames = summary.apapItems.map((i) => i.name).join('、') || '泰诺林、必理通、999感冒灵、维C银翘片';
  const nsaidNames = summary.nsaidItems.map((i) => i.name).join('、') || '布洛芬(芬必得/美林)、散利痛、阿司匹林';
  const alcoholBanNames =
    summary.alcoholBanItems.map((i) => i.name).join('、') || '头孢类消炎药、甲硝唑/奥硝唑(牙痛药)';

  const hiddenRows = summary.hiddenWesternItems.slice(0, 5).map((item) => {
    const cleanReveal = (item.hiddenWesternReveal || '')
      .replace(/^[^：:]+[：:]\s*/, '')
      .slice(0, 44);
    return {
      name: item.name,
      tag: item.isTcmWithWestern ? '中成药含西药' : '复方多成分',
      detail: cleanReveal
    };
  });

  if (hiddenRows.length === 0) {
    hiddenRows.push(
      {
        name: '999感冒灵颗粒',
        tag: '中成药含西药',
        detail: '每袋含对乙酰氨基酚 200mg + 扑尔敏 4mg + 咖啡因 4mg'
      },
      {
        name: '维C银翘片 (2片)',
        tag: '中成药含西药',
        detail: '含对乙酰氨基酚 210mg + 扑尔敏 2.1mg，绝非纯草本！'
      }
    );
  }

  const apapLines = wrapLines(`已收录含此成分药：${apapNames}`, 36).slice(0, 2);
  const nsaidLines = wrapLines(`已收录止痛消炎药：${nsaidNames}`, 36).slice(0, 2);

  let hiddenSvg = '';
  hiddenRows.forEach((row, idx) => {
    const ry = 636 + idx * 54;
    hiddenSvg += `
      <rect x="64" y="${ry}" width="772" height="44" rx="8" fill="#faf5ff" stroke="#e9d5ff" stroke-width="1.2"/>
      <rect x="76" y="${ry + 10}" width="96" height="24" rx="5" fill="#7c3aed"/>
      <text x="124" y="${ry + 26}" font-size="12" font-weight="700" fill="#ffffff" text-anchor="middle">${escXml(row.tag)}</text>
      <text x="186" y="${ry + 27}" font-size="16" font-weight="700" fill="#0f172a">${escXml(row.name)}</text>
      <text x="380" y="${ry + 27}" font-size="13.5" fill="#4c1d95">${escXml(row.detail)}</text>
    `;
  });

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 1240" width="900" height="1240" font-family="'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', sans-serif">
  <defs>
    <pattern id="swissGrid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#e2e8f0" stroke-width="0.7"/>
    </pattern>
  </defs>

  <!-- Porcelain Background -->
  <rect width="900" height="1240" fill="#f7f8fa"/>
  <rect width="900" height="1240" fill="url(#swissGrid)" opacity="0.65"/>

  <!-- Top Red Clinical Safety Band -->
  <rect x="36" y="32" width="828" height="1176" rx="18" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <rect x="36" y="32" width="828" height="14" rx="6" fill="#dc2626"/>

  <!-- Header -->
  <rect x="64" y="68" width="68" height="68" rx="12" fill="#0f172a"/>
  <text x="98" y="100" font-size="24" font-weight="800" fill="#ffffff" text-anchor="middle">辨药</text>
  <text x="98" y="122" font-size="11" font-weight="600" fill="#94a3b8" text-anchor="middle">BIANYAO</text>

  <text x="150" y="96" font-size="29" font-weight="800" fill="#0f172a">${escXml(familyName)} · 混吃红线与隐形西药警示贴</text>
  <text x="150" y="126" font-size="15" fill="#475569">定制收录 ${summary.totalCount} 款常备药 · 发烧感冒吃药前先核对，严防重复过量与双硫仑休克</text>
  <rect x="716" y="74" width="120" height="32" rx="16" fill="#fef2f2" stroke="#fecaca"/>
  <text x="776" y="95" font-size="13" font-weight="700" fill="#dc2626" text-anchor="middle">药箱盖必贴</text>

  <line x1="64" y1="154" x2="836" y2="154" stroke="#e2e8f0" stroke-width="1.5"/>

  <!-- BLOCK 1: Disulfiram & Acute Contraindications -->
  <rect x="64" y="174" width="772" height="168" rx="12" fill="#fef2f2" stroke="#fca5a5" stroke-width="1.6"/>
  <rect x="64" y="174" width="10" height="168" rx="4" fill="#dc2626"/>
  <text x="92" y="206" font-size="20" font-weight="800" fill="#991b1b">⛔ 第一红线：吃这些药 7 天内，滴酒不沾 · 禁喝藿香正气水！</text>
  <text x="92" y="236" font-size="15.5" font-weight="700" fill="#0f172a">禁酒药清单：${escXml(alcoholBanNames.slice(0, 42))}</text>
  <text x="92" y="266" font-size="14.5" fill="#7f1d1d">• 致命陷阱：「藿香正气水(含40%-50%酒精)」「十滴水」「酒心巧克力」「醉虾酒酿」同样引发双硫仑休克！</text>
  <text x="92" y="294" font-size="14.5" fill="#7f1d1d">• 安全替代：解暑请认准【藿香正气口服液(无醇版)】；心脏支架吃【氯吡格雷】严禁自行配【奥美拉唑】！</text>
  <text x="92" y="322" font-size="14.5" fill="#7f1d1d">• 西柚禁忌：吃【阿托伐他汀/辛伐他汀】或【硝苯地平降压药】期间，全程禁喝西柚汁（锁死代谢酶达72h）！</text>

  <!-- BLOCK 2: APAP & NSAID Duplicate Ceiling -->
  <rect x="64" y="360" width="772" height="214" rx="12" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.6"/>
  <rect x="64" y="360" width="10" height="214" rx="4" fill="#d97706"/>
  <text x="92" y="392" font-size="20" font-weight="800" fill="#92400e">🟠 第二铁律：下方退烧感冒药「每次只能选 1 种」，混吃伤肝伤胃！</text>
  <text x="92" y="422" font-size="15" font-weight="700" fill="#0f172a">【含对乙酰氨基酚 APAP 组】成人单日严禁超 4000mg（肝弱/饮酒者 ≤2000mg）：</text>
  <text x="92" y="447" font-size="14" fill="#78350f">${escXml(apapLines[0] || '')}</text>
  ${apapLines[1] ? `<text x="92" y="469" font-size="14" fill="#78350f">${escXml(apapLines[1])}</text>` : ''}
  <text x="92" y="502" font-size="15" font-weight="700" fill="#0f172a">【NSAIDs 消炎止痛组】两种同吃止痛不翻倍，胃溃疡大出血风险飙升：</text>
  <text x="92" y="527" font-size="14" fill="#78350f">${escXml(nsaidLines[0] || '')}</text>
  <text x="92" y="554" font-size="13.5" font-weight="600" fill="#b45309">💡 记口诀：药名带「氨酚、酚、麻、美、敏、扑、烷胺」的感冒药绝不两盒同吞！</text>

  <!-- BLOCK 3: Hidden Western Ingredients in TCM -->
  <text x="64" y="616" font-size="20" font-weight="800" fill="#5b21b6">🔬 第三透视：别把这些「中成药/复方药」当纯中药随便加量！</text>
  ${hiddenSvg}

  <!-- BLOCK 4: Spacing & Driving Rules -->
  <rect x="64" y="924" width="374" height="178" rx="12" fill="#f0f9ff" stroke="#bae6fd" stroke-width="1.4"/>
  <text x="86" y="956" font-size="17.5" font-weight="800" fill="#0369a1">⏳ 间隔 2 小时服药法则</text>
  <text x="86" y="986" font-size="14" fill="#0f172a">1. 蒙脱石散（思密达）：物理吸附力极强，</text>
  <text x="86" y="1008" font-size="14" fill="#334155">   同吞其他药全白吃！须与其他药隔 ≥2h。</text>
  <text x="86" y="1038" font-size="14" fill="#0f172a">2. 牛奶 / 钙片 / 达喜：钙镁铝离子会使</text>
  <text x="86" y="1060" font-size="14" fill="#334155">   左氧氟沙星、多西环素沉淀失效，隔 ≥2h。</text>
  <text x="86" y="1086" font-size="13.5" font-weight="700" fill="#0284c7">✅ 送服首选：150–200ml 40℃ 温白开水</text>

  <rect x="462" y="924" width="374" height="178" rx="12" fill="#ecfdf5" stroke="#a7f3d0" stroke-width="1.4"/>
  <text x="484" y="956" font-size="17.5" font-weight="800" fill="#047857">🚗 药驾与特殊人群守护</text>
  <text x="484" y="986" font-size="14" fill="#0f172a">1. 防药驾：吃999、维C银翘、鼻炎康、泰诺、</text>
  <text x="484" y="1008" font-size="14" fill="#334155">   白加黑、快克后犯困，严禁开车上高速！</text>
  <text x="484" y="1038" font-size="14" fill="#0f172a">2. 防低血糖：【消渴丸】含西药格列本脲，</text>
  <text x="484" y="1060" font-size="14" fill="#334155">   长辈绝不可私自叠在常规降糖西药上吃！</text>
  <text x="484" y="1086" font-size="13.5" font-weight="700" fill="#059669">👶 儿童发烧：单选美林或泰诺林按体重算量</text>

  <!-- Footer Medical Disclaimer -->
  <line x1="64" y1="1124" x2="836" y2="1124" stroke="#e2e8f0" stroke-width="1.2"/>
  <text x="64" y="1152" font-size="12.5" font-weight="600" fill="#475569">⚕️ 药学声明：本警示贴依据国家药监局公开药品说明书整理，仅供家庭安全用药科普核对，不构成临床处方建议。</text>
  <text x="64" y="1176" font-size="12.5" fill="#64748b">急症或慢病联用请务必咨询执业药师/医师 · 生成日期：${escXml(dateStr)} · 开源工具：aicuc.github.io/otc-conflict-radar</text>
</svg>`;

  return svg;
}

/**
 * Renders an SVG string onto a high-DPI offscreen HTML5 Canvas and returns a PNG Blob / Data URL.
 */
export function renderSvgToPngBlob(svgString, scale = 2) {
  return new Promise((resolve, reject) => {
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 900 * scale;
        canvas.height = 1240 * scale;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#f7f8fa';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Canvas PNG export failed'));
        }, 'image/png');
      } catch (err) {
        URL.revokeObjectURL(url);
        reject(err);
      }
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}
