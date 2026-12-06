/**
 * BianYao (辨药) — Standalone Application Controller
 */

import {
  CATEGORIES,
  MOLECULES,
  MEDICATION_ITEMS,
  TRAGEDY_PRESETS,
  QUIZ_QUESTIONS,
  DEFAULT_BOOKMARKED_CABINET,
  evaluateMedicationTray,
  getMedicationById
} from './data/index.js';
import { BipartiteRadar } from './radar/bipartite-radar.js';
import { RADAR_STAGE_CSS } from './radar/radar-styles.js';
import { generateCabinetPosterSvg, renderSvgToPngBlob } from './radar/poster-generator.js';

const STORAGE_KEYS = {
  theme: 'bianyao_theme_v1',
  cabinet: 'bianyao_cabinet_v1',
  familyTitle: 'bianyao_family_title_v1'
};

const MAX_TRAY_ITEMS = 6;
const CATEGORY_COLOR_MAP = new Map(CATEGORIES.map((c) => [c.id, c.color]));

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Inject shared radar stage CSS once
if (!document.getElementById('by-radar-stage-styles')) {
  const styleEl = document.createElement('style');
  styleEl.id = 'by-radar-stage-styles';
  styleEl.textContent = RADAR_STAGE_CSS;
  document.head.appendChild(styleEl);
}

// Application State
const state = {
  theme: loadStorage(STORAGE_KEYS.theme, 'light'),
  searchQuery: '',
  activeCategory: 'all', // 'all' | 'bookmarked' | category.id
  population: 'adult',
  childWeightKg: 20,
  xrayMode: true,
  activePresetId: TRAGEDY_PRESETS[0].id,
  tray: TRAGEDY_PRESETS[0].tray.map((t) => ({ ...t })),
  bookmarkedIds: new Set(loadStorageJson(STORAGE_KEYS.cabinet, DEFAULT_BOOKMARKED_CABINET)),
  familyTitle: loadStorage(STORAGE_KEYS.familyTitle, '爸妈常备药箱'),
  quiz: {
    index: 0,
    selectedOpt: null,
    score: 0,
    answeredCount: 0
  }
};

function loadStorage(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback;
  } catch {
    return fallback;
  }
}

function loadStorageJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveCabinet() {
  try {
    localStorage.setItem(STORAGE_KEYS.cabinet, JSON.stringify(Array.from(state.bookmarkedIds)));
  } catch {
    // Ignore private mode storage errors
  }
}

// DOM References
const dom = {
  nightModeBtn: document.getElementById('nightModeBtn'),
  popBtns: document.querySelectorAll('[data-pop]'),
  childWeightControl: document.getElementById('childWeightControl'),
  childWeightInput: document.getElementById('childWeightInput'),
  childWeightLabel: document.getElementById('childWeightLabel'),
  cabinetSearch: document.getElementById('cabinetSearch'),
  searchClearBtn: document.getElementById('searchClearBtn'),
  categoryPills: document.getElementById('categoryPills'),
  cabinetCountPill: document.getElementById('cabinetCountPill'),
  cabinetList: document.getElementById('cabinetList'),
  presetsBar: document.getElementById('presetsBar'),
  activeTrayItems: document.getElementById('activeTrayItems'),
  xrayToggleBtn: document.getElementById('xrayToggleBtn'),
  bookmarkTrayBtn: document.getElementById('bookmarkTrayBtn'),
  clearTrayBtn: document.getElementById('clearTrayBtn'),
  radarStageHost: document.getElementById('radarStageHost'),
  gaugesDeck: document.getElementById('gaugesDeck'),
  triageBanner: document.getElementById('triageBanner'),
  dossierScroll: document.getElementById('dossierScroll'),
  posterToggleBtn: document.getElementById('posterToggleBtn'),
  posterModal: document.getElementById('posterModal'),
  posterFamilyInput: document.getElementById('posterFamilyInput'),
  posterCabinetStat: document.getElementById('posterCabinetStat'),
  posterPreviewHost: document.getElementById('posterPreviewHost'),
  downloadPosterPngBtn: document.getElementById('downloadPosterPngBtn'),
  downloadPosterSvgBtn: document.getElementById('downloadPosterSvgBtn'),
  quizToggleBtn: document.getElementById('quizToggleBtn'),
  quizModal: document.getElementById('quizModal'),
  quizModalBody: document.getElementById('quizModalBody')
};

