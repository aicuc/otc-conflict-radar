/**
 * BianYao (辨药) — Standalone Application Controller (v1.1.0 Global Flagship Edition)
 * Features: Live EN/ZH i18n, URL Deep-Link Tray Sharing, Contributor Wizard, Poster & Quiz.
 */

import {
  CATEGORIES,
  MOLECULES,
  MEDICATION_ITEMS,
  TRAGEDY_PRESETS,
  QUIZ_QUESTIONS,
  DEFAULT_BOOKMARKED_CABINET,
  UI_TEXT,
  localizeCategory,
  localizeMolecule,
  localizeMedication,
  localizePreset,
  localizeQuizQuestion,
  normalizeTrayInput,
  evaluateMedicationTray,
  getMedicationById
} from './data/index.js';
import { BipartiteRadar } from './radar/bipartite-radar.js';
import { RADAR_STAGE_CSS } from './radar/radar-styles.js';
import { generateCabinetPosterSvg, renderSvgToPngBlob } from './radar/poster-generator.js';

const REPO_URL = 'https://github.com/aicuc/otc-conflict-radar';
const STORAGE_KEYS = {
  theme: 'bianyao_theme_v1',
  lang: 'bianyao_lang_v1',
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

if (!document.getElementById('by-radar-stage-styles')) {
  const styleEl = document.createElement('style');
  styleEl.id = 'by-radar-stage-styles';
  styleEl.textContent = RADAR_STAGE_CSS;
  document.head.appendChild(styleEl);
}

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

// Parse URL query parameters (`?tray=...&lang=en&pop=adult&preset=...`)
function readInitialUrlState() {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  const lang = urlLang === 'en' || urlLang === 'zh' ? urlLang : loadStorage(STORAGE_KEYS.lang, 'zh');

  const popParam = params.get('pop');
  const population = ['adult', 'liver_sensitive', 'child'].includes(popParam) ? popParam : 'adult';
  const childWeightKg = Math.max(8, Math.min(45, Number(params.get('weight')) || 20));

  let activePresetId = TRAGEDY_PRESETS[0].id;
  let tray = TRAGEDY_PRESETS[0].tray.map((t) => ({ ...t }));

  const presetParam = params.get('preset');
  const trayParam = params.get('tray');

  if (trayParam !== null) {
    const tokens = trayParam
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, MAX_TRAY_ITEMS);
    const parsed = normalizeTrayInput(tokens).map(({ id, dailyDoses }) => ({ id, dailyDoses }));
    if (parsed.length > 0 || trayParam === '') {
      tray = parsed;
      activePresetId = null;
    }
  } else if (presetParam) {
    const found = TRAGEDY_PRESETS.find((p) => p.id === presetParam);
    if (found) {
      activePresetId = found.id;
      tray = found.tray.map((t) => ({ ...t }));
    }
  }

  return { lang, population, childWeightKg, activePresetId, tray };
}

const initUrl = readInitialUrlState();

const state = {
  theme: loadStorage(STORAGE_KEYS.theme, 'light'),
  lang: initUrl.lang === 'en' ? 'en' : 'zh',
  searchQuery: '',
  activeCategory: 'all',
  population: initUrl.population,
  childWeightKg: initUrl.childWeightKg,
  xrayMode: true,
  activePresetId: initUrl.activePresetId,
  tray: initUrl.tray,
  bookmarkedIds: new Set(loadStorageJson(STORAGE_KEYS.cabinet, DEFAULT_BOOKMARKED_CABINET)),
  familyTitle: loadStorage(STORAGE_KEYS.familyTitle, '爸妈常备药箱'),
  quiz: {
    index: 0,
    selectedOpt: null,
    score: 0,
    answeredCount: 0
  },
  contrib: {
    name: '小快克 (小儿氨酚黄那敏)',
    nameEn: 'DayQuil Severe Cold & Flu',
    genericName: 'Acetaminophen + Dextromethorphan + Phenylephrine',
    category: 'cold-compound',
    doseSpec: '1 tablet',
    defaultDailyDoses: 3,
    isTcmWithWestern: false,
    hiddenWesternReveal: 'Contains Acetaminophen 325mg + Dextromethorphan 10mg + Decongestant 5mg',
    molecules: {
      apap: { checked: true, amount: 325 },
      dextromethorphan: { checked: true, amount: 10 },
      pseudoephedrine: { checked: true, amount: 5 }
    }
  }
};

function txt() {
  return UI_TEXT[state.lang] || UI_TEXT.zh;
}

function saveCabinet() {
  try {
    localStorage.setItem(STORAGE_KEYS.cabinet, JSON.stringify(Array.from(state.bookmarkedIds)));
  } catch {
    // ignore
  }
}

function buildShareableUrl() {
  const url = new URL(window.location.href);
  const trayStr = state.tray
    .map((entry) => {
      const med = getMedicationById(entry.id);
      return med && entry.dailyDoses === med.defaultDailyDoses
        ? entry.id
        : `${entry.id}:${entry.dailyDoses}`;
    })
    .join(',');

  if (trayStr) url.searchParams.set('tray', trayStr);
  else url.searchParams.delete('tray');

  url.searchParams.set('lang', state.lang);
  if (state.population !== 'adult') {
    url.searchParams.set('pop', state.population);
    if (state.population === 'child') {
      url.searchParams.set('weight', String(state.childWeightKg));
    } else {
      url.searchParams.delete('weight');
    }
  } else {
    url.searchParams.delete('pop');
    url.searchParams.delete('weight');
  }
  url.searchParams.delete('preset');
  return url.toString();
}

