/**
 * BianYao (辨药) — Embeddable `<otc-conflict-radar>` Web Component
 * Zero-dependency Shadow DOM custom element for hospital blogs, health portals & docs.
 */

import {
  TRAGEDY_PRESETS,
  evaluateMedicationTray,
  pruneMoleculeDuplicates,
  getMedicationById
} from '../data/index.js';
import { BipartiteRadar } from '../radar/bipartite-radar.js';
import { RADAR_STAGE_CSS } from '../radar/radar-styles.js';

const BaseElement = typeof HTMLElement !== 'undefined' ? HTMLElement : class {};

const COMPONENT_CSS = `
:host {
  display: block;
  font-family: 'Avenir Next', 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif;
  --by-card-bg: #ffffff;
  --by-stage-bg: #ffffff;
  --by-subtle-bg: #f1f5f9;
  --by-pill-surface: rgba(247, 248, 250, 0.92);
  --by-ink: #0f172a;
  --by-muted: #64748b;
  --by-border: #e2e8f0;
  --by-border-strong: #cbd5e1;
  --by-violet: #6d28d9;
  --by-blue: #1d4ed8;
  --by-amber-tint: #fffbeb;
  --by-crimson-tint: #fef2f2;
  --by-tooltip-bg: rgba(15, 23, 42, 0.96);
}

:host([theme="night"]) {
  --by-card-bg: #162033;
  --by-stage-bg: #0f1726;
  --by-subtle-bg: #1e293b;
  --by-pill-surface: rgba(19, 27, 46, 0.9);
  --by-ink: #f1f5f9;
  --by-muted: #94a3b8;
  --by-border: #1e293b;
  --by-border-strong: #334155;
  --by-violet: #c4b5fd;
  --by-blue: #60a5fa;
  --by-amber-tint: rgba(217, 119, 6, 0.16);
  --by-crimson-tint: rgba(220, 38, 38, 0.18);
  --by-tooltip-bg: rgba(9, 13, 24, 0.96);
}

.wc-frame {
  border: 1px solid var(--by-border-strong);
  border-radius: 14px;
  overflow: hidden;
  background: var(--by-card-bg);
  color: var(--by-ink);
  box-shadow: 0 6px 24px rgba(15, 23, 42, 0.08);
}

.wc-head {
  padding: 10px 14px;
  border-bottom: 1px solid var(--by-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.wc-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 800;
}

.wc-seal {
  width: 24px;
  height: 24px;
  border-radius: 6px;
  background: var(--by-ink);
  color: var(--by-card-bg);
  display: inline-grid;
  place-items: center;
  font-size: 12px;
  font-weight: 900;
}

.wc-triage-pill {
  font-size: 11.5px;
  font-weight: 800;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--by-subtle-bg);
}

.wc-triage-pill.sev-critical {
  background: #dc2626;
  color: #ffffff;
}

.wc-triage-pill.sev-high,
.wc-triage-pill.sev-moderate {
  background: #d97706;
  color: #ffffff;
}

.wc-triage-pill.sev-safe {
  background: #059669;
  color: #ffffff;
}

.wc-stage {
  height: var(--radar-height, 360px);
  position: relative;
}

.wc-foot {
  padding: 10px 14px;
  border-top: 1px solid var(--by-border);
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 8px;
  background: var(--by-subtle-bg);
}

.wc-stat {
  background: var(--by-card-bg);
  border: 1px solid var(--by-border);
  border-radius: 8px;
  padding: 7px 10px;
  font-size: 11.5px;
}

.wc-stat strong {
  display: block;
  font-size: 13px;
  margin-top: 2px;
}

${RADAR_STAGE_CSS}
`;

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class OtcConflictRadarElement extends BaseElement {
  static get observedAttributes() {
    return ['items', 'preset', 'population', 'child-weight', 'theme', 'xray', 'lang'];
  }

  constructor() {
    super();
    this._tray = TRAGEDY_PRESETS[0].tray.map((t) => ({ ...t }));
    this._population = 'adult';
    this._childWeightKg = 20;
    this._theme = 'light';
    this._lang = 'zh';
    this._xray = true;
    this._evaluation = null;
    this._radar = null;

    if (typeof this.attachShadow === 'function') {
      this.attachShadow({ mode: 'open' });
    }
  }

  connectedCallback() {
    this._syncFromAttributes();
    this._mountDom();
    this._refresh();
  }

  disconnectedCallback() {
    if (this._radar) {
      this._radar.destroy();
      this._radar = null;
    }
  }

  attributeChangedCallback() {
    if (!this.isConnected) return;
    this._syncFromAttributes();
    if (this._radar) {
      this._radar.setTheme(this._theme);
      this._radar.setLang(this._lang);
      this._radar.setXrayMode(this._xray);
    }
    this._refresh();
  }

  _syncFromAttributes() {
    const presetAttr = this.getAttribute('preset');
    const itemsAttr = this.getAttribute('items');

    if (itemsAttr) {
      const trimmed = itemsAttr.trim();
      if (trimmed.startsWith('[')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) this._tray = parsed;
        } catch {
          // ignore malformed JSON attribute
        }
      } else {
        this._tray = trimmed
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map((token) => {
            const [id, mult] = token.split(':');
            const med = getMedicationById(id);
            return {
              id,
              dailyDoses: mult ? Number(mult) : med?.defaultDailyDoses || 2
            };
          });
      }
    } else if (presetAttr) {
      const preset = TRAGEDY_PRESETS.find((p) => p.id === presetAttr);
      if (preset) {
        this._tray = preset.tray.map((t) => ({ ...t }));
      }
    }

    if (this.hasAttribute('population')) {
      this._population = this.getAttribute('population') || 'adult';
    }
    if (this.hasAttribute('child-weight')) {
      this._childWeightKg = Number(this.getAttribute('child-weight')) || 20;
    }
    this._theme = this.getAttribute('theme') === 'night' ? 'night' : 'light';
    this._lang = this.getAttribute('lang') === 'en' ? 'en' : 'zh';
    this._xray = this.getAttribute('xray') !== 'false';
  }

  _mountDom() {
    if (!this.shadowRoot || this._radar) return;
    this.shadowRoot.innerHTML = `
      <style>${COMPONENT_CSS}</style>
      <div class="wc-frame">
        <div class="wc-head">
          <div class="wc-brand">
            <span class="wc-seal">辨</span>
            <span>辨药 BianYao · 家庭药箱混吃冲突雷达</span>
          </div>
          <span class="wc-triage-pill" id="wcTriagePill">核查中…</span>
        </div>
        <div class="wc-stage" id="wcStage"></div>
        <div class="wc-foot" id="wcFoot"></div>
      </div>
    `;

    const stageEl = this.shadowRoot.getElementById('wcStage');
    this._triageEl = this.shadowRoot.getElementById('wcTriagePill');
    this._footEl = this.shadowRoot.getElementById('wcFoot');

    this._radar = new BipartiteRadar(stageEl, {
      theme: this._theme,
      lang: this._lang,
      xrayMode: this._xray,
      onPickPreset: (presetId) => this.loadPreset(presetId),
      onDoseChange: (itemId, nextDoses) => {
        const found = this._tray.find((t) => (typeof t === 'string' ? t.split(':')[0] === itemId : t.id === itemId));
        if (found && typeof found === 'object') {
          found.dailyDoses = nextDoses;
          this._refresh();
        }
      },
      onRemoveItem: (itemId) => {
        this._tray = this._tray.filter((t) => (typeof t === 'string' ? t.split(':')[0] !== itemId : t.id !== itemId));
        this._refresh();
      },
      onPruneMolecule: (molId) => {
        this._tray = pruneMoleculeDuplicates(this._tray, molId);
        this._refresh();
      }
    });
  }

  _refresh() {
    const isEn = this._lang === 'en';
    this._evaluation = evaluateMedicationTray(this._tray, {
      population: this._population,
      childWeightKg: this._childWeightKg,
      lang: this._lang
    });

    const brandSpan = this.shadowRoot?.querySelector('.wc-brand span:last-child');
    if (brandSpan) {
      brandSpan.textContent = isEn
        ? 'BianYao · Household OTC Conflict Radar'
        : '辨药 BianYao · 家庭药箱混吃冲突雷达';
    }

    if (this._radar) {
      this._radar.setLang(this._lang);
      this._radar.update(this._evaluation);
    }
    if (this._triageEl) {
      const risk = this._evaluation.overallRisk;
      this._triageEl.className = `wc-triage-pill sev-${risk.level}`;
      this._triageEl.textContent = risk.label;
    }
    if (this._footEl) {
      const g = this._evaluation.gauges;
      this._footEl.innerHTML = `
        <div class="wc-stat">
          <span>${isEn ? 'Acetaminophen (APAP) Load' : '对乙酰氨基酚 (APAP) 日负荷'}</span>
          <strong>${g.apap.dailyDoseMg} / ${g.apap.redlineMg} mg (${esc(g.apap.statusLabel)})</strong>
        </div>
        <div class="wc-stat">
          <span>${isEn ? 'Sedation & Driving Risk' : '嗜睡与药驾指数'}</span>
          <strong>${g.drowsiness.score}/100 · ${esc(g.drowsiness.statusLabel)}</strong>
        </div>
        <div class="wc-stat">
          <span>${isEn ? 'GI Bleeding Risk' : '胃黏膜出血指数'}</span>
          <strong>${g.giBleeding.score}/100 · ${esc(g.giBleeding.statusLabel)}</strong>
        </div>
        <div class="wc-stat">
          <span>${isEn ? 'Acute Redlines' : '急性禁忌红线'}</span>
          <strong>${esc(g.redline.statusLabel)}</strong>
        </div>
      `;
    }

    if (typeof CustomEvent !== 'undefined' && typeof this.dispatchEvent === 'function') {
      this.dispatchEvent(
        new CustomEvent('radar-change', {
          detail: this._evaluation,
          bubbles: true,
          composed: true
        })
      );
    }
  }

  /**
   * Imperative API: update tray items & evaluation options
   */
  setTray(trayInput, options = {}) {
    this._tray = Array.isArray(trayInput) ? trayInput : [];
    if (options.population) this._population = options.population;
    if (options.childWeightKg) this._childWeightKg = options.childWeightKg;
    if (options.lang) this._lang = options.lang === 'en' ? 'en' : 'zh';
    this._refresh();
    return this._evaluation;
  }

  /**
   * Imperative API: load one of the 8 hot-search presets
   */
  loadPreset(presetId) {
    const preset = TRAGEDY_PRESETS.find((p) => p.id === presetId);
    if (!preset) return null;
    this._tray = preset.tray.map((t) => ({ ...t }));
    if (preset.population) this._population = preset.population;
    this._refresh();
    return this._evaluation;
  }

  /**
   * Imperative API: inspect latest evaluation object
   */
  getEvaluation() {
    if (!this._evaluation) {
      this._evaluation = evaluateMedicationTray(this._tray, {
        population: this._population,
        childWeightKg: this._childWeightKg
      });
    }
    return this._evaluation;
  }
}

export function registerOtcConflictRadar(tagName = 'otc-conflict-radar') {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, OtcConflictRadarElement);
  }
  return OtcConflictRadarElement;
}

// Auto-register when loaded in browser
registerOtcConflictRadar();