// Initialize Bipartite Radar
const radar = new BipartiteRadar(dom.radarStageHost, {
  theme: state.theme,
  xrayMode: state.xrayMode,
  onPickPreset(presetId) {
    applyPreset(presetId);
  }
});

function applyTheme(theme) {
  state.theme = theme === 'night' ? 'night' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  dom.nightModeBtn.classList.toggle('is-night', state.theme === 'night');
  dom.nightModeBtn.textContent = state.theme === 'night' ? '☀️ 切换日间药房' : '🌙 夜间发烧护眼';
  radar.setTheme(state.theme);
  try {
    localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  } catch {
    // ignore
  }
}

function applyPreset(presetId) {
  const preset = TRAGEDY_PRESETS.find((p) => p.id === presetId);
  if (!preset) return;
  state.activePresetId = preset.id;
  state.tray = preset.tray.map((t) => ({ ...t }));
  if (preset.population) {
    state.population = preset.population;
  }
  renderAll();
}

function toggleTrayItem(itemId) {
  const idx = state.tray.findIndex((t) => t.id === itemId);
  state.activePresetId = null;
  if (idx >= 0) {
    state.tray.splice(idx, 1);
  } else {
    if (state.tray.length >= MAX_TRAY_ITEMS) {
      showToast(`同服核查盘最多同时拆解 ${MAX_TRAY_ITEMS} 款药饮，请先移除一项`);
      return;
    }
    const med = getMedicationById(itemId);
    state.tray.push({
      id: itemId,
      dailyDoses: med?.defaultDailyDoses || 2
    });
  }
  renderAll();
}

function setItemDailyDoses(itemId, doses) {
  const entry = state.tray.find((t) => t.id === itemId);
  if (!entry) return;
  entry.dailyDoses = Math.max(1, Math.min(4, Number(doses) || 1));
  state.activePresetId = null;
  renderAll();
}

function swapTrayItem(fromId, toId) {
  const idx = state.tray.findIndex((t) => t.id === fromId);
  const toMed = getMedicationById(toId);
  if (idx < 0 || !toMed) return;
  state.activePresetId = null;
  if (state.tray.some((t) => t.id === toId)) {
    state.tray.splice(idx, 1);
  } else {
    state.tray[idx] = {
      id: toId,
      dailyDoses: toMed.defaultDailyDoses || 1
    };
  }
  showToast(`已替换为安全对照：${toMed.name}`);
  renderAll();
}

function renderCategoryPills() {
  const bookmarkPill = `
    <button type="button" class="cat-pill cat-bookmark ${state.activeCategory === 'bookmarked' ? 'is-active' : ''}" data-cat="bookmarked">
      ★ 我家常备 (${state.bookmarkedIds.size})
    </button>
  `;

  const pillsHtml = CATEGORIES.map(
    (c) => `
      <button type="button" class="cat-pill ${state.activeCategory === c.id ? 'is-active' : ''}" data-cat="${c.id}">
        ${escapeHtml(c.shortLabel)}
      </button>
    `
  ).join('');

  dom.categoryPills.innerHTML = pillsHtml.replace('</button>', `</button>${bookmarkPill}`);
}

function getFilteredMedications() {
  const q = state.searchQuery.trim().toLowerCase();
  return MEDICATION_ITEMS.filter((item) => {
    if (state.activeCategory === 'bookmarked' && !state.bookmarkedIds.has(item.id)) {
      return false;
    }
    if (
      state.activeCategory !== 'all' &&
      state.activeCategory !== 'bookmarked' &&
      item.category !== state.activeCategory
    ) {
      return false;
    }
    if (!q) return true;

    const inBasic =
      item.name.toLowerCase().includes(q) ||
      item.genericName.toLowerCase().includes(q) ||
      (item.hiddenWesternReveal && item.hiddenWesternReveal.toLowerCase().includes(q)) ||
      item.keywords.some((k) => k.toLowerCase().includes(q));
    if (inBasic) return true;

    return item.ingredients.some((ing) => {
      const mol = MOLECULES[ing.moleculeId];
      return (
        ing.label.toLowerCase().includes(q) ||
        (mol && (mol.name.toLowerCase().includes(q) || mol.enName.toLowerCase().includes(q)))
      );
    });
  });
}