function syncUrlBar() {
  try {
    const nextUrl = buildShareableUrl();
    window.history.replaceState(null, '', nextUrl);
  } catch {
    // ignore file:// history restrictions
  }
}

// DOM References
const dom = {
  brandTitleText: document.getElementById('brandTitleText'),
  brandSubCnText: document.getElementById('brandSubCnText'),
  brandSubEnText: document.getElementById('brandSubEnText'),
  popAdultBtn: document.getElementById('popAdultBtn'),
  popLiverBtn: document.getElementById('popLiverBtn'),
  popChildBtn: document.getElementById('popChildBtn'),
  popBtns: document.querySelectorAll('[data-pop]'),
  childWeightControl: document.getElementById('childWeightControl'),
  childWeightInput: document.getElementById('childWeightInput'),
  childWeightLabel: document.getElementById('childWeightLabel'),
  shareLinkBtn: document.getElementById('shareLinkBtn'),
  contributeToggleBtn: document.getElementById('contributeToggleBtn'),
  nightModeBtn: document.getElementById('nightModeBtn'),
  langToggleBtn: document.getElementById('langToggleBtn'),
  cabinetHeaderLabel: document.getElementById('cabinetHeaderLabel'),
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
  posterModalTitle: document.getElementById('posterModalTitle'),
  posterTitleLabel: document.getElementById('posterTitleLabel'),
  posterFamilyInput: document.getElementById('posterFamilyInput'),
  posterCabinetStat: document.getElementById('posterCabinetStat'),
  posterPreviewHost: document.getElementById('posterPreviewHost'),
  downloadPosterPngBtn: document.getElementById('downloadPosterPngBtn'),
  downloadPosterSvgBtn: document.getElementById('downloadPosterSvgBtn'),
  quizToggleBtn: document.getElementById('quizToggleBtn'),
  quizModal: document.getElementById('quizModal'),
  quizModalTitle: document.getElementById('quizModalTitle'),
  quizModalBody: document.getElementById('quizModalBody'),
  contributeModal: document.getElementById('contributeModal'),
  contributeModalTitle: document.getElementById('contributeModalTitle'),
  contributeModalBody: document.getElementById('contributeModalBody')
};

const radar = new BipartiteRadar(dom.radarStageHost, {
  theme: state.theme,
  lang: state.lang,
  xrayMode: state.xrayMode,
  onPickPreset(presetId) {
    applyPreset(presetId);
  }
});

function applyTheme(theme) {
  state.theme = theme === 'night' ? 'night' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  dom.nightModeBtn.classList.toggle('is-night', state.theme === 'night');
  const t = txt();
  dom.nightModeBtn.textContent = state.theme === 'night' ? t.btnNightOff : t.btnNightOn;
  radar.setTheme(state.theme);
  try {
    localStorage.setItem(STORAGE_KEYS.theme, state.theme);
  } catch {
    // ignore
  }
}

function setLanguage(lang) {
  state.lang = lang === 'en' ? 'en' : 'zh';
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
  radar.setLang(state.lang);
  try {
    localStorage.setItem(STORAGE_KEYS.lang, state.lang);
  } catch {
    // ignore
  }
  renderAll();
}

function renderStaticChromeText() {
  const t = txt();
  const isEn = state.lang === 'en';
  dom.brandTitleText.textContent = t.brandTitle;
  dom.brandSubCnText.textContent = t.brandSubCn;
  dom.brandSubEnText.textContent = t.brandSubEn;
  dom.popAdultBtn.textContent = t.popAdult;
  dom.popLiverBtn.textContent = t.popLiver;
  dom.popChildBtn.textContent = t.popChild;
  dom.shareLinkBtn.textContent = t.btnShare;
  dom.posterToggleBtn.textContent = t.btnPoster;
  dom.quizToggleBtn.textContent = t.btnQuiz;
  dom.contributeToggleBtn.textContent = t.btnAddMed;
  dom.nightModeBtn.textContent = state.theme === 'night' ? t.btnNightOff : t.btnNightOn;
  dom.langToggleBtn.textContent = t.btnLang;
  dom.cabinetHeaderLabel.textContent = t.cabinetHeader;
  dom.cabinetSearch.placeholder = t.cabinetSearchPlaceholder;
  dom.xrayToggleBtn.textContent = state.xrayMode ? t.xrayOn : t.xrayOff;
  dom.bookmarkTrayBtn.textContent = t.saveTrayToCabinet;
  dom.clearTrayBtn.textContent = t.clearTray;
  dom.quizModalTitle.textContent = isEn
    ? '💊 Household Medication Safety Quiz (8 Scenarios)'
    : '💊 家庭高频「混吃避坑」实战测验';
  dom.contributeModalTitle.textContent = isEn
    ? '➕ Add OTC Medicine Wizard · Fork or Open Issue in 1 Click'
    : '➕ 零代码补充常备药向导 · 一键生成 JSON / Fork PR / 提交 Issue';
}

function applyPreset(presetId) {
  const preset = TRAGEDY_PRESETS.find((p) => p.id === presetId);
  if (!preset) return;
  state.activePresetId = preset.id;
  state.tray = preset.tray.map((t) => ({ ...t }));
  if (preset.population) state.population = preset.population;
  renderAll();
}

