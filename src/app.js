/**
 * BianYao (辨药) v1.2.0 — Tactile Canvas & Metabolism Timeline Controller
 * Minimal prose, maximal hands-on interaction: Drag-Drop tiles, on-canvas steppers,
 * molecule spotlight locking, 1-click Auto-Fix, and 0h-12h PK Curve Simulator.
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
  pruneMoleculeDuplicates,
  computeAutoFixTray,
  getMedicationById
} from './data/index.js';
import { BipartiteRadar, playTactilePop } from './radar/bipartite-radar.js';
import { RADAR_STAGE_CSS } from './radar/radar-styles.js';
import { MetabolismTimeline } from './radar/pk-timeline.js';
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

function readInitialUrlState() {
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get('lang');
  const lang = urlLang === 'en' || urlLang === 'zh' ? urlLang : loadStorage(STORAGE_KEYS.lang, 'zh');

  const popParam = params.get('pop');
  const population = ['adult', 'liver_sensitive', 'child'].includes(popParam) ? popParam : 'adult';
  const childWeightKg = Math.max(8, Math.min(45, Number(params.get('weight')) || 20));
  const spacingHours = Math.max(0, Math.min(12, Number(params.get('spacing')) || 0));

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

  return { lang, population, childWeightKg, spacingHours, activePresetId, tray };
}

const initUrl = readInitialUrlState();

const state = {
  theme: loadStorage(STORAGE_KEYS.theme, 'light'),
  lang: initUrl.lang === 'en' ? 'en' : 'zh',
  searchQuery: '',
  activeCategory: 'all',
  population: initUrl.population,
  childWeightKg: initUrl.childWeightKg,
  spacingHours: initUrl.spacingHours,
  xrayMode: true,
  activePresetId: initUrl.activePresetId,
  lockedFocus: null,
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
    hiddenWesternReveal: 'Acetaminophen 325mg + Dextromethorphan 10mg + Decongestant 5mg',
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
  if (state.spacingHours > 0) url.searchParams.set('spacing', String(state.spacingHours));
  else url.searchParams.delete('spacing');

  if (state.population !== 'adult') {
    url.searchParams.set('pop', state.population);
    if (state.population === 'child') url.searchParams.set('weight', String(state.childWeightKg));
    else url.searchParams.delete('weight');
  } else {
    url.searchParams.delete('pop');
    url.searchParams.delete('weight');
  }
  url.searchParams.delete('preset');
  return url.toString();
}

function syncUrlBar() {
  try {
    window.history.replaceState(null, '', buildShareableUrl());
  } catch {
    // ignore
  }
}

// DOM References
const dom = {
  brandTitleText: document.getElementById('brandTitleText'),
  brandSubCnText: document.getElementById('brandSubCnText'),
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
  xrayToggleBtn: document.getElementById('xrayToggleBtn'),
  bookmarkTrayBtn: document.getElementById('bookmarkTrayBtn'),
  clearTrayBtn: document.getElementById('clearTrayBtn'),
  radarStageHost: document.getElementById('radarStageHost'),
  spacingTitleLabel: document.getElementById('spacingTitleLabel'),
  spacingSlider: document.getElementById('spacingSlider'),
  spacingHourReadout: document.getElementById('spacingHourReadout'),
  spacingQuickBtns: document.getElementById('spacingQuickBtns'),
  spacingVerdictBadge: document.getElementById('spacingVerdictBadge'),
  pkTimelineCanvas: document.getElementById('pkTimelineCanvas'),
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
  },
  onDropItem(itemId) {
    addItemToTray(itemId);
  },
  onDoseChange(itemId, nextDoses) {
    setItemDailyDoses(itemId, nextDoses);
  },
  onRemoveItem(itemId) {
    removeItemFromTray(itemId);
  },
  onPruneMolecule(molId) {
    pruneByMolecule(molId);
  },
  onNodeSelect(pinned) {
    state.lockedFocus = pinned;
  }
});

const timeline = new MetabolismTimeline(dom.pkTimelineCanvas, {
  theme: state.theme,
  lang: state.lang
});

function applyTheme(theme) {
  state.theme = theme === 'night' ? 'night' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  dom.nightModeBtn.classList.toggle('is-night', state.theme === 'night');
  const t = txt();
  dom.nightModeBtn.textContent = state.theme === 'night' ? t.btnNightOff : t.btnNightOn;
  radar.setTheme(state.theme);
  timeline.setTheme(state.theme);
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
  timeline.setLang(state.lang);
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
  dom.brandSubCnText.textContent = isEn ? '· Household OTC Conflict Radar' : '· 家庭药箱冲突与隐形西药雷达';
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
  dom.spacingTitleLabel.textContent = t.spacingTitle;
  dom.quizModalTitle.textContent = isEn ? '💊 Household OTC Safety Quiz' : '💊 家庭高频「混吃避坑」实战测验';
  dom.contributeModalTitle.textContent = isEn
    ? '➕ Add OTC Medicine · 1-Click JSON / Fork / Issue'
    : '➕ 零代码补充常备药向导 · 一键 JSON / Fork / Issue';
}

function applyPreset(presetId) {
  const preset = TRAGEDY_PRESETS.find((p) => p.id === presetId);
  if (!preset) return;
  state.activePresetId = preset.id;
  state.spacingHours = 0;
  state.tray = preset.tray.map((t) => ({ ...t }));
  if (preset.population) state.population = preset.population;
  playTactilePop(520, 0.04);
  renderAll();
}

function addItemToTray(itemId) {
  if (state.tray.some((t) => t.id === itemId)) {
    renderAll();
    return;
  }
  if (state.tray.length >= MAX_TRAY_ITEMS) {
    showToast(txt().toastMaxTray);
    return;
  }
  const med = getMedicationById(itemId);
  if (!med) return;
  state.activePresetId = null;
  state.tray.push({
    id: itemId,
    dailyDoses: med.defaultDailyDoses || 2
  });
  renderAll();
}

function removeItemFromTray(itemId) {
  const idx = state.tray.findIndex((t) => t.id === itemId);
  if (idx >= 0) {
    state.tray.splice(idx, 1);
    state.activePresetId = null;
    renderAll();
  }
}

function toggleTrayItem(itemId) {
  if (state.tray.some((t) => t.id === itemId)) {
    playTactilePop(360, 0.035);
    removeItemFromTray(itemId);
  } else {
    playTactilePop(560, 0.045);
    addItemToTray(itemId);
  }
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
  playTactilePop(680, 0.06);
  showToast(state.lang === 'en' ? `Swapped: ${locMed.name}` : `已安全替换：${locMed.name}`);
  renderAll();
}

function pruneByMolecule(molId) {
  state.tray = pruneMoleculeDuplicates(state.tray, molId);
  state.activePresetId = null;
  showToast(txt().toastPrunedMol);
  renderAll();
}

function runAutoFixAll() {
  const fixed = computeAutoFixTray(state.tray, {
    population: state.population,
    childWeightKg: state.childWeightKg,
    spacingHours: state.spacingHours
  });
  state.tray = fixed.tray;
  state.spacingHours = fixed.spacingHours;
  state.activePresetId = null;
  radar.clearSpotlight();
  playTactilePop(740, 0.07);
  showToast(txt().toastAutoFixed);
  renderAll();
}

function setSpacingHours(val) {
  state.spacingHours = Math.max(0, Math.min(12, Math.round(Number(val) * 2) / 2));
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
    if (state.activeCategory === 'bookmarked' && !state.bookmarkedIds.has(item.id)) return false;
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

// Left Cabinet: Compact Draggable Pill Tiles (Zero Grey Paragraphs!)
function renderCabinetList() {
  const t = txt();
  const isEn = state.lang === 'en';
  const filtered = getFilteredMedications();
  dom.cabinetCountPill.textContent = `${filtered.length}/${MEDICATION_ITEMS.length}`;
  const selectedIds = new Set(state.tray.map((x) => x.id));

  if (filtered.length === 0) {
    dom.cabinetList.innerHTML = `
      <div style="padding:22px 10px;text-align:center;color:var(--by-muted);font-size:12px;">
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
      const nsaidIng = rawItem.ingredients.find((i) => i.moleculeId === 'nsaid');
      const hasAlcohol = rawItem.ingredients.some((i) => i.moleculeId === 'ethanol');

      const chips = [];
      if (item.isTcmWithWestern) {
        chips.push(`<span class="micro-tag tag-hidden-western">${isEn ? '⚠️HiddenDrug' : '⚠️含西药'}</span>`);
      }
      if (apapIng) {
        chips.push(`<span class="micro-tag tag-apap">APAP ${apapIng.amount}mg</span>`);
      } else if (nsaidIng) {
        chips.push(`<span class="micro-tag">NSAID ${nsaidIng.amount}mg</span>`);
      }
      if (hasAlcohol) {
        chips.push(`<span class="micro-tag tag-alcohol">${isEn ? '🍷Ethanol' : '🍷含醇'}</span>`);
      }
      if (chips.length === 0) {
        chips.push(`<span class="micro-tag">${escapeHtml(item.otcBadge)}</span>`);
      }

      return `
        <div class="drug-tile ${isSelected ? 'is-selected' : ''}"
             draggable="true"
             data-card-id="${escapeHtml(item.id)}"
             style="--drug-band:${bandColor};">
          <div class="tile-main">
            <div class="tile-title-row">
              <span class="drag-grip" aria-hidden="true">⠿</span>
              <span class="drug-name" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</span>
            </div>
            <div class="tile-chips">${chips.join('')}</div>
          </div>
          <div class="tile-actions">
            <button type="button"
                    class="bookmark-btn ${isBookmarked ? 'is-bookmarked' : ''}"
                    data-bookmark-id="${escapeHtml(item.id)}"
                    title="Bookmark">
              ${isBookmarked ? '★' : '☆'}
            </button>
            <span class="tile-add-btn">${isSelected ? escapeHtml(t.selectInTray) : escapeHtml(t.selectAdd)}</span>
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

function renderPopulationControls() {
  const t = txt();
  dom.popBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.pop === state.population);
  });
  dom.childWeightControl.hidden = state.population !== 'child';
  dom.childWeightLabel.textContent = `${t.childWeightPrefix} ${state.childWeightKg}kg`;
}

function renderSpacingDeck(evaluation) {
  const t = txt();
  const isEn = state.lang === 'en';
  const sim = evaluation.spacingSimulation;

  dom.spacingSlider.value = String(state.spacingHours);
  dom.spacingHourReadout.textContent =
    state.spacingHours === 0
      ? t.spacingZeroTag
      : isEn
        ? `+${state.spacingHours}h Gap`
        : `间隔 ${state.spacingHours}h`;

  dom.spacingQuickBtns.querySelectorAll('[data-sp-hour]').forEach((btn) => {
    btn.classList.toggle('is-active', Number(btn.dataset.spHour) === state.spacingHours);
  });

  dom.spacingVerdictBadge.className = `spacing-verdict-pill st-${sim.verdictStatus}`;
  dom.spacingVerdictBadge.textContent = sim.verdictText;

  timeline.update(sim);
}

// Compact 4 Telemetry Gauges (Zero Footnote Clutter!)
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
        <span class="gauge-num">${apap.dailyDoseMg} <small style="font-size:10px;font-weight:600;">/${apap.redlineMg}mg</small></span>
        <span class="gauge-subnum">${isEn ? '1x' : '单次'} ${apap.singleDoseMg}mg</span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${apap.status}" style="width:${apapFillPct}%;"></div>
        <div class="meter-tick" style="left:${cautionTickPct}%;"></div>
      </div>
    </div>

    <div class="gauge-card status-${drowsiness.status}">
      <div class="gauge-head">
        <span>${escapeHtml(t.gaugeDrowsyTitle)}</span>
        <span class="gauge-badge">${escapeHtml(drowsiness.drivingBan ? t.gaugeDrowsyBan : t.badgeSafe)}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num">${drowsiness.score} <small style="font-size:10px;font-weight:600;">/100</small></span>
        <span class="gauge-subnum">H1×${drowsiness.antihistamineCount}</span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${drowsiness.status}" style="width:${drowsiness.score}%;"></div>
      </div>
    </div>

    <div class="gauge-card status-${giBleeding.status}">
      <div class="gauge-head">
        <span>${escapeHtml(t.gaugeGiTitle)}</span>
        <span class="gauge-badge">${escapeHtml(giBleeding.nsaidCount >= 2 ? `${giBleeding.nsaidCount}x NSAID` : giBleeding.status === 'safe' ? t.badgeSafe : t.badgeCaution)}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num">${giBleeding.score} <small style="font-size:10px;font-weight:600;">/100</small></span>
        <span class="gauge-subnum">NSAID×${giBleeding.nsaidCount}</span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${giBleeding.status}" style="width:${giBleeding.score}%;"></div>
      </div>
    </div>

    <div class="gauge-card status-${redline.status}">
      <div class="gauge-head">
        <span>${escapeHtml(t.gaugeRedlineTitle)}</span>
        <span class="gauge-badge">${escapeHtml(redline.status === 'danger' ? t.badgeHighRisk : redline.status === 'caution' ? t.badgeCaution : t.badgeSafe)}</span>
      </div>
      <div class="gauge-value-row">
        <span class="gauge-num" style="font-size:11.5px;font-family:var(--font-sans);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
          ${escapeHtml(redline.statusLabel)}
        </span>
      </div>
      <div class="meter-track">
        <div class="meter-fill fill-${redline.status}" style="width:${redline.status === 'danger' ? 100 : redline.status === 'caution' ? 60 : 8}%;"></div>
      </div>
    </div>
  `;
}

// Right Panel: 1-Click Auto-Fix Console + Visual Ingredient Bars + Collapsible Details
function renderDossier(evaluation) {
  const t = txt();
  const isEn = state.lang === 'en';
  const { overallRisk, conflicts, hiddenWesternItems, pediatricAlerts, spacingSimulation } = evaluation;

  dom.triageBanner.className = `triage-banner level-${overallRisk.level}`;
  const autoFixBtnHtml =
    conflicts.length > 0
      ? `<button type="button" class="autofix-primary-btn" id="autoFixAllBtn">${escapeHtml(t.autoFixAllBtn)} (${conflicts.length})</button>`
      : '';

  dom.triageBanner.innerHTML = `
    <div class="triage-title">${escapeHtml(overallRisk.label)}</div>
    ${autoFixBtnHtml}
  `;

  const blocks = [];

  // Resolved by >=2h Spacing Emerald Badge
  if (spacingSimulation.resolvedRules.length > 0) {
    for (const rr of spacingSimulation.resolvedRules) {
      blocks.push(`
        <div class="xray-item-row" style="border-color:var(--by-emerald);background:var(--by-emerald-tint);">
          <div style="font-size:11.5px;font-weight:800;color:var(--by-emerald);">${escapeHtml(rr.label)}</div>
        </div>
      `);
    }
  }

  // Pediatric Alerts (Compact)
  if (pediatricAlerts.length > 0) {
    const rows = pediatricAlerts
      .map(
        (p) =>
          `<div style="margin-top:3px;font-size:11px;">• <strong>${escapeHtml(p.itemName)}</strong>: ${escapeHtml(p.message)}</div>`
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

  // Visual Hidden-Ingredient Breakdown Bars (Zero Prose Paragraphs!)
  if (hiddenWesternItems.length > 0) {
    const rowsHtml = hiddenWesternItems
      .map((h) => {
        const barChips = h.westernIngredients
          .map((ing) => {
            const fillPct =
              ing.unit === 'mg'
                ? Math.min(100, Math.max(18, Math.round((ing.singleAmount / 500) * 100)))
                : 55;
            const shortMol = ing.moleculeName.split(' (')[0];
            return `
              <span class="ing-bar-chip">
                <span class="ing-bar-fill" style="width:${fillPct}%;"></span>
                <span>${escapeHtml(shortMol)}</span>
                <strong>${ing.singleAmount}${escapeHtml(ing.unit)}</strong>
              </span>
            `;
          })
          .join('');

        return `
          <div class="xray-item-row">
            <h4>
              <span>${escapeHtml(h.name)}</span>
              <span class="micro-tag ${h.isTcmWithWestern ? 'tag-hidden-western' : ''}">${escapeHtml(h.badge)}</span>
            </h4>
            <div class="ing-bar-grid">${barChips}</div>
          </div>
        `;
      })
      .join('');

    blocks.push(`
      <section class="xray-dossier-card">
        <div class="xray-dossier-title">${escapeHtml(t.xrayDossierTitle(hiddenWesternItems.length))}</div>
        ${rowsHtml}
      </section>
    `);
  }

  // Actionable Conflict Cards with 1-Click Fix Buttons + Collapsed `<details>`
  if (conflicts.length > 0) {
    for (const c of conflicts) {
      const pills = (c.involvedItemNames || [])
        .map((n) => `<span>${escapeHtml(n)}</span>`)
        .join('');

      const actionBtns = [];
      if (c.swapSuggestion) {
        actionBtns.push(`
          <button type="button"
                  class="swap-action-btn"
                  data-swap-from="${escapeHtml(c.swapSuggestion.fromItemId)}"
                  data-swap-to="${escapeHtml(c.swapSuggestion.toItemId)}">
            ${escapeHtml(c.swapSuggestion.buttonLabel)}
          </button>
        `);
      }
      if (c.type === 'duplicate' && c.moleculeId) {
        actionBtns.push(`
          <button type="button"
                  class="swap-action-btn btn-secondary-fix"
                  data-dossier-prune="${escapeHtml(c.moleculeId)}">
            ${escapeHtml(t.pruneDuplicateBtn)}
          </button>
        `);
      }
      if (c.canResolveBySpacing) {
        actionBtns.push(`
          <button type="button"
                  class="swap-action-btn"
                  data-set-spacing="2.5">
            ${escapeHtml(t.set2hSpacingBtn)}
          </button>
        `);
      }

      blocks.push(`
        <article class="conflict-card sev-${c.severity}">
          <div class="conflict-badge-row">
            <span class="conflict-badge">${escapeHtml(c.badge)}</span>
          </div>
          <h3>${escapeHtml(c.title)}</h3>
          <div class="involved-pills">${pills}</div>
          ${actionBtns.length > 0 ? `<div class="card-quick-actions">${actionBtns.join('')}</div>` : ''}
          <details class="by-details">
            <summary>${escapeHtml(t.detailsToggle)}</summary>
            <div class="by-details-body">
              <div><strong>${escapeHtml(t.mechanismLabel)}</strong>${escapeHtml(c.mechanism)}</div>
              ${c.symptoms ? `<div style="margin-top:3px;"><strong>${escapeHtml(t.symptomsLabel)}</strong>${escapeHtml(c.symptoms)}</div>` : ''}
              <div style="margin-top:3px;"><strong>${escapeHtml(t.safeActionLabel)}</strong>${escapeHtml(c.safeAction)}</div>
            </div>
          </details>
        </article>
      `);
    }
  } else if (evaluation.selectedItems.length > 0) {
    const chips = evaluation.selectedItems
      .map(
        (it) => `
          <div class="xray-item-row" style="display:flex;align-items:center;justify-content:space-between;">
            <strong style="font-size:11.8px;">${escapeHtml(it.name)}</strong>
            <span class="micro-tag">${it.dailyDoses}${isEn ? 'x/d' : '次/日'} · ${escapeHtml(it.doseSpec)}</span>
          </div>
        `
      )
      .join('');
    blocks.push(`<div>${chips}</div>`);
  }

  // 1-Line Collapsible Clinical Disclaimer
  blocks.push(`
    <details class="clinical-disclaimer">
      <summary>${escapeHtml(t.shortDisclaimerSummary)}</summary>
      <p>${t.disclaimerHtml}</p>
    </details>
  `);

  dom.dossierScroll.innerHTML = blocks.join('');
}

function renderAll() {
  renderStaticChromeText();
  renderPopulationControls();
  renderCategoryPills();
  renderCabinetList();
  renderPresetsBar();
  syncUrlBar();

  const evaluation = evaluateMedicationTray(state.tray, {
    population: state.population,
    childWeightKg: state.childWeightKg,
    spacingHours: state.spacingHours,
    lang: state.lang
  });

  radar.update(evaluation);
  renderSpacingDeck(evaluation);
  renderGauges(evaluation);
  renderDossier(evaluation);
}

// =========================================================================
// Poster, Quiz & Contributor Wizard Modals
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
    state.lang === 'en' ? `${ids.length} saved items` : `已收录 ${ids.length} 款常备药`;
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
        <div style="font-size:36px;margin-bottom:8px;">🏆</div>
        <h3 style="margin:0 0 12px;font-size:19px;">
          ${isEn ? `Score: ${state.quiz.score} / ${total}` : `避坑测验得分：${state.quiz.score} / ${total}`}
        </h3>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button type="button" class="action-btn btn-quiz" id="quizRestartBtn">${isEn ? '🔄 Retry' : '🔄 重新挑战'}</button>
          <button type="button" class="action-btn btn-poster" id="quizToPosterBtn">${isEn ? '🏷️ Safety Poster' : '🏷️ 生成药箱警示贴'}</button>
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
      <span>${state.quiz.index + 1} / ${total}</span>
      <span>✓ ${state.quiz.score}</span>
    </div>
    <h3 class="quiz-question-title">${escapeHtml(q.question)}</h3>
    <div class="quiz-options">${optsHtml}</div>
    ${
      answered
        ? `
          <div class="quiz-feedback">
            <strong>${state.quiz.selectedOpt === q.answerIndex ? '✅' : '❌'}</strong> ${escapeHtml(q.explanation)}
          </div>
          <div class="quiz-footer-btns">
            <button type="button" class="action-btn" id="quizLoadRadarBtn">${isEn ? '🔬 Load in Radar' : '🔬 载入雷达实验'}</button>
            <button type="button" class="action-btn btn-quiz" id="quizNextBtn">${isEn ? 'Next →' : '下一题 →'}</button>
          </div>
        `
        : ''
    }
  `;
}

// Contributor Wizard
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
    clinicalNote: 'Submitted via BianYao Contributor Wizard.',
    ingredients
  };
}

function buildPreFilledIssueUrl(entryObj) {
  const jsonBlock = JSON.stringify(entryObj, null, 2);
  const title = `[Add OTC] ${entryObj.name} (${entryObj.nameEn})`;
  const body = [
    `### New OTC Submission: ${entryObj.name} / ${entryObj.nameEn}`,
    '```json',
    jsonBlock,
    '```'
  ].join('\n');
  return `${REPO_URL}/issues/new?labels=new-medication&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

function openContributeModal() {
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
  dom.contributeModalBody.innerHTML = `
    <div class="contrib-grid">
      <div class="contrib-form">
        <div class="contrib-row-2">
          <div class="contrib-field">
            <label>${isEn ? 'Local Brand Name' : '药品名称 (中文)'}</label>
            <input type="text" id="wizName" value="${escapeHtml(c.name)}" />
          </div>
          <div class="contrib-field">
            <label>${isEn ? 'English Brand Name' : '英文名称 (选填)'}</label>
            <input type="text" id="wizNameEn" value="${escapeHtml(c.nameEn)}" />
          </div>
        </div>
        <div class="contrib-row-2">
          <div class="contrib-field">
            <label>${isEn ? 'Category' : '分类'}</label>
            <select id="wizCategory">${catOptions}</select>
          </div>
          <div class="contrib-field">
            <label>${isEn ? 'Single Dose & Freq' : '单次量 & 频次'}</label>
            <div style="display:flex;gap:6px;">
              <input type="text" id="wizDoseSpec" value="${escapeHtml(c.doseSpec)}" />
              <select id="wizDailyDoses" style="width:76px;">
                ${[1, 2, 3, 4].map((n) => `<option value="${n}" ${Number(c.defaultDailyDoses) === n ? 'selected' : ''}>${n}x/d</option>`).join('')}
              </select>
            </div>
          </div>
        </div>
        <div class="contrib-field">
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input type="checkbox" id="wizHiddenFlag" style="width:auto;" ${c.isTcmWithWestern ? 'checked' : ''} />
            <span>${isEn ? '⚠️ Herbal box hiding synthetic drugs' : '⚠️ 中成药/草本名含隐形西药'}</span>
          </label>
        </div>
        <div class="contrib-field">
          <label>${isEn ? 'Active Molecules (per single dose)' : '勾选单次剂量活性成分 (mg)'}</label>
          <div class="mol-picker-box">${molRows}</div>
        </div>
      </div>

      <div class="contrib-preview-col">
        <pre class="contrib-code-preview" id="wizJsonPreview">${escapeHtml(JSON.stringify(entryObj, null, 2))}</pre>
        <div class="contrib-actions-stack">
          <button type="button" class="action-btn btn-quiz" id="copyContribJsonBtn" style="justify-content:center;padding:8px;">
            ${isEn ? '📋 1. Copy JSON' : '📋 1. 复制 JSON 代码'}
          </button>
          <a class="action-btn btn-star" href="${REPO_URL}/edit/main/src/data/medications.js" target="_blank" rel="noopener noreferrer" style="justify-content:center;padding:8px;">
            ${isEn ? '🍴 2. Fork & Edit medications.js' : '🍴 2. Fork 并编辑 medications.js'}
          </a>
          <a class="action-btn btn-poster" id="submitIssueLink" href="${escapeHtml(buildPreFilledIssueUrl(entryObj))}" target="_blank" rel="noopener noreferrer" style="justify-content:center;padding:8px;">
            ${isEn ? '📝 3. Submit Pre-filled GitHub Issue' : '📝 3. 一键提交预填药品 Issue'}
          </a>
        </div>
      </div>
    </div>
  `;
  dom.contributeModal.hidden = false;
}

let toastTimer = null;
function showToast(msg) {
  let el = document.getElementById('by-toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'by-toast';
    el.style.cssText =
      'position:fixed;bottom:18px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:7px 15px;border-radius:999px;font-size:12px;font-weight:700;z-index:90;box-shadow:0 8px 24px rgba(0,0,0,0.28);transition:opacity 0.2s;pointer-events:none;';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = '1';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.opacity = '0';
  }, 2400);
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

dom.spacingSlider.addEventListener('input', () => {
  setSpacingHours(dom.spacingSlider.value);
});

dom.spacingQuickBtns.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-sp-hour]');
  if (btn) {
    playTactilePop(520, 0.035);
    setSpacingHours(btn.dataset.spHour);
  }
});

dom.triageBanner.addEventListener('click', (e) => {
  if (e.target.closest('#autoFixAllBtn')) {
    runAutoFixAll();
  }
});

dom.dossierScroll.addEventListener('click', (e) => {
  const swapBtn = e.target.closest('[data-swap-from]');
  if (swapBtn) {
    swapTrayItem(swapBtn.dataset.swapFrom, swapBtn.dataset.swapTo);
    return;
  }
  const pruneBtn = e.target.closest('[data-dossier-prune]');
  if (pruneBtn) {
    playTactilePop(680, 0.055);
    pruneByMolecule(pruneBtn.dataset.dossierPrune);
    return;
  }
  const spBtn = e.target.closest('[data-set-spacing]');
  if (spBtn) {
    playTactilePop(640, 0.05);
    setSpacingHours(spBtn.dataset.setSpacing);
  }
});

// Drag & Click from Left Cabinet
dom.cabinetList.addEventListener('dragstart', (e) => {
  const tile = e.target.closest('[data-card-id]');
  if (!tile || !e.dataTransfer) return;
  e.dataTransfer.setData('text/plain', tile.dataset.cardId);
  e.dataTransfer.effectAllowed = 'copy';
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

dom.presetsBar.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-preset-id]');
  if (btn) applyPreset(btn.dataset.presetId);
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
  showToast(state.lang === 'en' ? 'Saved to Cabinet!' : '已存入我家常备药箱！');
});

dom.clearTrayBtn.addEventListener('click', () => {
  state.tray = [];
  state.spacingHours = 0;
  state.activePresetId = null;
  renderAll();
});

// Contribute Modal Listeners
dom.contributeToggleBtn.addEventListener('click', openContributeModal);

dom.contributeModalBody.addEventListener('input', (e) => {
  const c = state.contrib;
  if (e.target.id === 'wizName') c.name = e.target.value;
  if (e.target.id === 'wizNameEn') c.nameEn = e.target.value;
  if (e.target.id === 'wizCategory') c.category = e.target.value;
  if (e.target.id === 'wizDoseSpec') c.doseSpec = e.target.value;
  if (e.target.id === 'wizDailyDoses') c.defaultDailyDoses = Number(e.target.value) || 3;
  if (e.target.id === 'wizHiddenFlag') c.isTcmWithWestern = e.target.checked;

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

  const entryObj = buildContributorJsonObject();
  const previewEl = document.getElementById('wizJsonPreview');
  const issueEl = document.getElementById('submitIssueLink');
  if (previewEl) previewEl.textContent = JSON.stringify(entryObj, null, 2);
  if (issueEl) issueEl.href = buildPreFilledIssueUrl(entryObj);
});

dom.contributeModalBody.addEventListener('click', async (e) => {
  if (e.target.closest('#copyContribJsonBtn')) {
    await copyTextToClipboard(JSON.stringify(buildContributorJsonObject(), null, 2));
    showToast(txt().toastJsonCopied);
  }
});

// Poster & Quiz Listeners
dom.posterToggleBtn.addEventListener('click', openPosterModal);
dom.posterFamilyInput.addEventListener('input', refreshPosterPreview);

dom.downloadPosterSvgBtn.addEventListener('click', () => {
  triggerBlobDownload(new Blob([currentPosterSvg], { type: 'image/svg+xml;charset=utf-8' }), `${state.familyTitle}-警示贴.svg`);
});

dom.downloadPosterPngBtn.addEventListener('click', async () => {
  try {
    const pngBlob = await renderSvgToPngBlob(currentPosterSvg, 2);
    triggerBlobDownload(pngBlob, `${state.familyTitle}-警示贴.png`);
  } catch {
    showToast('PNG export failed');
  }
});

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
      state.spacingHours = 0;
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