function renderCabinetList() {
  const filtered = getFilteredMedications();
  dom.cabinetCountPill.textContent = `${filtered.length} / ${MEDICATION_ITEMS.length} 款`;
  const selectedIds = new Set(state.tray.map((t) => t.id));

  if (filtered.length === 0) {
    dom.cabinetList.innerHTML = `
      <div style="padding:28px 12px;text-align:center;color:var(--by-muted);font-size:12.5px;">
        未检索到匹配药饮，可尝试搜索「对乙酰氨基酚」「扑尔敏」「藿香」「头孢」
      </div>
    `;
    return;
  }

  dom.cabinetList.innerHTML = filtered
    .map((item) => {
      const isSelected = selectedIds.has(item.id);
      const isBookmarked = state.bookmarkedIds.has(item.id);
      const bandColor = CATEGORY_COLOR_MAP.get(item.category) || '#2563eb';
      const apapIng = item.ingredients.find((i) => i.moleculeId === 'apap');
      const hasAlcohol = item.ingredients.some((i) => i.moleculeId === 'ethanol');

      return `
        <div class="drug-card ${isSelected ? 'is-selected' : ''}"
             data-card-id="${escapeHtml(item.id)}"
             style="--drug-band:${bandColor};">
          <div class="drug-card-top">
            <div class="drug-name">${escapeHtml(item.name)}</div>
            <div class="drug-card-actions">
              <button type="button"
                      class="bookmark-btn ${isBookmarked ? 'is-bookmarked' : ''}"
                      data-bookmark-id="${escapeHtml(item.id)}"
                      title="${isBookmarked ? '从我家常备移除' : '加入我家常备药箱'}">
                ${isBookmarked ? '★' : '☆'}
              </button>
              <span class="select-pill">${isSelected ? '✓ 已入盘' : '+ 核查'}</span>
            </div>
          </div>
          <div class="drug-generic">${escapeHtml(item.genericName)} · 单次 ${escapeHtml(item.doseSpec)}</div>
          <div class="drug-tags">
            <span class="micro-tag">${escapeHtml(item.otcBadge)}</span>
            ${
              item.isTcmWithWestern
                ? `<span class="micro-tag tag-hidden-western">⚠️ 中成药含西药</span>`
                : ''
            }
            ${
              apapIng
                ? `<span class="micro-tag tag-apap">含APAP ${apapIng.amount}mg</span>`
                : ''
            }
            ${
              hasAlcohol
                ? `<span class="micro-tag tag-alcohol">🍷 含乙醇酒精</span>`
                : ''
            }
          </div>
        </div>
      `;
    })
    .join('');
}

function renderPresetsBar() {
  dom.presetsBar.innerHTML =
    `<span class="presets-label">🔥 热搜踩雷一键透视：</span>` +
    TRAGEDY_PRESETS.map(
      (p) => `
        <button type="button"
                class="preset-chip ${state.activePresetId === p.id ? 'is-active' : ''}"
                data-preset-id="${escapeHtml(p.id)}"
                title="${escapeHtml(p.hashtag)}">
          ${escapeHtml(p.shortTitle)}
        </button>
      `
    ).join('');
}

function renderActiveTray() {
  if (state.tray.length === 0) {
    dom.activeTrayItems.innerHTML = `
      <span style="font-size:12px;color:var(--by-muted);">
        今日同服核查盘为空 (0/6) — 点击左侧药品卡片或上方热搜组合开始拆解
      </span>
    `;
    return;
  }

  dom.activeTrayItems.innerHTML = state.tray
    .map((entry) => {
      const med = getMedicationById(entry.id);
      if (!med) return '';
      const bandColor = CATEGORY_COLOR_MAP.get(med.category) || '#2563eb';
      const doseBtns = [1, 2, 3, 4]
        .map(
          (d) => `
            <button type="button"
                    class="dose-btn ${entry.dailyDoses === d ? 'is-active' : ''}"
                    data-tray-dose="${d}"
                    data-tray-id="${escapeHtml(med.id)}"
                    title="每日服用 ${d} 次">${d}x</button>
          `
        )
        .join('');

      return `
        <div class="tray-chip" style="--chip-band:${bandColor};">
          <span class="tray-chip-name" title="${escapeHtml(med.name)}">${escapeHtml(med.name)}</span>
          <div class="dose-stepper" role="group" aria-label="${escapeHtml(med.name)}每日次数">${doseBtns}</div>
          <button type="button" class="tray-remove-btn" data-remove-id="${escapeHtml(med.id)}" aria-label="移除${escapeHtml(med.name)}">×</button>
        </div>
      `;
    })
    .join('');
}