function toggleTrayItem(itemId) {
  const idx = state.tray.findIndex((t) => t.id === itemId);
  state.activePresetId = null;
  if (idx >= 0) {
    state.tray.splice(idx, 1);
  } else {
    if (state.tray.length >= MAX_TRAY_ITEMS) {
      showToast(txt().toastMaxTray);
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
  const rawMed = getMedicationById(toId);
  if (idx < 0 || !rawMed) return;
  const locMed = localizeMedication(rawMed, state.lang);
  state.activePresetId = null;
  if (state.tray.some((t) => t.id === toId)) {
    state.tray.splice(idx, 1);
  } else {
    state.tray[idx] = {
      id: toId,
      dailyDoses: rawMed.defaultDailyDoses || 1
    };
  }
  showToast(
    state.lang === 'en'
      ? `Swapped to safe alternative: ${locMed.name}`
      : `已替换为安全对照：${locMed.name}`
  );
  renderAll();
}

function renderCategoryPills() {
  const t = txt();
  const bookmarkPill = `
    <button type="button" class="cat-pill cat-bookmark ${state.activeCategory === 'bookmarked' ? 'is-active' : ''}" data-cat="bookmarked">
      ${escapeHtml(t.bookmarkTab)} (${state.bookmarkedIds.size})
    </button>
  `;

  const pillsHtml = CATEGORIES.map((rawCat) => {
    const c = localizeCategory(rawCat, state.lang);
    return `
      <button type="button" class="cat-pill ${state.activeCategory === c.id ? 'is-active' : ''}" data-cat="${c.id}">
        ${escapeHtml(c.shortLabel)}
      </button>
    `;
  }).join('');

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

    const locEn = localizeMedication(item, 'en');
    const inBasic =
      item.name.toLowerCase().includes(q) ||
      item.nameEn.toLowerCase().includes(q) ||
      item.genericName.toLowerCase().includes(q) ||
      item.genericNameEn.toLowerCase().includes(q) ||
      (item.hiddenWesternReveal && item.hiddenWesternReveal.toLowerCase().includes(q)) ||
      (locEn.hiddenWesternReveal && locEn.hiddenWesternReveal.toLowerCase().includes(q)) ||
      item.keywords.some((k) => k.toLowerCase().includes(q));
    if (inBasic) return true;

    return item.ingredients.some((ing) => {
      const mol = MOLECULES[ing.moleculeId];
      const molEn = localizeMolecule(mol, 'en');
      return (
        ing.label.toLowerCase().includes(q) ||
        (mol &&
          (mol.name.toLowerCase().includes(q) ||
            mol.enName.toLowerCase().includes(q) ||
            molEn.shortName.toLowerCase().includes(q)))
      );
    });
  });
}

