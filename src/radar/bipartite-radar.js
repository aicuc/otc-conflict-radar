/**
 * BianYao (辨药) — Interactive High-DPI HTML5 Canvas + Crisp Overlay
 * Drug <-> Active Molecule Bipartite Toxicology Radar
 *
 * Zero external dependencies. Supports both standalone app & Shadow DOM Web Component.
 */

import { CATEGORIES, UI_TEXT } from '../data/index.js';

const CATEGORY_COLOR_MAP = new Map(CATEGORIES.map((c) => [c.id, c.color]));

const SEVERITY_PALETTE = {
  light: {
    bgGrid: 'rgba(15, 23, 42, 0.045)',
    radarRing: 'rgba(15, 23, 42, 0.07)',
    safe: '#059669',
    safeEdge: 'rgba(15, 23, 42, 0.22)',
    hiddenEdge: '#7c3aed',
    moderate: '#d97706',
    high: '#ea580c',
    critical: '#dc2626',
    bridgePillBg: 'rgba(255, 255, 255, 0.94)',
    bridgePillText: '#991b1b'
  },
  night: {
    bgGrid: 'rgba(148, 163, 184, 0.06)',
    radarRing: 'rgba(148, 163, 184, 0.11)',
    safe: '#10b981',
    safeEdge: 'rgba(148, 163, 184, 0.3)',
    hiddenEdge: '#a78bfa',
    moderate: '#f59e0b',
    high: '#fb923c',
    critical: '#f87171',
    bridgePillBg: 'rgba(15, 23, 42, 0.92)',
    bridgePillText: '#fecaca'
  }
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class BipartiteRadar {
  /**
   * @param {HTMLElement} container
   * @param {object} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.theme = options.theme || 'light';
    this.lang = options.lang === 'en' ? 'en' : 'zh';
    this.xrayMode = options.xrayMode !== undefined ? Boolean(options.xrayMode) : true;
    this.evaluation = null;
    this.hoveredNode = null; // { kind: 'item' | 'molecule', id: string }
    this.pinnedNode = null;
    this.layout = {
      width: 800,
      height: 480,
      itemPositions: new Map(),
      moleculePositions: new Map()
    };

    this.rafId = null;
    this.startTime = performance.now();
    this.disposed = false;

    this._initDom();
    this._bindEvents();
    this._startLoop();
  }

  _initDom() {
    this.container.innerHTML = '';
    this.container.classList.add('by-radar-stage');

    this.canvas = document.createElement('canvas');
    this.canvas.className = 'by-radar-canvas';
    this.canvas.setAttribute('aria-hidden', 'true');

    this.overlay = document.createElement('div');
    this.overlay.className = 'by-radar-overlay';

    this.tooltip = document.createElement('div');
    this.tooltip.className = 'by-radar-tooltip';
    this.tooltip.hidden = true;

    this.container.append(this.canvas, this.overlay, this.tooltip);
    this.ctx = this.canvas.getContext('2d');
  }

  _bindEvents() {
    this.resizeObserver = new ResizeObserver(() => {
      this._resizeCanvas();
      this._computePositions();
      this._syncOverlayPositions();
    });
    this.resizeObserver.observe(this.container);

    this.overlay.addEventListener('pointerover', (e) => {
      const nodeEl = e.target.closest('[data-node-kind]');
      if (!nodeEl) return;
      const kind = nodeEl.dataset.nodeKind;
      const id = nodeEl.dataset.nodeId;
      this.hoveredNode = { kind, id };
      this._updateHighlightClasses();
      this._showTooltip(nodeEl, kind, id);
    });

    this.overlay.addEventListener('pointerout', (e) => {
      const nodeEl = e.target.closest('[data-node-kind]');
      if (!nodeEl) return;
      const related = e.relatedTarget?.closest?.('[data-node-kind]');
      if (related === nodeEl) return;
      this.hoveredNode = null;
      this._updateHighlightClasses();
      if (!this.pinnedNode) {
        this.tooltip.hidden = true;
      } else {
        const pinnedEl = this.overlay.querySelector(
          `[data-node-kind="${this.pinnedNode.kind}"][data-node-id="${this.pinnedNode.id}"]`
        );
        if (pinnedEl) this._showTooltip(pinnedEl, this.pinnedNode.kind, this.pinnedNode.id);
      }
    });

    this.overlay.addEventListener('click', (e) => {
      const doseBtn = e.target.closest('[data-dose-step]');
      if (doseBtn) {
        e.stopPropagation();
        const itemId = doseBtn.dataset.itemId;
        const doses = Number(doseBtn.dataset.doseStep);
        if (this.options.onDoseChange) {
          this.options.onDoseChange(itemId, doses);
        }
        return;
      }

      const presetBtn = e.target.closest('[data-empty-preset]');
      if (presetBtn) {
        if (this.options.onPickPreset) {
          this.options.onPickPreset(presetBtn.dataset.emptyPreset);
        }
        return;
      }

      const nodeEl = e.target.closest('[data-node-kind]');
      if (!nodeEl) {
        this.pinnedNode = null;
        this.tooltip.hidden = true;
        this._updateHighlightClasses();
        return;
      }
      const kind = nodeEl.dataset.nodeKind;
      const id = nodeEl.dataset.nodeId;
      if (this.pinnedNode && this.pinnedNode.kind === kind && this.pinnedNode.id === id) {
        this.pinnedNode = null;
        this.tooltip.hidden = true;
      } else {
        this.pinnedNode = { kind, id };
        this._showTooltip(nodeEl, kind, id);
      }
      this._updateHighlightClasses();
      if (this.options.onNodeSelect) {
        this.options.onNodeSelect(this.pinnedNode);
      }
    });

    this.container.addEventListener('click', (e) => {
      if (!e.target.closest('[data-node-kind]') && !e.target.closest('.by-radar-tooltip')) {
        if (this.pinnedNode) {
          this.pinnedNode = null;
          this.tooltip.hidden = true;
          this._updateHighlightClasses();
        }
      }
    });

    this._resizeCanvas();
  }

  setTheme(theme) {
    this.theme = theme === 'night' ? 'night' : 'light';
  }

  setLang(lang) {
    this.lang = lang === 'en' ? 'en' : 'zh';
    this._renderOverlayNodes();
  }

  setXrayMode(enabled) {
    this.xrayMode = Boolean(enabled);
    this._renderOverlayNodes();
  }

  update(evaluation) {
    this.evaluation = evaluation;
    if (this.pinnedNode) {
      const stillExists =
        this.pinnedNode.kind === 'item'
          ? evaluation.selectedItems.some((i) => i.id === this.pinnedNode.id)
          : evaluation.moleculeNodes.some((m) => m.moleculeId === this.pinnedNode.id);
      if (!stillExists) {
        this.pinnedNode = null;
        this.tooltip.hidden = true;
      }
    }
    this._resizeCanvas();
    this._computePositions();
    this._renderOverlayNodes();
  }

  _resizeCanvas() {
    const rect = this.container.getBoundingClientRect();
    const width = Math.max(320, Math.floor(rect.width || 760));
    const height = Math.max(280, Math.floor(rect.height || 420));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    if (this.canvas.width !== Math.floor(width * dpr) || this.canvas.height !== Math.floor(height * dpr)) {
      this.canvas.width = Math.floor(width * dpr);
      this.canvas.height = Math.floor(height * dpr);
      this.canvas.style.width = `${width}px`;
      this.canvas.style.height = `${height}px`;
    }
    this.dpr = dpr;
    this.layout.width = width;
    this.layout.height = height;
  }

  _computePositions() {
    const { width, height } = this.layout;
    const itemPositions = new Map();
    const moleculePositions = new Map();

    if (!this.evaluation) {
      this.layout.itemPositions = itemPositions;
      this.layout.moleculePositions = moleculePositions;
      return;
    }

    const items = this.evaluation.selectedItems;
    const molecules = this.evaluation.moleculeNodes;
    const isNarrow = width < 560;

    // Left arc for selected medication/food boxes
    const nItems = items.length;
    const topPad = isNarrow ? 54 : 66;
    const bottomPad = isNarrow ? 42 : 44;
    const usableH = Math.max(150, height - topPad - bottomPad);

    items.forEach((item, idx) => {
      const t = nItems === 1 ? 0.5 : idx / (nItems - 1);
      const y = topPad + t * usableH;
      // Subtle inward apothecary curve
      const curveOffset = Math.sin(t * Math.PI) * (isNarrow ? 10 : 22);
      const x = (isNarrow ? width * 0.23 : Math.min(185, width * 0.21)) + curveOffset;
      itemPositions.set(item.id, {
        x,
        y,
        anchorRightX: x + (isNarrow ? 66 : 86),
        anchorY: y
      });
    });

    // Right/Center core arc(s) for extracted pharmacological molecules
    const nMols = molecules.length;
    if (nMols <= 6 || isNarrow) {
      const molTop = isNarrow ? 52 : 64;
      const molBottom = isNarrow ? 42 : 44;
      const molUsable = Math.max(150, height - molTop - molBottom);
      molecules.forEach((molNode, idx) => {
        const t = nMols === 1 ? 0.5 : idx / (nMols - 1);
        const y = molTop + t * molUsable;
        const arcShift = Math.sin(t * Math.PI) * (isNarrow ? -10 : -28);
        const baseX = isNarrow ? width * 0.77 : width * 0.74;
        const x = baseX + arcShift;
        moleculePositions.set(molNode.moleculeId, {
          x,
          y,
          anchorLeftX: x - (isNarrow ? 58 : 76),
          anchorY: y
        });
      });
    } else {
      // Stagger into two clean clinical arcs so 7-12 molecules never overlap
      const colA = [];
      const colB = [];
      molecules.forEach((m, i) => {
        if (i % 2 === 0) colA.push(m);
        else colB.push(m);
      });

      const placeColumn = (list, baseXRatio, curveAmp) => {
        const len = list.length;
        const padTop = 66;
        const padBot = 44;
        const span = Math.max(140, height - padTop - padBot);
        list.forEach((molNode, idx) => {
          const t = len === 1 ? 0.5 : idx / (len - 1);
          const y = padTop + t * span;
          const x = width * baseXRatio + Math.sin(t * Math.PI) * curveAmp;
          moleculePositions.set(molNode.moleculeId, {
            x,
            y,
            anchorLeftX: x - 70,
            anchorY: y
          });
        });
      };

      placeColumn(colA, 0.59, -16);
      placeColumn(colB, 0.83, -12);
    }

    this.layout.itemPositions = itemPositions;
    this.layout.moleculePositions = moleculePositions;
  }

  _renderOverlayNodes() {
    const t = UI_TEXT[this.lang] || UI_TEXT.zh;
    const isEn = this.lang === 'en';

    if (!this.evaluation || this.evaluation.selectedItems.length === 0) {
      this.overlay.innerHTML = `
        <div class="by-radar-empty">
          <div class="by-radar-empty-seal">${escapeHtml(t.radarEmptySeal)}</div>
          <p>${t.radarEmptyDesc}</p>
          <div class="by-radar-empty-actions">
            <button type="button" class="by-chip-btn by-chip-critical" data-empty-preset="apap-liver-crisis">${isEn ? '#FluComboLiverFailure' : '#感冒药混吃致急性肝衰竭#'}</button>
            <button type="button" class="by-chip-btn by-chip-critical" data-empty-preset="disulfiram-huoxiang">${isEn ? '#CephalosporinTinctureShock' : '#头孢配藿香正气水休克#'}</button>
            <button type="button" class="by-chip-btn by-chip-violet" data-empty-preset="hidden-tcm-hypoglycemia">${isEn ? '#HiddenDrugInHerbalPills' : '#中成药里藏强效西药#'}</button>
          </div>
        </div>
      `;
      return;
    }

    const itemsHtml = this.evaluation.selectedItems
      .map((item) => {
        const pos = this.layout.itemPositions.get(item.id) || { x: 120, y: 120 };
        const bandColor = CATEGORY_COLOR_MAP.get(item.category) || '#2563eb';
        const showXray = this.xrayMode && (item.isTcmWithWestern || item.hasHiddenWestern);
        const westernMini = item.ingredients
          .filter((i) => i.moleculeId !== 'herbal_clearing')
          .slice(0, 2)
          .map((i) => i.label.split(' ')[0] + (i.unit === 'mg' ? ` ${i.amount}mg` : ''))
          .join(' + ');

        return `
          <div class="by-node-item ${item.isTcmWithWestern ? 'is-tcm-western' : ''} ${showXray ? 'is-xray-open' : ''}"
               data-node-kind="item"
               data-node-id="${escapeHtml(item.id)}"
               style="left:${pos.x}px; top:${pos.y}px; --band-color:${bandColor};">
            <div class="by-node-item-head">
              <span class="by-node-item-title">${escapeHtml(item.name)}</span>
              <span class="by-node-dose-badge" title="${isEn ? 'Daily dosing frequency' : '单日服用频次'}">${item.dailyDoses}${t.dosesPerDaySuffix}</span>
            </div>
            <div class="by-node-item-sub">${escapeHtml(item.doseSpec)}</div>
            ${
              item.isTcmWithWestern
                ? `<div class="by-node-hidden-pill">${escapeHtml(t.hiddenPillPrefix)}${escapeHtml(westernMini || (isEn ? 'Click to inspect' : '点击透视'))}</div>`
                : showXray && westernMini
                  ? `<div class="by-node-compound-pill">${escapeHtml(t.compoundPillPrefix)}${escapeHtml(westernMini)}</div>`
                  : ''
            }
          </div>
        `;
      })
      .join('');

    const moleculesHtml = this.evaluation.moleculeNodes
      .map((mNode) => {
        const pos = this.layout.moleculePositions.get(mNode.moleculeId) || { x: 520, y: 120 };
        const mol = mNode.molecule;
        const doseText =
          mNode.unit === 'mg' || mNode.unit === 'g'
            ? `${mNode.dailyDoseTotal} ${mNode.unit}${t.perDayUnitSuffix}`
            : `${mNode.sourceItems.length} ${t.sourcesDetectedSuffix}`;

        const dupTag =
          mNode.sourceItems.length >= 2
            ? `<span class="by-mol-dup-count">${mNode.sourceItems.length}${t.boxesStackedSuffix}</span>`
            : `<span class="by-mol-organ">${escapeHtml(mol.organ)}</span>`;

        return `
          <div class="by-node-mol sev-${mNode.severity} ${mNode.isDuplicate ? 'is-duplicate' : ''}"
               data-node-kind="molecule"
               data-node-id="${escapeHtml(mNode.moleculeId)}"
               style="left:${pos.x}px; top:${pos.y}px;">
            <div class="by-node-mol-top">
              <span class="by-mol-dot"></span>
              <span class="by-mol-name">${escapeHtml(mol.shortName)}</span>
            </div>
            <div class="by-node-mol-meta">
              <span class="by-mol-dose">${escapeHtml(doseText)}</span>
              ${dupTag}
            </div>
          </div>
        `;
      })
      .join('');

    this.overlay.innerHTML = `
      <div class="by-radar-col-header by-col-left-label">${escapeHtml(t.radarLeftCol)} (${this.evaluation.selectedItems.length}/6)</div>
      <div class="by-radar-col-header by-col-right-label">${escapeHtml(t.radarRightCol)} (${this.evaluation.moleculeNodes.length})</div>
      ${itemsHtml}
      ${moleculesHtml}
    `;

    this._updateHighlightClasses();
  }

  _syncOverlayPositions() {
    if (!this.evaluation) return;
    for (const el of this.overlay.querySelectorAll('[data-node-kind="item"]')) {
      const pos = this.layout.itemPositions.get(el.dataset.nodeId);
      if (pos) {
        el.style.left = `${pos.x}px`;
        el.style.top = `${pos.y}px`;
      }
    }
    for (const el of this.overlay.querySelectorAll('[data-node-kind="molecule"]')) {
      const pos = this.layout.moleculePositions.get(el.dataset.nodeId);
      if (pos) {
        el.style.left = `${pos.x}px`;
        el.style.top = `${pos.y}px`;
      }
    }
  }

  _getActiveFocus() {
    return this.hoveredNode || this.pinnedNode || null;
  }

  _isConnectedToFocus(focus, kind, id) {
    if (!focus || !this.evaluation) return true;
    if (focus.kind === kind && focus.id === id) return true;

    if (focus.kind === 'item' && kind === 'molecule') {
      return this.evaluation.bipartiteEdges.some(
        (e) => e.fromItemId === focus.id && e.toMoleculeId === id
      );
    }
    if (focus.kind === 'molecule' && kind === 'item') {
      return this.evaluation.bipartiteEdges.some(
        (e) => e.toMoleculeId === focus.id && e.fromItemId === id
      );
    }
    if (focus.kind === 'molecule' && kind === 'molecule') {
      return this.evaluation.contraindicatedBridges.some(
        (b) =>
          (b.fromMoleculeId === focus.id && b.toMoleculeId === id) ||
          (b.toMoleculeId === focus.id && b.fromMoleculeId === id)
      );
    }
    return false;
  }

  _updateHighlightClasses() {
    const focus = this._getActiveFocus();
    const allNodes = this.overlay.querySelectorAll('[data-node-kind]');
    for (const el of allNodes) {
      const kind = el.dataset.nodeKind;
      const id = el.dataset.nodeId;
      if (!focus) {
        el.classList.remove('is-dimmed', 'is-focused');
      } else {
        const connected = this._isConnectedToFocus(focus, kind, id);
        el.classList.toggle('is-dimmed', !connected);
        el.classList.toggle('is-focused', focus.kind === kind && focus.id === id);
      }
    }
  }

  _showTooltip(anchorEl, kind, id) {
    if (!this.evaluation) return;
    const isEn = this.lang === 'en';
    const dayTag = isEn ? '/d' : '/日';

    if (kind === 'item') {
      const item = this.evaluation.selectedItems.find((i) => i.id === id);
      if (!item) return;
      const ingLines = item.ingredients
        .map(
          (i) =>
            `<li><span>${escapeHtml(i.label)}</span><strong>×${item.dailyDoses}${dayTag}</strong></li>`
        )
        .join('');
      this.tooltip.innerHTML = `
        <div class="by-tt-head">
          <strong>${escapeHtml(item.name)}</strong>
          <span>${escapeHtml(item.otcBadge)}</span>
        </div>
        <div class="by-tt-sub">${escapeHtml(item.genericName)} · ${escapeHtml(item.doseSpec)}</div>
        ${
          item.hiddenWesternReveal
            ? `<div class="by-tt-xray">🔬 ${escapeHtml(item.hiddenWesternReveal)}</div>`
            : ''
        }
        <ul class="by-tt-list">${ingLines || `<li>${isEn ? 'Zero active conflict ingredients (Safe Baseline)' : '无化学活性冲突成分（安全对照）'}</li>`}</ul>
      `;
    } else {
      const mNode = this.evaluation.moleculeNodes.find((m) => m.moleculeId === id);
      if (!mNode) return;
      const srcLines = mNode.sourceItems
        .map(
          (s) =>
            `<li><span>${escapeHtml(s.itemName)} (${s.dailyDoses}x${dayTag})</span><strong>${s.dailyAmount}${escapeHtml(s.unit)}/d</strong></li>`
        )
        .join('');
      this.tooltip.innerHTML = `
        <div class="by-tt-head">
          <strong>${escapeHtml(mNode.molecule.name)}</strong>
          <span>${escapeHtml(mNode.molecule.organ)}</span>
        </div>
        <div class="by-tt-sub">${escapeHtml(mNode.molecule.enName)}</div>
        <p class="by-tt-desc">${escapeHtml(mNode.molecule.summary)}</p>
        <ul class="by-tt-list">${srcLines}</ul>
      `;
    }

    this.tooltip.hidden = false;
    const stageRect = this.container.getBoundingClientRect();
    const nodeRect = anchorEl.getBoundingClientRect();
    const ttWidth = 280;
    let left = nodeRect.left - stageRect.left + nodeRect.width / 2 - ttWidth / 2;
    left = Math.max(10, Math.min(stageRect.width - ttWidth - 10, left));
    let top = nodeRect.bottom - stageRect.top + 8;
    if (top + 150 > stageRect.height) {
      top = Math.max(10, nodeRect.top - stageRect.top - 148);
    }
    this.tooltip.style.left = `${left}px`;
    this.tooltip.style.top = `${top}px`;
  }

  _startLoop() {
    const render = (now) => {
      if (this.disposed) return;
      this._drawFrame(now);
      this.rafId = requestAnimationFrame(render);
    };
    this.rafId = requestAnimationFrame(render);
  }

  _drawFrame(now) {
    const ctx = this.ctx;
    if (!ctx) return;
    const { width, height, itemPositions, moleculePositions } = this.layout;
    const dpr = this.dpr || 1;
    const palette = SEVERITY_PALETTE[this.theme] || SEVERITY_PALETTE.light;
    const elapsed = (now - this.startTime) / 1000;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    // 1. Swiss Clinical Millimeter Grid & Calibration Rings
    this._drawSwissInstrumentBackdrop(ctx, width, height, palette, elapsed);

    if (!this.evaluation || this.evaluation.selectedItems.length === 0) {
      ctx.restore();
      return;
    }

    const focus = this._getActiveFocus();

    // 2. Draw Molecule-to-Molecule Contraindication Lightning/Energy Bridges
    for (const bridge of this.evaluation.contraindicatedBridges) {
      const pA = moleculePositions.get(bridge.fromMoleculeId);
      const pB = moleculePositions.get(bridge.toMoleculeId);
      if (!pA || !pB) continue;

      const isRelevant =
        !focus ||
        (focus.kind === 'molecule' &&
          (focus.id === bridge.fromMoleculeId || focus.id === bridge.toMoleculeId)) ||
        focus.kind === 'item';

      this._drawContraindicationBridge(ctx, pA, pB, bridge, palette, elapsed, isRelevant);
    }

    // 3. Draw Drug Box -> Molecule Core Bipartite Bezier Conduits & Animated Energy Pulses
    for (let i = 0; i < this.evaluation.bipartiteEdges.length; i++) {
      const edge = this.evaluation.bipartiteEdges[i];
      const pFrom = itemPositions.get(edge.fromItemId);
      const pTo = moleculePositions.get(edge.toMoleculeId);
      if (!pFrom || !pTo) continue;

      const isRelevant =
        !focus ||
        (focus.kind === 'item' && focus.id === edge.fromItemId) ||
        (focus.kind === 'molecule' && focus.id === edge.toMoleculeId);

      this._drawBipartiteEdge(ctx, pFrom, pTo, edge, palette, elapsed, i, isRelevant, Boolean(focus));
    }

    // 4. Draw Pulsing Radar Shockwaves behind High/Critical Duplicate or Redline Molecule Cores
    for (const mNode of this.evaluation.moleculeNodes) {
      if (mNode.severity === 'critical' || mNode.severity === 'high') {
        const pos = moleculePositions.get(mNode.moleculeId);
        if (!pos) continue;
        const color = mNode.severity === 'critical' ? palette.critical : palette.moderate;
        const pulsePhase = (elapsed * (mNode.severity === 'critical' ? 1.35 : 0.9)) % 1;
        const radius = 22 + pulsePhase * 38;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.globalAlpha = (1 - pulsePhase) * 0.45;
        ctx.lineWidth = mNode.severity === 'critical' ? 2.2 : 1.6;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
    }

    ctx.restore();
  }

  _drawSwissInstrumentBackdrop(ctx, width, height, palette, elapsed) {
    const cx = width * 0.47;
    const cy = height * 0.5;

    // Fine 24px coordinate grid
    ctx.strokeStyle = palette.bgGrid;
    ctx.lineWidth = 1;
    const step = 24;
    ctx.beginPath();
    for (let x = step; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();

    // Concentric toxicology calibration rings
    const maxR = Math.min(width, height) * 0.44;
    [0.36, 0.68, 1.0].forEach((ratio, idx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, maxR * ratio, 0, Math.PI * 2);
      ctx.strokeStyle = palette.radarRing;
      ctx.lineWidth = idx === 2 ? 1.2 : 1;
      if (idx === 1) ctx.setLineDash([4, 6]);
      else ctx.setLineDash([]);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Subtle precision crosshair ticks at center
    ctx.strokeStyle = palette.radarRing;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy);
    ctx.lineTo(cx + 12, cy);
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx, cy + 12);
    ctx.stroke();

    // Gentle clinical sweep indicator on outer ring
    const sweepAngle = elapsed * 0.45;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR, sweepAngle, sweepAngle + 0.55);
    ctx.strokeStyle =
      this.evaluation?.overallRisk?.level === 'critical'
        ? palette.critical
        : this.evaluation?.overallRisk?.level === 'high'
          ? palette.moderate
          : palette.safe;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  _drawBipartiteEdge(ctx, pFrom, pTo, edge, palette, elapsed, idx, isRelevant, hasActiveFocus) {
    const x1 = pFrom.anchorRightX;
    const y1 = pFrom.anchorY;
    const x2 = pTo.anchorLeftX;
    const y2 = pTo.anchorY;
    const dx = Math.max(60, (x2 - x1) * 0.52);
    const cp1x = x1 + dx;
    const cp1y = y1;
    const cp2x = x2 - dx;
    const cp2y = y2;

    let stroke = palette.safeEdge;
    let width = 1.5;
    if (edge.severity === 'critical') {
      stroke = palette.critical;
      width = 2.8;
    } else if (edge.severity === 'high') {
      stroke = edge.isHiddenWesternEdge ? palette.hiddenEdge : palette.moderate;
      width = 2.3;
    } else if (edge.severity === 'moderate') {
      stroke = palette.moderate;
      width = 1.9;
    } else if (edge.isHiddenWesternEdge) {
      stroke = palette.hiddenEdge;
      width = 1.9;
    }

    const baseAlpha = isRelevant ? (hasActiveFocus ? 0.95 : 0.78) : 0.12;

    ctx.save();
    ctx.globalAlpha = baseAlpha;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x2, y2);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    if (edge.isHiddenWesternEdge && edge.severity === 'safe') {
      ctx.setLineDash([5, 4]);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // Terminal anchor dots
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(x1, y1, 3, 0, Math.PI * 2);
    ctx.arc(x2, y2, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Animated energy pulse beads along conflict or hidden-western edges
    if (isRelevant && (edge.severity !== 'safe' || edge.isHiddenWesternEdge || hasActiveFocus)) {
      const speed = edge.severity === 'critical' ? 0.68 : 0.42;
      const pulseCount = edge.severity === 'critical' ? 2 : 1;
      for (let p = 0; p < pulseCount; p++) {
        const t = (elapsed * speed + idx * 0.17 + p * 0.5) % 1;
        const pt = cubicBezierPoint(t, x1, y1, cp1x, cp1y, cp2x, cp2y, x2, y2);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, edge.severity === 'critical' ? 4.3 : 3.3, 0, Math.PI * 2);
        ctx.fillStyle = stroke;
        ctx.globalAlpha = 0.95;
        ctx.fill();

        // Outer halo
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, edge.severity === 'critical' ? 8.5 : 6.5, 0, Math.PI * 2);
        ctx.fillStyle = stroke;
        ctx.globalAlpha = 0.22;
        ctx.fill();
      }
    }

    // Show inline mg dose tag when hovered/focused
    if (hasActiveFocus && isRelevant && (edge.unit === 'mg' || edge.unit === 'g')) {
      const mid = cubicBezierPoint(0.48, x1, y1, cp1x, cp1y, cp2x, cp2y, x2, y2);
      const label = `${edge.singleAmount}${edge.unit}×${edge.dailyDoses}`;
      ctx.globalAlpha = 0.96;
      ctx.font = '600 10.5px "SF Mono", "JetBrains Mono", Menlo, monospace';
      const tw = ctx.measureText(label).width + 10;
      ctx.fillStyle = palette.bridgePillBg;
      roundRect(ctx, mid.x - tw / 2, mid.y - 9, tw, 18, 9);
      ctx.fill();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = stroke === palette.safeEdge ? '#334155' : stroke;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, mid.x, mid.y);
    }

    ctx.restore();
  }

  _drawContraindicationBridge(ctx, pA, pB, bridge, palette, elapsed, isRelevant) {
    const x1 = pA.x;
    const y1 = pA.y;
    const x2 = pB.x;
    const y2 = pB.y;
    const midX = (x1 + x2) / 2 - 44;
    const midY = (y1 + y2) / 2;

    const color = bridge.severity === 'critical' ? palette.critical : palette.moderate;
    const pulse = 0.55 + 0.45 * Math.sin(elapsed * 5.2);

    ctx.save();
    ctx.globalAlpha = isRelevant ? 0.92 : 0.2;

    // Outer glow arc
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 5.5;
    ctx.globalAlpha = (isRelevant ? 0.22 : 0.05) * pulse;
    ctx.stroke();

    // Crisp dashed core arc
    ctx.globalAlpha = isRelevant ? 0.95 : 0.22;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([6, 4]);
    ctx.lineDashOffset = -elapsed * 28;
    ctx.stroke();
    ctx.setLineDash([]);

    // Callout conflict pill at curve apex
    if (isRelevant && bridge.label) {
      const apexX = 0.25 * x1 + 0.5 * midX + 0.25 * x2;
      const apexY = 0.25 * y1 + 0.5 * midY + 0.25 * y2;
      ctx.font = '700 11px "PingFang SC", "Hiragino Sans GB", sans-serif';
      const tw = ctx.measureText(bridge.label).width + 14;
      ctx.fillStyle = palette.bridgePillBg;
      roundRect(ctx, apexX - tw / 2, apexY - 11, tw, 22, 11);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(bridge.label, apexX, apexY + 0.5);
    }

    ctx.restore();
  }

  destroy() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
  }
}

function cubicBezierPoint(t, x0, y0, x1, y1, x2, y2, x3, y3) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  const a = mt2 * mt;
  const b = 3 * mt2 * t;
  const c = 3 * mt * t2;
  const d = t2 * t;
  return {
    x: a * x0 + b * x1 + c * x2 + d * x3,
    y: a * y0 + b * y1 + c * y2 + d * y3
  };
}

function roundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}