function renderPopulationControls() {
  dom.popBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.pop === state.population);
  });
  dom.childWeightControl.hidden = state.population !== 'child';
  dom.childWeightLabel.textContent = `儿童 ${state.childWeightKg}kg`;
}

function renderGauges(evaluation) {
  const { apap, drowsiness, giBleeding, redline } = evaluation.gauges;

  const apapFillPct = Math.min(100, Math.round((apap.dailyDoseMg / apap.redlineMg) * 100));
  const cautionTickPct = Math.min(95, Math.round((apap.cautionMg / apap.redlineMg) * 100));

  dom.gaugesDeck.innerHTML = `
    <!-- Gauge 1: APAP Liver Load -->
    <div class="gauge-card status-${apap.status}">
      <div class="gauge-head">
        <span>🧪 对乙酰氨基酚 (APAP) 肝负荷</span>
        <span class="gauge-badge">${escapeHtml(apap.statusLabel)}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num">${apap.dailyDoseMg} <small style="font-size:10.5px;font-weight:600;">mg/日</small></span>
        <span class="gauge-subnum">单次 ${apap.singleDoseMg}mg / 红线 ${apap.redlineMg}mg</span>
      </div>
      <div class="meter-track" title="警戒线 ${apap.cautionMg}mg/日 · 急性肝损伤红线 ${apap.redlineMg}mg/日">
        <div class="meter-fill fill-${apap.status}" style="width:${apapFillPct}%;"></div>
        <div class="meter-tick" style="left:${cautionTickPct}%;" title="警戒线 ${apap.cautionMg}mg"></div>
      </div>
      <div class="gauge-foot">
        基准: ${escapeHtml(apap.populationLabel)} · 检出 ${apap.sourceCount} 个APAP源
      </div>
    </div>

    <!-- Gauge 2: Drowsiness & Driving Risk -->
    <div class="gauge-card status-${drowsiness.status}">
      <div class="gauge-head">
        <span>🚗 嗜睡与药驾风险指数</span>
        <span class="gauge-badge">${escapeHtml(drowsiness.statusLabel)}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num">${drowsiness.score} <small style="font-size:10.5px;font-weight:600;">/ 100</small></span>
        <span class="gauge-subnum">${drowsiness.drivingBan ? '🚫 禁驾/禁高空' : '警觉度正常'}</span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${drowsiness.status}" style="width:${drowsiness.score}%;"></div>
      </div>
      <div class="gauge-foot">
        抗组胺源: ${drowsiness.antihistamineCount} 盒 · 中枢镇静协同评估
      </div>
    </div>

    <!-- Gauge 3: GI Mucosal Bleeding Risk -->
    <div class="gauge-card status-${giBleeding.status}">
      <div class="gauge-head">
        <span>🩸 胃黏膜出血风险指数</span>
        <span class="gauge-badge">${escapeHtml(giBleeding.statusLabel)}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num">${giBleeding.score} <small style="font-size:10.5px;font-weight:600;">/ 100</small></span>
        <span class="gauge-subnum">NSAIDs: ${giBleeding.nsaidCount} 盒</span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${giBleeding.status}" style="width:${giBleeding.score}%;"></div>
      </div>
      <div class="gauge-foot">
        评估布洛芬/阿司匹林/散利痛/抗凝/酒精叠加
      </div>
    </div>

    <!-- Gauge 4: Disulfiram & Cardiovascular Redlines -->
    <div class="gauge-card status-${redline.status}">
      <div class="gauge-head">
        <span>⚡ 双硫仑 / 升压 / 酶红线</span>
        <span class="gauge-badge">${redline.status === 'danger' ? '高危触发' : redline.status === 'caution' ? '需干预' : '安全'}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num" style="font-size:12.5px;font-family:var(--font-sans);">
          ${escapeHtml(redline.statusLabel)}
        </span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${redline.status}" style="width:${redline.status === 'danger' ? 100 : redline.status === 'caution' ? 60 : 8}%;"></div>
      </div>
      <div class="gauge-foot">
        头孢·甲硝唑禁酒 / 西柚CYP3A4 / 麻黄升压监控
      </div>
    </div>
  `;
}