function renderCabinetList() {
  const t = txt();
  const isEn = state.lang === 'en';
  const filtered = getFilteredMedications();
  dom.cabinetCountPill.textContent = `${filtered.length} / ${MEDICATION_ITEMS.length} ${t.countUnit}`;
  const selectedIds = new Set(state.tray.map((x) => x.id));

  if (filtered.length === 0) {
    dom.cabinetList.innerHTML = `
      <div style="padding:28px 12px;text-align:center;color:var(--by-muted);font-size:12.5px;">
        ${escapeHtml(t.noSearchMatch)}
      </div>
    `;
    return;
  }

  dom.cabinetList.innerHTML = filtered
    .map((rawItem) => {
      const item = localizeMedication(rawItem, state.lang);
      const isSelected = selectedIds.has(item.id);
      const isBookmarked = state.bookmarkedIds.has(item.id);
      const bandColor = CATEGORY_COLOR_MAP.get(item.category) || '#2563eb';
      const apapIng = rawItem.ingredients.find((i) => i.moleculeId === 'apap');
      const hasAlcohol = rawItem.ingredients.some((i) => i.moleculeId === 'ethanol');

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
                      title="${isBookmarked ? 'Remove bookmark' : 'Save to household cabinet'}">
                ${isBookmarked ? '★' : '☆'}
              </button>
              <span class="select-pill">${isSelected ? escapeHtml(t.selectInTray) : escapeHtml(t.selectAdd)}</span>
            </div>
          </div>
          <div class="drug-generic">${escapeHtml(item.genericName)} · ${t.singleDosePrefix} ${escapeHtml(item.doseSpec)}</div>
          <div class="drug-tags">
            <span class="micro-tag">${escapeHtml(item.otcBadge)}</span>
            ${
              item.isTcmWithWestern
                ? `<span class="micro-tag tag-hidden-western">${isEn ? '⚠️ Hidden Western Drug' : '⚠️ 中成药含西药'}</span>`
                : ''
            }
            ${
              apapIng
                ? `<span class="micro-tag tag-apap">APAP ${apapIng.amount}mg</span>`
                : ''
            }
            ${
              hasAlcohol
                ? `<span class="micro-tag tag-alcohol">${isEn ? '🍷 Contains Ethanol' : '🍷 含乙醇酒精'}</span>`
                : ''
            }
          </div>
        </div>
      `;
    })
    .join('');
}

function renderPresetsBar() {
  const t = txt();
  dom.presetsBar.innerHTML =
    `<span class="presets-label">${escapeHtml(t.presetsLabel)}</span>` +
    TRAGEDY_PRESETS.map((rawPreset) => {
      const p = localizePreset(rawPreset, state.lang);
      return `
        <button type="button"
                class="preset-chip ${state.activePresetId === p.id ? 'is-active' : ''}"
                data-preset-id="${escapeHtml(p.id)}"
                title="${escapeHtml(p.hashtag)}">
          ${escapeHtml(p.shortTitle)}
        </button>
      `;
    }).join('');
}

function renderActiveTray() {
  const t = txt();
  if (state.tray.length === 0) {
    dom.activeTrayItems.innerHTML = `
      <span style="font-size:12px;color:var(--by-muted);">
        ${escapeHtml(t.emptyTrayHint)}
      </span>
    `;
    return;
  }

  dom.activeTrayItems.innerHTML = state.tray
    .map((entry) => {
      const rawMed = getMedicationById(entry.id);
      if (!rawMed) return '';
      const med = localizeMedication(rawMed, state.lang);
      const bandColor = CATEGORY_COLOR_MAP.get(med.category) || '#2563eb';
      const doseBtns = [1, 2, 3, 4]
        .map(
          (d) => `
            <button type="button"
                    class="dose-btn ${entry.dailyDoses === d ? 'is-active' : ''}"
                    data-tray-dose="${d}"
                    data-tray-id="${escapeHtml(med.id)}"
                    title="${d}x/day">${d}x</button>
          `
        )
        .join('');

      return `
        <div class="tray-chip" style="--chip-band:${bandColor};">
          <span class="tray-chip-name" title="${escapeHtml(med.name)}">${escapeHtml(med.name)}</span>
          <div class="dose-stepper" role="group">${doseBtns}</div>
          <button type="button" class="tray-remove-btn" data-remove-id="${escapeHtml(med.id)}" aria-label="Remove">×</button>
        </div>
      `;
    })
    .join('');
}

function renderPopulationControls() {
  const t = txt();
  dom.popBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.pop === state.population);
  });
  dom.childWeightControl.hidden = state.population !== 'child';
  dom.childWeightLabel.textContent = `${t.childWeightPrefix} ${state.childWeightKg}kg`;
}

function renderGauges(evaluation) {
  const t = txt();
  const isEn = state.lang === 'en';
  const { apap, drowsiness, giBleeding, redline } = evaluation.gauges;

  const apapFillPct = Math.min(100, Math.round((apap.dailyDoseMg / apap.redlineMg) * 100));
  const cautionTickPct = Math.min(95, Math.round((apap.cautionMg / apap.redlineMg) * 100));

  dom.gaugesDeck.innerHTML = `
    <div class="gauge-card status-${apap.status}">
      <div class="gauge-head">
        <span>${escapeHtml(t.gaugeApapTitle)}</span>
        <span class="gauge-badge">${escapeHtml(apap.statusLabel)}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num">${apap.dailyDoseMg} <small style="font-size:10.5px;font-weight:600;">${isEn ? 'mg/d' : 'mg/日'}</small></span>
        <span class="gauge-subnum">${escapeHtml(t.gaugeApapSub(apap.singleDoseMg, apap.redlineMg))}</span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${apap.status}" style="width:${apapFillPct}%;"></div>
        <div class="meter-tick" style="left:${cautionTickPct}%;"></div>
      </div>
      <div class="gauge-foot">${escapeHtml(t.gaugeApapFoot(apap.populationLabel, apap.sourceCount))}</div>
    </div>

    <div class="gauge-card status-${drowsiness.status}">
      <div class="gauge-head">
        <span>${escapeHtml(t.gaugeDrowsyTitle)}</span>
        <span class="gauge-badge">${escapeHtml(drowsiness.statusLabel)}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num">${drowsiness.score} <small style="font-size:10.5px;font-weight:600;">/ 100</small></span>
        <span class="gauge-subnum">${escapeHtml(drowsiness.drivingBan ? t.gaugeDrowsyBan : t.gaugeDrowsyOk)}</span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${drowsiness.status}" style="width:${drowsiness.score}%;"></div>
      </div>
      <div class="gauge-foot">${escapeHtml(t.gaugeDrowsyFoot(drowsiness.antihistamineCount))}</div>
    </div>

    <div class="gauge-card status-${giBleeding.status}">
      <div class="gauge-head">
        <span>${escapeHtml(t.gaugeGiTitle)}</span>
        <span class="gauge-badge">${escapeHtml(giBleeding.statusLabel)}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num">${giBleeding.score} <small style="font-size:10.5px;font-weight:600;">/ 100</small></span>
        <span class="gauge-subnum">NSAIDs: ${giBleeding.nsaidCount}</span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${giBleeding.status}" style="width:${giBleeding.score}%;"></div>
      </div>
      <div class="gauge-foot">${escapeHtml(t.gaugeGiFoot)}</div>
    </div>

    <div class="gauge-card status-${redline.status}">
      <div class="gauge-head">
        <span>${escapeHtml(t.gaugeRedlineTitle)}</span>
        <span class="gauge-badge">${escapeHtml(redline.status === 'danger' ? t.badgeHighRisk : redline.status === 'caution' ? t.badgeCaution : t.badgeSafe)}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num" style="font-size:12px;font-family:var(--font-sans);">
          ${escapeHtml(redline.statusLabel)}
        </span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${redline.status}" style="width:${redline.status === 'danger' ? 100 : redline.status === 'caution' ? 60 : 8}%;"></div>
      </div>
      <div class="gauge-foot">${escapeHtml(t.gaugeRedlineFoot)}</div>
    </div>
  `;
}

function renderDossier(evaluation) {
  const t = txt();
  const isEn = state.lang === 'en';
  const { overallRisk, conflicts, hiddenWesternItems, pediatricAlerts } = evaluation;

  dom.triageBanner.className = `triage-banner level-${overallRisk.level}`;
  dom.triageBanner.innerHTML = `
    <div class="triage-title">${escapeHtml(overallRisk.label)}</div>
    <p class="triage-desc">${escapeHtml(overallRisk.summary)}</p>
  `;

  const blocks = [];

  if (state.activePresetId) {
    const rawPreset = TRAGEDY_PRESETS.find((p) => p.id === state.activePresetId);
    if (rawPreset) {
      const preset = localizePreset(rawPreset, state.lang);
      blocks.push(`
        <div class="preset-story-box">
          <strong>${escapeHtml(t.presetStoryHeader)} ${escapeHtml(preset.hashtag)}</strong>
          ${escapeHtml(preset.scenario)}
        </div>
      `);
    }
  }

  if (pediatricAlerts.length > 0) {
    const rows = pediatricAlerts
      .map(
        (p) =>
          `<div style="margin-top:4px;font-size:11.5px;">• <strong>${escapeHtml(p.itemName)}</strong>: ${escapeHtml(p.message)}</div>`
      )
      .join('');
    blocks.push(`
      <div class="conflict-card">
        <div class="conflict-badge-row">
          <span class="conflict-badge">${escapeHtml(t.pediatricCardBadge)}</span>
        </div>
        ${rows}
      </div>
    `);
  }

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
            ${h.herbalFacade ? `<div class="xray-facade">${escapeHtml(t.herbalFacadePrefix)}${escapeHtml(h.herbalFacade)}</div>` : ''}
            <div class="xray-reveal">🔬 ${escapeHtml(h.revealText)}</div>
          </div>
        `
      )
      .join('');

    blocks.push(`
      <section class="xray-dossier-card">
        <div class="xray-dossier-title">
          <span>${escapeHtml(t.xrayDossierTitle(itemsToShow.length))}</span>
        </div>
        ${rowsHtml}
      </section>
    `);
  }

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
          <p class="conflict-detail"><strong>${escapeHtml(t.mechanismLabel)}</strong>${escapeHtml(c.mechanism)}</p>
          ${c.symptoms ? `<p class="conflict-detail"><strong>${escapeHtml(t.symptomsLabel)}</strong>${escapeHtml(c.symptoms)}</p>` : ''}
          <div class="safe-action-box">
            <strong>${escapeHtml(t.safeActionLabel)}</strong>${escapeHtml(c.safeAction)}
            ${swapBtn}
          </div>
        </article>
      `);
    }
  } else if (evaluation.selectedItems.length > 0) {
    const notes = evaluation.selectedItems
      .map(
        (it) => `
          <div class="xray-item-row" style="margin-top:6px;">
            <h4><span>${escapeHtml(it.name)}</span><span class="micro-tag">${it.dailyDoses}${isEn ? 'x/d' : '次/日'}</span></h4>
            <div style="font-size:11.5px;color:var(--by-ink-secondary);line-height:1.5;">${escapeHtml(it.clinicalNote)}</div>
          </div>
        `
      )
      .join('');
    blocks.push(`
      <div class="safe-action-box">
        <strong>${escapeHtml(t.safeSingleNotesHeader)}</strong>
        ${notes}
      </div>
    `);
  }

  blocks.push(`<footer class="clinical-disclaimer">${t.disclaimerHtml}</footer>`);
  dom.dossierScroll.innerHTML = blocks.join('');
}

function renderAll() {
  renderStaticChromeText();
  renderPopulationControls();
  renderCategoryPills();
  renderCabinetList();
  renderPresetsBar();
  renderActiveTray();
  syncUrlBar();

  const evaluation = evaluateMedicationTray(state.tray, {
    population: state.population,
    childWeightKg: state.childWeightKg,
    lang: state.lang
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
  dom.posterCabinetStat.textContent =
    state.lang === 'en'
      ? `Customized from ${ids.length} bookmarked cabinet items`
      : `已根据收藏的 ${ids.length} 款常备药定制生成`;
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
// Medication Safety Scenario Quiz Modal
// =========================================================================
function openQuizModal() {
  renderQuizStep();
  dom.quizModal.hidden = false;
}

function renderQuizStep() {
  const isEn = state.lang === 'en';
  const total = QUIZ_QUESTIONS.length;
  if (state.quiz.index >= total) {
    dom.quizModalBody.innerHTML = `
      <div style="text-align:center;padding:18px 8px;">
        <div style="font-size:38px;margin-bottom:8px;">🏆</div>
        <h3 style="margin:0 0 8px;font-size:20px;">
          ${isEn ? `Final Safety Score: ${state.quiz.score} / ${total}` : `家庭安全用药通关得分：${state.quiz.score} / ${total}`}
        </h3>
        <p style="color:var(--by-ink-secondary);font-size:13.5px;line-height:1.6;max-width:460px;margin:0 auto 18px;">
          ${
            isEn
              ? 'Share this tool or generate a customized Safety Poster for your family medicine cabinet!'
              : '建议点击「生成我家药箱警示贴」保存到手机发到家族群里共同避坑！'
          }
        </p>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button type="button" class="action-btn btn-quiz" id="quizRestartBtn">${isEn ? '🔄 Retry Quiz' : '🔄 重新挑战测验'}</button>
          <button type="button" class="action-btn btn-poster" id="quizToPosterBtn">${isEn ? '🏷️ Generate Family Poster' : '🏷️ 去生成我家药箱警示贴'}</button>
        </div>
      </div>
    `;
    return;
  }

  const rawQ = QUIZ_QUESTIONS[state.quiz.index];
  const q = localizeQuizQuestion(rawQ, state.lang);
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
      <span>${isEn ? `Question ${state.quiz.index + 1} of ${total}` : `第 ${state.quiz.index + 1} / ${total} 题`}</span>
      <span>${isEn ? `Score: ${state.quiz.score}` : `当前答对：${state.quiz.score} 题`}</span>
    </div>
    <h3 class="quiz-question-title">${escapeHtml(q.question)}</h3>
    <div class="quiz-options">${optsHtml}</div>
    ${
      answered
        ? `
          <div class="quiz-feedback">
            <strong>${state.quiz.selectedOpt === q.answerIndex ? (isEn ? '✅ Correct!' : '✅ 回答正确！') : isEn ? '❌ Watch Out!' : '❌ 差点踩雷！'}</strong>
            <div style="margin-top:4px;">${escapeHtml(q.explanation)}</div>
          </div>
          <div class="quiz-footer-btns">
            <button type="button" class="action-btn" id="quizLoadRadarBtn">${isEn ? '🔬 Inspect This Combo on Radar' : '🔬 载入雷达亲眼看此冲突'}</button>
            <button type="button" class="action-btn btn-quiz" id="quizNextBtn">
              ${state.quiz.index + 1 < total ? (isEn ? 'Next →' : '下一题 →') : isEn ? 'See Results →' : '查看成绩单 →'}
            </button>
          </div>
        `
        : ''
    }
  `;
}