function renderDossier(evaluation) {
  const { overallRisk, conflicts, hiddenWesternItems, pediatricAlerts } = evaluation;

  dom.triageBanner.className = `triage-banner level-${overallRisk.level}`;
  dom.triageBanner.innerHTML = `
    <div class="triage-title">${escapeHtml(overallRisk.label)}</div>
    <p class="triage-desc">${escapeHtml(overallRisk.summary)}</p>
  `;

  const blocks = [];

  // Active Hot-Search Preset Story
  if (state.activePresetId) {
    const preset = TRAGEDY_PRESETS.find((p) => p.id === state.activePresetId);
    if (preset) {
      blocks.push(`
        <div class="preset-story-box">
          <strong>热搜案例复盘 ${escapeHtml(preset.hashtag)}</strong>
          ${escapeHtml(preset.scenario)}
        </div>
      `);
    }
  }

  // Pediatric Safety Warnings
  if (pediatricAlerts.length > 0) {
    const rows = pediatricAlerts
      .map(
        (p) =>
          `<div style="margin-top:4px;font-size:11.5px;">• <strong>${escapeHtml(p.itemName)}</strong>：${escapeHtml(p.message)}</div>`
      )
      .join('');
    blocks.push(`
      <div class="conflict-card">
        <div class="conflict-badge-row">
          <span class="conflict-badge">👶 儿童用药年龄/体重安全警报</span>
        </div>
        ${rows}
      </div>
    `);
  }

  // Hidden Western Ingredient Spotlight (`中成药隐形西药透视`)
  const tcmHiddenOnly = hiddenWesternItems.filter((h) => h.isTcmWithWestern);
  const deceptiveCompounds = hiddenWesternItems.filter((h) => !h.isTcmWithWestern && h.revealText);

  if (tcmHiddenOnly.length > 0 || deceptiveCompounds.length > 0) {
    const itemsToShow = [...tcmHiddenOnly, ...deceptiveCompounds];
    const rowsHtml = itemsToShow
      .map(
        (h) => `
          <div class="xray-item-row">
            <h4>
              <span>${escapeHtml(h.name)}</span>
              <span class="micro-tag ${h.isTcmWithWestern ? 'tag-hidden-western' : ''}">${escapeHtml(h.badge)}</span>
            </h4>
            ${h.herbalFacade ? `<div class="xray-facade">表面印象/草本：${escapeHtml(h.herbalFacade)}</div>` : ''}
            <div class="xray-reveal">🔬 ${escapeHtml(h.revealText)}</div>
          </div>
        `
      )
      .join('');

    blocks.push(`
      <section class="xray-dossier-card">
        <div class="xray-dossier-title">
          <span>⚠️ 隐形西药与复方底牌透视 (${itemsToShow.length} 项)</span>
        </div>
        ${rowsHtml}
      </section>
    `);
  }

  // Detailed Conflict Breakdown Cards
  if (conflicts.length > 0) {
    for (const c of conflicts) {
      const pills = (c.involvedItemNames || [])
        .map((n) => `<span>${escapeHtml(n)}</span>`)
        .join('');
      const swapBtn = c.swapSuggestion
        ? `<button type="button"
                   class="swap-action-btn"
                   data-swap-from="${escapeHtml(c.swapSuggestion.fromItemId)}"
                   data-swap-to="${escapeHtml(c.swapSuggestion.toItemId)}">
             ${escapeHtml(c.swapSuggestion.buttonLabel)}
           </button>`
        : '';

      blocks.push(`
        <article class="conflict-card sev-${c.severity}">
          <div class="conflict-badge-row">
            <span class="conflict-badge">${escapeHtml(c.badge)}</span>
          </div>
          <h3>${escapeHtml(c.title)}</h3>
          <div class="involved-pills">${pills}</div>
          <p class="conflict-detail"><strong>药理机制：</strong>${escapeHtml(c.mechanism)}</p>
          ${c.symptoms ? `<p class="conflict-detail"><strong>典型症状：</strong>${escapeHtml(c.symptoms)}</p>` : ''}
          <div class="safe-action-box">
            <strong>✅ 药师安全拆解建议：</strong>${escapeHtml(c.safeAction)}
            ${swapBtn}
          </div>
        </article>
      `);
    }
  } else if (evaluation.selectedItems.length > 0) {
    // Safe item notes
    const notes = evaluation.selectedItems
      .map(
        (it) => `
          <div class="xray-item-row" style="margin-top:6px;">
            <h4><span>${escapeHtml(it.name)}</span><span class="micro-tag">${it.dailyDoses}次/日</span></h4>
            <div style="font-size:11.5px;color:var(--by-ink-secondary);line-height:1.5;">${escapeHtml(it.clinicalNote)}</div>
          </div>
        `
      )
      .join('');
    blocks.push(`
      <div class="safe-action-box">
        <strong>🟢 当前盘内未触发配伍冲突 · 单药服用要点：</strong>
        ${notes}
      </div>
    `);
  }

  blocks.push(`
    <footer class="clinical-disclaimer">
      <strong>⚕️ 临床药学科普免责声明：</strong>本系统成分数据与相互作用规则整理自国家药监局（NMPA）公开非处方药/处方药说明书及临床药理学共识，仅供公众健康科普与家庭药箱自查参考，<strong>不构成医疗诊断或个体化处方建议</strong>。不同厂家规格可能存在差异，服药前请务必核对实物说明书，慢病、孕产妇及婴幼儿用药请咨询执业药师或医师。
    </footer>
  `);

  dom.dossierScroll.innerHTML = blocks.join('');
}

function renderAll() {
  renderPopulationControls();
  renderCategoryPills();
  renderCabinetList();
  renderPresetsBar();
  renderActiveTray();

  const evaluation = evaluateMedicationTray(state.tray, {
    population: state.population,
    childWeightKg: state.childWeightKg
  });

  radar.update(evaluation);
  renderGauges(evaluation);
  renderDossier(evaluation);
}

// =========================================================================
// Family Warning Poster Modal Logic
// =========================================================================
let currentPosterSvg = '';

function openPosterModal() {
  dom.posterFamilyInput.value = state.familyTitle;
  refreshPosterPreview();
  dom.posterModal.hidden = false;
}

function refreshPosterPreview() {
  state.familyTitle = dom.posterFamilyInput.value.trim() || '我家常备药箱';
  try {
    localStorage.setItem(STORAGE_KEYS.familyTitle, state.familyTitle);
  } catch {
    // ignore
  }
  const ids = Array.from(state.bookmarkedIds);
  dom.posterCabinetStat.textContent = `已根据收藏的 ${ids.length} 款常备药定制生成`;
  currentPosterSvg = generateCabinetPosterSvg(ids, { familyName: state.familyTitle });
  dom.posterPreviewHost.innerHTML = currentPosterSvg;
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// =========================================================================
// Medication Safety Scenario Quiz Modal Logic
// =========================================================================
function openQuizModal() {
  renderQuizStep();
  dom.quizModal.hidden = false;
}

function renderQuizStep() {
  const total = QUIZ_QUESTIONS.length;
  if (state.quiz.index >= total) {
    dom.quizModalBody.innerHTML = `
      <div style="text-align:center;padding:18px 8px;">
        <div style="font-size:38px;margin-bottom:8px;">🏆</div>
        <h3 style="margin:0 0 8px;font-size:20px;">家庭安全用药通关得分：${state.quiz.score} / ${total}</h3>
        <p style="color:var(--by-ink-secondary);font-size:13.5px;line-height:1.6;max-width:460px;margin:0 auto 18px;">
          ${
            state.quiz.score >= 7
              ? '太棒了！您已精准掌握对乙酰氨基酚防叠吃、中成药隐形西药识别、头孢/甲硝唑防双硫仑与慢病药避坑核心法则！'
              : '很多家庭踩雷正是因为药名极具迷惑性！建议点击「生成我家药箱警示贴」发到相亲相爱一家人群里共同避坑。'
          }
        </p>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button type="button" class="action-btn btn-quiz" id="quizRestartBtn">🔄 重新挑战测验</button>
          <button type="button" class="action-btn btn-poster" id="quizToPosterBtn">🏷️ 去生成我家药箱警示贴</button>
        </div>
      </div>
    `;
    return;
  }

  const q = QUIZ_QUESTIONS[state.quiz.index];
  const answered = state.quiz.selectedOpt !== null;

  const optsHtml = q.options
    .map((optText, idx) => {
      let cls = 'quiz-opt-btn';
      if (answered) {
        if (idx === q.answerIndex) cls += ' is-correct';
        else if (idx === state.quiz.selectedOpt) cls += ' is-wrong';
      }
      return `
        <button type="button" class="${cls}" data-quiz-opt="${idx}" ${answered ? 'disabled' : ''}>
          ${String.fromCharCode(65 + idx)}. ${escapeHtml(optText)}
        </button>
      `;
    })
    .join('');

  dom.quizModalBody.innerHTML = `
    <div class="quiz-progress">
      <span>第 ${state.quiz.index + 1} / ${total} 题</span>
      <span>当前答对：${state.quiz.score} 题</span>
    </div>
    <h3 class="quiz-question-title">${escapeHtml(q.question)}</h3>
    <div class="quiz-options">${optsHtml}</div>
    ${
      answered
        ? `
          <div class="quiz-feedback">
            <strong>${state.quiz.selectedOpt === q.answerIndex ? '✅ 回答正确！' : '❌ 差点踩雷！'}</strong>
            <div style="margin-top:4px;">${escapeHtml(q.explanation)}</div>
          </div>
          <div class="quiz-footer-btns">
            <button type="button" class="action-btn" id="quizLoadRadarBtn">🔬 载入雷达亲眼看此冲突</button>
            <button type="button" class="action-btn btn-quiz" id="quizNextBtn">
              ${state.quiz.index + 1 < total ? '下一题 →' : '查看成绩单 →'}
            </button>
          </div>
        `
        : ''
    }
  `;
}

// Subtle non-blocking toast helper
let toastTimer = null;
function showToast(msg) {
  let el = document.getElementById('by-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'by-toast';
    el.style.cssText =
      'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:8px 16px;border-radius:999px;font-size:12.5px;font-weight:700;z-index:90;box-shadow:0 8px 24px rgba(0,0,0,0.25);transition:opacity 0.2s;';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.opacity = '0';
  }, 2400);
}