// =========================================================================
// Zero-Code "Add OTC Medicine" Open-Source Contributor Wizard
// =========================================================================
const WIZARD_MOLECULE_IDS = [
  'apap',
  'nsaid',
  'chlorpheniramine',
  'diphenhydramine',
  'cetirizine',
  'loratadine',
  'pseudoephedrine',
  'dextromethorphan',
  'caffeine',
  'amantadine',
  'ethanol',
  'cephalosporin',
  'nitroimidazole',
  'ephedra',
  'glycyrrhiza',
  'glibenclamide',
  'mucolytic'
];

function slugifyId(str) {
  const clean = String(str || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return clean || 'custom-otc-item';
}

function buildContributorJsonObject() {
  const c = state.contrib;
  const ingredients = [];
  for (const molId of WIZARD_MOLECULE_IDS) {
    const st = c.molecules[molId];
    if (st?.checked && Number(st.amount) > 0) {
      const mol = MOLECULES[molId];
      const unit = mol?.unit || 'mg';
      ingredients.push({
        moleculeId: molId,
        amount: Number(st.amount),
        unit,
        label: `${mol?.shortName || molId} ${Number(st.amount)}${unit}`
      });
    }
  }

  return {
    id: slugifyId(c.nameEn || c.name),
    name: c.name.trim() || '未命名药品',
    nameEn: c.nameEn.trim() || c.name.trim(),
    genericName: c.genericName.trim() || '复方制剂',
    category: c.category,
    dosageForm: '片剂/颗粒',
    otcBadge: c.isTcmWithWestern ? 'OTC·含西药' : 'OTC',
    doseSpec: c.doseSpec.trim() || '1 tablet',
    defaultDailyDoses: Number(c.defaultDailyDoses) || 3,
    maxRecommendedDailyDoses: 4,
    isTcmWithWestern: Boolean(c.isTcmWithWestern),
    hasHiddenWestern: Boolean(c.isTcmWithWestern || ingredients.length >= 2),
    herbalFacade: null,
    hiddenWesternReveal: c.hiddenWesternReveal.trim() || null,
    pediatricAlert: null,
    safeAlternativeId: null,
    keywords: [slugifyId(c.nameEn || c.name)],
    clinicalNote: 'Submitted via BianYao Contributor Wizard (verified against package insert).',
    ingredients
  };
}

function buildPreFilledIssueUrl(entryObj) {
  const jsonBlock = JSON.stringify(entryObj, null, 2);
  const title = `[Add OTC] ${entryObj.name} (${entryObj.nameEn})`;
  const body = [
    '### New OTC / Herbal-Combo Medication Submission',
    '',
    `- **Brand Name**: ${entryObj.name} / ${entryObj.nameEn}`,
    `- **Category**: \`${entryObj.category}\``,
    `- **Standard Single Dose**: ${entryObj.doseSpec} (${entryObj.defaultDailyDoses}x/day)`,
    `- **Hidden Western Drug inside Herbal Name?**: ${entryObj.isTcmWithWestern ? 'Yes ⚠️' : 'No'}`,
    '',
    '#### Generated `src/data/medications.js` Entry',
    '```json',
    jsonBlock,
    '```',
    '',
    '#### Package Insert / Regulatory Source',
    '- [ ] Verified exact mg amounts per single dose from official NMPA / FDA Drug Facts package insert.'
  ].join('\n');

  return `${REPO_URL}/issues/new?labels=new-medication&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

function openContributeModal() {
  renderContributeWizard();
  dom.contributeModal.hidden = false;
}

function renderContributeWizard() {
  const isEn = state.lang === 'en';
  const c = state.contrib;
  const catOptions = CATEGORIES.filter((cat) => cat.id !== 'all')
    .map((rawCat) => {
      const loc = localizeCategory(rawCat, state.lang);
      return `<option value="${loc.id}" ${c.category === loc.id ? 'selected' : ''}>${escapeHtml(loc.label)}</option>`;
    })
    .join('');

  const molRows = WIZARD_MOLECULE_IDS.map((mId) => {
    const mol = localizeMolecule(MOLECULES[mId], state.lang);
    const st = c.molecules[mId] || { checked: false, amount: 100 };
    return `
      <div class="mol-pick-row">
        <label>
          <input type="checkbox" data-wiz-mol-check="${mId}" ${st.checked ? 'checked' : ''} />
          <span>${escapeHtml(mol.shortName)}</span>
        </label>
        <div class="mol-pick-amt">
          <input type="number" step="0.1" min="0.1" data-wiz-mol-amt="${mId}" value="${st.amount}" ${st.checked ? '' : 'disabled'} />
          <span>${escapeHtml(mol.unit)}</span>
        </div>
      </div>
    `;
  }).join('');

  const entryObj = buildContributorJsonObject();
  const jsonStr = JSON.stringify(entryObj, null, 2);
  const issueUrl = buildPreFilledIssueUrl(entryObj);

  dom.contributeModalBody.innerHTML = `
    <div class="contrib-grid">
      <div class="contrib-form" id="contribFormWrap">
        <div class="contrib-row-2">
          <div class="contrib-field">
            <label>${isEn ? 'Local / CN Brand Name' : '药品名称 (中文/商品名)'}</label>
            <input type="text" id="wizName" value="${escapeHtml(c.name)}" />
          </div>
          <div class="contrib-field">
            <label>${isEn ? 'English / Global Brand Name' : '英文名称 / 国际商品名 (选填)'}</label>
            <input type="text" id="wizNameEn" value="${escapeHtml(c.nameEn)}" />
          </div>
        </div>

        <div class="contrib-row-2">
          <div class="contrib-field">
            <label>${isEn ? 'Category' : '所属分类'}</label>
            <select id="wizCategory">${catOptions}</select>
          </div>
          <div class="contrib-field">
            <label>${isEn ? 'Single Dose Spec & Daily Freq' : '单次规格 & 每日次数'}</label>
            <div style="display:flex;gap:6px;">
              <input type="text" id="wizDoseSpec" value="${escapeHtml(c.doseSpec)}" placeholder="1 tablet / 1袋" />
              <select id="wizDailyDoses" style="width:82px;">
                ${[1, 2, 3, 4].map((n) => `<option value="${n}" ${Number(c.defaultDailyDoses) === n ? 'selected' : ''}>${n}x/d</option>`).join('')}
              </select>
            </div>
          </div>
        </div>

        <div class="contrib-field">
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input type="checkbox" id="wizHiddenFlag" style="width:auto;" ${c.isTcmWithWestern ? 'checked' : ''} />
            <span>${isEn ? '⚠️ Herbal / Patent Medicine hiding Western synthetic drugs' : '⚠️ 属于「中成药/草本名里含隐形西药」雷区'}</span>
          </label>
          <input type="text" id="wizRevealText" value="${escapeHtml(c.hiddenWesternReveal)}" placeholder="${isEn ? 'One-line hidden ingredient summary from Drug Facts...' : '一句话揭秘说明书隐藏西药含量...'}" style="margin-top:4px;" />
        </div>

        <div class="contrib-field">
          <label>${isEn ? 'Active Molecules per Single Dose (from Package Insert)' : '勾选单次剂量所含活性成分与毫克数 (核对说明书)'}</label>
          <div class="mol-picker-box">${molRows}</div>
        </div>
      </div>

      <div class="contrib-preview-col">
        <div style="font-size:12px;font-weight:800;color:var(--by-ink-secondary);">
          ${isEn ? 'Live Generated Dataset Entry (src/data/medications.js)' : '实时生成的开源词条 JSON (可直接提交 PR 或 Issue)'}
        </div>
        <pre class="contrib-code-preview" id="wizJsonPreview">${escapeHtml(jsonStr)}</pre>
        <div class="contrib-actions-stack">
          <button type="button" class="action-btn btn-quiz" id="copyContribJsonBtn" style="justify-content:center;padding:8px;">
            ${isEn ? '📋 1. Copy Generated JSON Entry' : '📋 1. 一键复制 JSON 词条代码'}
          </button>
          <a class="action-btn btn-star" id="forkEditLink" href="${REPO_URL}/edit/main/src/data/medications.js" target="_blank" rel="noopener noreferrer" style="justify-content:center;padding:8px;">
            ${isEn ? '🍴 2. Fork & Edit medications.js on GitHub (PR)' : '🍴 2. 在 GitHub 上 Fork 并粘贴提交 PR'}
          </a>
          <a class="action-btn btn-poster" id="submitIssueLink" href="${escapeHtml(issueUrl)}" target="_blank" rel="noopener noreferrer" style="justify-content:center;padding:8px;">
            ${isEn ? '📝 3. Submit Pre-filled GitHub Issue (Zero Git Needed)' : '📝 3. 免代码一键提交预填药品 Issue'}
          </a>
        </div>
      </div>
    </div>
  `;
}

function updateContributePreviewOnly() {
  const entryObj = buildContributorJsonObject();
  const previewEl = document.getElementById('wizJsonPreview');
  const issueEl = document.getElementById('submitIssueLink');
  if (previewEl) previewEl.textContent = JSON.stringify(entryObj, null, 2);
  if (issueEl) issueEl.href = buildPreFilledIssueUrl(entryObj);
}

// Toast Helper
let toastTimer = null;
function showToast(msg) {
  let el = document.getElementById('by-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'by-toast';
    el.style.cssText =
      'position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:8px 16px;border-radius:999px;font-size:12.5px;font-weight:700;z-index:90;box-shadow:0 8px 24px rgba(0,0,0,0.28);transition:opacity 0.2s;pointer-events:none;';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.opacity = '0';
  }, 2600);
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  ta.remove();
}

// =========================================================================
// Event Listeners
// =========================================================================
dom.nightModeBtn.addEventListener('click', () => {
  applyTheme(state.theme === 'night' ? 'light' : 'night');
});

dom.langToggleBtn.addEventListener('click', () => {
  setLanguage(state.lang === 'en' ? 'zh' : 'en');
});

dom.shareLinkBtn.addEventListener('click', async () => {
  const url = buildShareableUrl();
  try {
    await copyTextToClipboard(url);
    showToast(txt().toastLinkCopied);
  } catch {
    showToast(url);
  }
});

dom.contributeToggleBtn.addEventListener('click', openContributeModal);

dom.contributeModalBody.addEventListener('input', (e) => {
  const c = state.contrib;
  if (e.target.id === 'wizName') c.name = e.target.value;
  if (e.target.id === 'wizNameEn') c.nameEn = e.target.value;
  if (e.target.id === 'wizCategory') c.category = e.target.value;
  if (e.target.id === 'wizDoseSpec') c.doseSpec = e.target.value;
  if (e.target.id === 'wizDailyDoses') c.defaultDailyDoses = Number(e.target.value) || 3;
  if (e.target.id === 'wizHiddenFlag') c.isTcmWithWestern = e.target.checked;
  if (e.target.id === 'wizRevealText') c.hiddenWesternReveal = e.target.value;

  const checkMol = e.target.dataset?.wizMolCheck;
  if (checkMol) {
    const prev = c.molecules[checkMol] || { checked: false, amount: 100 };
    c.molecules[checkMol] = { ...prev, checked: e.target.checked };
    const amtInput = dom.contributeModalBody.querySelector(`[data-wiz-mol-amt="${checkMol}"]`);
    if (amtInput) amtInput.disabled = !e.target.checked;
  }

  const amtMol = e.target.dataset?.wizMolAmt;
  if (amtMol) {
    const prev = c.molecules[amtMol] || { checked: true, amount: 100 };
    c.molecules[amtMol] = { ...prev, amount: Number(e.target.value) || 0 };
  }

  updateContributePreviewOnly();
});

dom.contributeModalBody.addEventListener('click', async (e) => {
  if (e.target.closest('#copyContribJsonBtn')) {
    const jsonStr = JSON.stringify(buildContributorJsonObject(), null, 2);
    await copyTextToClipboard(jsonStr);
    showToast(txt().toastJsonCopied);
  }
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
  if (card) toggleTrayItem(card.dataset.cardId);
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
  if (rmBtn) toggleTrayItem(rmBtn.dataset.removeId);
});

dom.xrayToggleBtn.addEventListener('click', () => {
  state.xrayMode = !state.xrayMode;
  dom.xrayToggleBtn.classList.toggle('is-xray-on', state.xrayMode);
  dom.xrayToggleBtn.textContent = state.xrayMode ? txt().xrayOn : txt().xrayOff;
  radar.setXrayMode(state.xrayMode);
});

dom.bookmarkTrayBtn.addEventListener('click', () => {
  if (state.tray.length === 0) return;
  state.tray.forEach((t) => state.bookmarkedIds.add(t.id));
  saveCabinet();
  renderCategoryPills();
  renderCabinetList();
  showToast(
    state.lang === 'en'
      ? `Saved ${state.tray.length} items to My Cabinet`
      : `已将当前 ${state.tray.length} 款加入「我家常备药箱」`
  );
});

dom.clearTrayBtn.addEventListener('click', () => {
  state.tray = [];
  state.activePresetId = null;
  renderAll();
});

dom.dossierScroll.addEventListener('click', (e) => {
  const swapBtn = e.target.closest('[data-swap-from]');
  if (swapBtn) swapTrayItem(swapBtn.dataset.swapFrom, swapBtn.dataset.swapTo);
});

// Poster Modal Listeners
dom.posterToggleBtn.addEventListener('click', openPosterModal);
dom.posterFamilyInput.addEventListener('input', refreshPosterPreview);

dom.downloadPosterSvgBtn.addEventListener('click', () => {
  const blob = new Blob([currentPosterSvg], { type: 'image/svg+xml;charset=utf-8' });
  triggerBlobDownload(blob, `${state.familyTitle}-混吃警示贴.svg`);
});

dom.downloadPosterPngBtn.addEventListener('click', async () => {
  try {
    const pngBlob = await renderSvgToPngBlob(currentPosterSvg, 2);
    triggerBlobDownload(pngBlob, `${state.familyTitle}-混吃警示贴.png`);
  } catch {
    showToast('PNG export failed, try SVG');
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
  if (e.target === dom.contributeModal) dom.contributeModal.hidden = true;
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    dom.posterModal.hidden = true;
    dom.quizModal.hidden = true;
    dom.contributeModal.hidden = true;
  }
});

// Boot
document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
applyTheme(state.theme);
renderAll();