// =========================================================================
// Event Listeners
// =========================================================================
dom.nightModeBtn.addEventListener('click', () => {
  applyTheme(state.theme === 'night' ? 'light' : 'night');
});

dom.popBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.population = btn.dataset.pop;
    renderAll();
  });
});

dom.childWeightInput.addEventListener('input', () => {
  state.childWeightKg = Number(dom.childWeightInput.value) || 20;
  renderAll();
});

dom.cabinetSearch.addEventListener('input', () => {
  state.searchQuery = dom.cabinetSearch.value;
  dom.searchClearBtn.hidden = !state.searchQuery;
  renderCabinetList();
});

dom.searchClearBtn.addEventListener('click', () => {
  state.searchQuery = '';
  dom.cabinetSearch.value = '';
  dom.searchClearBtn.hidden = true;
  renderCabinetList();
});

dom.categoryPills.addEventListener('click', (e) => {
  const pill = e.target.closest('[data-cat]');
  if (!pill) return;
  state.activeCategory = pill.dataset.cat;
  renderCategoryPills();
  renderCabinetList();
});

dom.cabinetList.addEventListener('click', (e) => {
  const bmBtn = e.target.closest('[data-bookmark-id]');
  if (bmBtn) {
    e.stopPropagation();
    const id = bmBtn.dataset.bookmarkId;
    if (state.bookmarkedIds.has(id)) state.bookmarkedIds.delete(id);
    else state.bookmarkedIds.add(id);
    saveCabinet();
    renderCategoryPills();
    renderCabinetList();
    return;
  }

  const card = e.target.closest('[data-card-id]');
  if (card) {
    toggleTrayItem(card.dataset.cardId);
  }
});

dom.presetsBar.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-preset-id]');
  if (btn) applyPreset(btn.dataset.presetId);
});

dom.activeTrayItems.addEventListener('click', (e) => {
  const doseBtn = e.target.closest('[data-tray-dose]');
  if (doseBtn) {
    setItemDailyDoses(doseBtn.dataset.trayId, Number(doseBtn.dataset.trayDose));
    return;
  }
  const rmBtn = e.target.closest('[data-remove-id]');
  if (rmBtn) {
    toggleTrayItem(rmBtn.dataset.removeId);
  }
});

dom.xrayToggleBtn.addEventListener('click', () => {
  state.xrayMode = !state.xrayMode;
  dom.xrayToggleBtn.classList.toggle('is-xray-on', state.xrayMode);
  dom.xrayToggleBtn.textContent = state.xrayMode ? '🔬 隐形西药透视: 开' : '🔬 隐形西药透视: 关';
  radar.setXrayMode(state.xrayMode);
});

dom.bookmarkTrayBtn.addEventListener('click', () => {
  if (state.tray.length === 0) {
    showToast('当前核查盘为空');
    return;
  }
  state.tray.forEach((t) => state.bookmarkedIds.add(t.id));
  saveCabinet();
  renderCategoryPills();
  renderCabinetList();
  showToast(`已将当前 ${state.tray.length} 款加入「我家常备药箱」`);
});

dom.clearTrayBtn.addEventListener('click', () => {
  state.tray = [];
  state.activePresetId = null;
  renderAll();
});

dom.dossierScroll.addEventListener('click', (e) => {
  const swapBtn = e.target.closest('[data-swap-from]');
  if (swapBtn) {
    swapTrayItem(swapBtn.dataset.swapFrom, swapBtn.dataset.swapTo);
  }
});

// Poster Modal Listeners
dom.posterToggleBtn.addEventListener('click', openPosterModal);
dom.posterFamilyInput.addEventListener('input', refreshPosterPreview);

dom.downloadPosterSvgBtn.addEventListener('click', () => {
  const blob = new Blob([currentPosterSvg], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(blob, `${state.familyTitle}-混吃警示贴.svg`);
  showToast('矢量 SVG 警示贴已下载');
});

dom.downloadPosterPngBtn.addEventListener('click', async () => {
  try {
    const pngBlob = await renderSvgToPngBlob(currentPosterSvg, 2);
    triggerBlobDownload(pngBlob, `${state.familyTitle}-混吃警示贴.png`);
    showToast('高清 PNG 警示贴已生成下载');
  } catch {
    showToast('PNG 导出失败，请尝试下载 SVG');
  }
});

// Quiz Modal Listeners
dom.quizToggleBtn.addEventListener('click', openQuizModal);

dom.quizModalBody.addEventListener('click', (e) => {
  const optBtn = e.target.closest('[data-quiz-opt]');
  if (optBtn && state.quiz.selectedOpt === null) {
    const chosen = Number(optBtn.dataset.quizOpt);
    const q = QUIZ_QUESTIONS[state.quiz.index];
    state.quiz.selectedOpt = chosen;
    state.quiz.answeredCount += 1;
    if (chosen === q.answerIndex) state.quiz.score += 1;
    renderQuizStep();
    return;
  }

  if (e.target.closest('#quizNextBtn')) {
    state.quiz.index += 1;
    state.quiz.selectedOpt = null;
    renderQuizStep();
    return;
  }

  if (e.target.closest('#quizLoadRadarBtn')) {
    const q = QUIZ_QUESTIONS[state.quiz.index];
    if (q?.radarTray) {
      state.activePresetId = null;
      state.tray = q.radarTray.map((t) => ({ ...t }));
      dom.quizModal.hidden = true;
      renderAll();
      showToast('已将该题目冲突组合载入双部雷达');
    }
    return;
  }

  if (e.target.closest('#quizRestartBtn')) {
    state.quiz = { index: 0, selectedOpt: null, score: 0, answeredCount: 0 };
    renderQuizStep();
    return;
  }

  if (e.target.closest('#quizToPosterBtn')) {
    dom.quizModal.hidden = true;
    openPosterModal();
  }
});

// Modal Close Handlers
document.addEventListener('click', (e) => {
  const closeBtn = e.target.closest('[data-close-modal]');
  if (closeBtn) {
    document.getElementById(closeBtn.dataset.closeModal).hidden = true;
    return;
  }
  if (e.target === dom.posterModal) dom.posterModal.hidden = true;
  if (e.target === dom.quizModal) dom.quizModal.hidden = true;
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    dom.posterModal.hidden = true;
    dom.quizModal.hidden = true;
  }
});

// Boot
applyTheme(state.theme);
renderAll();
