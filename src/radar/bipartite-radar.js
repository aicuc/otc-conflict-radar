/**
 * BianYao (辨药) — Interactive High-DPI HTML5 Canvas + Tactile Node Overlay
 * Drug <-> Active Molecule Bipartite Toxicology Radar (v1.2.0)
 *
 * Tactile Features:
 * - Drag & drop medicine tiles straight from Cabinet onto Radar Canvas
 * - Free pointer dragging of any medicine or molecule node with elastic 60fps Bezier arcs
 * - Direct inline − / + dose steppers (1x..4x) & ✕ remove buttons on radar nodes
 * - Click molecule core to lock spotlight focus + 1-click [⚡ Prune Extra Sources]
 * - Emerald resolved spacing bridges when spacingHours >= 2.0h
 */

import { CATEGORIES, UI_TEXT } from '../data/index.js';

const CATEGORY_COLOR_MAP = new Map(CATEGORIES.map((c) => [c.id, c.color]));

const SEVERITY_PALETTE = {
  light: {
    bgGrid: 'rgba(15, 23, 42, 0.042)',
    radarRing: 'rgba(15, 23, 42, 0.068)',
    safe: '#059669',
    safeEdge: 'rgba(15, 23, 42, 0.2)',
    hiddenEdge: '#7c3aed',
    moderate: '#d97706',
    high: '#ea580c',
    critical: '#dc2626',
    resolved: '#059669',
    bridgePillBg: 'rgba(255, 255, 255, 0.95)',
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
    resolved: '#34d399',
    bridgePillBg: 'rgba(15, 23, 42, 0.93)',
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

// Subtle zero-dependency Web Audio tactile click/pop synthesizer
let sharedAudioCtx = null;
export function playTactilePop(freq = 520, durationSec = 0.045) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, sharedAudioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.35, sharedAudioCtx.currentTime + durationSec);
    gain.gain.setValueAtTime(0.045, sharedAudioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, sharedAudioCtx.currentTime + durationSec);
    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start();
    osc.stop(sharedAudioCtx.currentTime + durationSec);
  } catch {
    // Ignore autoplay restrictions
  }
}

export class BipartiteRadar {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.theme = options.theme || 'light';
    this.lang = options.lang === 'en' ? 'en' : 'zh';
    this.xrayMode = options.xrayMode !== undefined ? Boolean(options.xrayMode) : true;
    this.evaluation = null;
    this.hoveredNode = null;
    this.pinnedNode = null; // { kind: 'item' | 'molecule', id: string }

    // Custom user-dragged node positions: key `${kind}:${id}` -> { rx: ratioX, ry: ratioY }
    this.customPositions = new Map();
    this.dragState = null;

    this.layout = {
      width: 800,
      height: 460,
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

    this.dropBanner = document.createElement('div');
    this.dropBanner.className = 'by-radar-drop-banner';
    this.dropBanner.hidden = true;

    this.tooltip = document.createElement('div');
    this.tooltip.className = 'by-radar-tooltip';
    this.tooltip.hidden = true;

    this.container.append(this.canvas, this.overlay, this.dropBanner, this.tooltip);
    this.ctx = this.canvas.getContext('2d');
  }

  _bindEvents() {
    this.resizeObserver = new ResizeObserver(() => {
      this._resizeCanvas();
      this._computePositions();
      this._syncOverlayPositions();
    });
    this.resizeObserver.observe(this.container);

    // 1. Magnetic Drag & Drop from Left Cabinet onto Radar Stage
    this.container.addEventListener('dragover', (e) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
      if (!this.container.classList.contains('is-drop-active')) {
        this.container.classList.add('is-drop-active');
        const t = UI_TEXT[this.lang] || UI_TEXT.zh;
        this.dropBanner.textContent = t.dropZonePrompt;
        this.dropBanner.hidden = false;
      }
    });

    this.container.addEventListener('dragleave', (e) => {
      if (!this.container.contains(e.relatedTarget)) {
        this.container.classList.remove('is-drop-active');
        this.dropBanner.hidden = true;
      }
    });

    this.container.addEventListener('drop', (e) => {
      e.preventDefault();
      this.container.classList.remove('is-drop-active');
      this.dropBanner.hidden = true;
      const itemId = e.dataTransfer?.getData('text/plain')?.trim();
      if (!itemId) return;

      const rect = this.container.getBoundingClientRect();
      const dropX = Math.max(85, Math.min(rect.width * 0.44, e.clientX - rect.left));
      const dropY = Math.max(58, Math.min(rect.height - 42, e.clientY - rect.top));
      this.customPositions.set(`item:${itemId}`, {
        rx: dropX / Math.max(1, rect.width),
        ry: dropY / Math.max(1, rect.height)
      });

      playTactilePop(640, 0.055);
      if (this.options.onDropItem) {
        this.options.onDropItem(itemId);
      }
    });

    // 2. Pointer Dragging of Nodes on Canvas + Click Spotlight Lock
    this.overlay.addEventListener('pointerdown', (e) => {
      // Let inline buttons handle clicks normally
      if (e.target.closest('button')) return;
      const nodeEl = e.target.closest('[data-node-kind]');
      if (!nodeEl) return;

      const kind = nodeEl.dataset.nodeKind;
      const id = nodeEl.dataset.nodeId;
      const posMap = kind === 'item' ? this.layout.itemPositions : this.layout.moleculePositions;
      const curPos = posMap.get(id);
      if (!curPos) return;

      nodeEl.setPointerCapture?.(e.pointerId);
      this.dragState = {
        pointerId: e.pointerId,
        nodeEl,
        kind,
        id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: curPos.x,
        origY: curPos.y,
        moved: false
      };
    });

    this.overlay.addEventListener('pointermove', (e) => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const dx = e.clientX - this.dragState.startClientX;
      const dy = e.clientY - this.dragState.startClientY;
      if (!this.dragState.moved && Math.hypot(dx, dy) < 5) return;

      this.dragState.moved = true;
      this.tooltip.hidden = true;

      const { width, height } = this.layout;
      const padX = this.dragState.kind === 'item' ? 92 : 80;
      const nextX = Math.max(padX, Math.min(width - padX, this.dragState.origX + dx));
      const nextY = Math.max(48, Math.min(height - 36, this.dragState.origY + dy));

      this.customPositions.set(`${this.dragState.kind}:${this.dragState.id}`, {
        rx: nextX / Math.max(1, width),
        ry: nextY / Math.max(1, height)
      });

      this._computePositions();
      this._syncOverlayPositions();
      this._ensureResetButton();
    });

    const finishPointer = (e) => {
      if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
      const st = this.dragState;
      this.dragState = null;

      if (!st.moved) {
        // Treated as intentional node click -> toggle spotlight lock!
        playTactilePop(480, 0.035);
        if (this.pinnedNode && this.pinnedNode.kind === st.kind && this.pinnedNode.id === st.id) {
          this.pinnedNode = null;
          this.tooltip.hidden = true;
        } else {
          this.pinnedNode = { kind: st.kind, id: st.id };
        }
        this._renderOverlayNodes();
        if (this.options.onNodeSelect) {
          this.options.onNodeSelect(this.pinnedNode);
        }
      }
    };

    this.overlay.addEventListener('pointerup', finishPointer);
    this.overlay.addEventListener('pointercancel', finishPointer);

    // 3. Hover Highlight & Compact HUD Tooltip
    this.overlay.addEventListener('pointerover', (e) => {
      if (this.dragState?.moved) return;
      const nodeEl = e.target.closest('[data-node-kind]');
      if (!nodeEl) return;
      this.hoveredNode = { kind: nodeEl.dataset.nodeKind, id: nodeEl.dataset.nodeId };
      this._updateHighlightClasses();
      this._showTooltip(nodeEl, this.hoveredNode.kind, this.hoveredNode.id);
    });

    this.overlay.addEventListener('pointerout', (e) => {
      const nodeEl = e.target.closest('[data-node-kind]');
      if (!nodeEl) return;
      const related = e.relatedTarget?.closest?.('[data-node-kind]');
      if (related === nodeEl) return;
      this.hoveredNode = null;
      this._updateHighlightClasses();
      this.tooltip.hidden = true;
    });

    // 4. Direct On-Node Buttons (−/+ Dose Steppers, ✕ Remove, ⚡ Prune Molecule, ↺ Reset Layout)
    this.overlay.addEventListener('click', (e) => {
      const stepBtn = e.target.closest('[data-node-dose-delta]');
      if (stepBtn) {
        e.stopPropagation();
        const itemId = stepBtn.dataset.itemId;
        const delta = Number(stepBtn.dataset.nodeDoseDelta);
        const curItem = this.evaluation?.selectedItems.find((i) => i.id === itemId);
        if (curItem && this.options.onDoseChange) {
          const nextDoses = Math.max(1, Math.min(4, curItem.dailyDoses + delta));
          playTactilePop(delta > 0 ? 580 : 420, 0.035);
          this.options.onDoseChange(itemId, nextDoses);
        }
        return;
      }

      const rmBtn = e.target.closest('[data-node-remove]');
      if (rmBtn) {
        e.stopPropagation();
        const itemId = rmBtn.dataset.nodeRemove;
        this.customPositions.delete(`item:${itemId}`);
        playTactilePop(340, 0.045);
        if (this.options.onRemoveItem) {
          this.options.onRemoveItem(itemId);
        }
        return;
      }

      const pruneBtn = e.target.closest('[data-prune-mol]');
      if (pruneBtn) {
        e.stopPropagation();
        playTactilePop(700, 0.06);
        if (this.options.onPruneMolecule) {
          this.options.onPruneMolecule(pruneBtn.dataset.pruneMol);
        }
        return;
      }

      if (e.target.closest('[data-reset-nodes]')) {
        e.stopPropagation();
        this.customPositions.clear();
        playTactilePop(500, 0.04);
        this._computePositions();
        this._renderOverlayNodes();
        return;
      }

      const presetBtn = e.target.closest('[data-empty-preset]');
      if (presetBtn && this.options.onPickPreset) {
        this.options.onPickPreset(presetBtn.dataset.emptyPreset);
      }
    });

    this.container.addEventListener('click', (e) => {
      if (!e.target.closest('[data-node-kind]') && !e.target.closest('button')) {
        if (this.pinnedNode) {
          this.pinnedNode = null;
          this.tooltip.hidden = true;
          this._renderOverlayNodes();
          if (this.options.onNodeSelect) this.options.onNodeSelect(null);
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

  clearSpotlight() {
    this.pinnedNode = null;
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
    const height = Math.max(250, Math.floor(rect.height || 390));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    if (
      this.canvas.width !== Math.floor(width * dpr) ||
      this.canvas.height !== Math.floor(height * dpr)
    ) {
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
    const itemHalfW = isNarrow ? 70 : 90;
    const molHalfW = isNarrow ? 62 : 76;

    const nItems = items.length;
    const topPad = isNarrow ? 50 : 60;
    const bottomPad = isNarrow ? 38 : 42;
    const usableH = Math.max(130, height - topPad - bottomPad);

    items.forEach((item, idx) => {
      const custom = this.customPositions.get(`item:${item.id}`);
      let x;
      let y;
      if (custom) {
        x = Math.max(itemHalfW + 8, Math.min(width - itemHalfW - 8, custom.rx * width));
        y = Math.max(46, Math.min(height - 34, custom.ry * height));
      } else {
        const t = nItems === 1 ? 0.5 : idx / (nItems - 1);
        y = topPad + t * usableH;
        const curveOffset = Math.sin(t * Math.PI) * (isNarrow ? 10 : 20);
        x = (isNarrow ? width * 0.23 : Math.min(186, width * 0.21)) + curveOffset;
      }
      itemPositions.set(item.id, {
        x,
        y,
        anchorRightX: x + itemHalfW,
        anchorY: y
      });
    });

    const nMols = molecules.length;
    if (nMols <= 6 || isNarrow) {
      const molTop = isNarrow ? 48 : 58;
      const molBottom = isNarrow ? 38 : 40;
      const molUsable = Math.max(130, height - molTop - molBottom);
      molecules.forEach((molNode, idx) => {
        const custom = this.customPositions.get(`molecule:${molNode.moleculeId}`);
        let x;
        let y;
        if (custom) {
          x = Math.max(molHalfW + 8, Math.min(width - molHalfW - 8, custom.rx * width));
          y = Math.max(46, Math.min(height - 34, custom.ry * height));
        } else {
          const t = nMols === 1 ? 0.5 : idx / (nMols - 1);
          y = molTop + t * molUsable;
          const arcShift = Math.sin(t * Math.PI) * (isNarrow ? -10 : -26);
          x = (isNarrow ? width * 0.77 : width * 0.74) + arcShift;
        }
        moleculePositions.set(molNode.moleculeId, {
          x,
          y,
          anchorLeftX: x - molHalfW,
          anchorY: y
        });
      });
    } else {
      const colA = [];
      const colB = [];
      molecules.forEach((m, i) => {
        if (i % 2 === 0) colA.push(m);
        else colB.push(m);
      });

      const placeColumn = (list, baseXRatio, curveAmp) => {
        const len = list.length;
        const padTop = 60;
        const padBot = 40;
        const span = Math.max(125, height - padTop - padBot);
        list.forEach((molNode, idx) => {
          const custom = this.customPositions.get(`molecule:${molNode.moleculeId}`);
          let x;
          let y;
          if (custom) {
            x = Math.max(molHalfW + 8, Math.min(width - molHalfW - 8, custom.rx * width));
            y = Math.max(46, Math.min(height - 34, custom.ry * height));
          } else {
            const t = len === 1 ? 0.5 : idx / (len - 1);
            y = padTop + t * span;
            x = width * baseXRatio + Math.sin(t * Math.PI) * curveAmp;
          }
          moleculePositions.set(molNode.moleculeId, {
            x,
            y,
            anchorLeftX: x - 72,
            anchorY: y
          });
        });
      };

      placeColumn(colA, 0.59, -15);
      placeColumn(colB, 0.83, -11);
    }

    this.layout.itemPositions = itemPositions;
    this.layout.moleculePositions = moleculePositions;
  }

  _ensureResetButton() {
    if (this.customPositions.size > 0 && !this.overlay.querySelector('[data-reset-nodes]')) {
      const t = UI_TEXT[this.lang] || UI_TEXT.zh;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'by-radar-reset-btn';
      btn.dataset.resetNodes = 'true';
      btn.textContent = t.resetNodesBtn;
      this.overlay.appendChild(btn);
    }
  }

  _renderOverlayNodes() {
    const t = UI_TEXT[this.lang] || UI_TEXT.zh;
    const isEn = this.lang === 'en';

    if (!this.evaluation || this.evaluation.selectedItems.length === 0) {
      this.overlay.innerHTML = `
        <div class="by-radar-empty">
          <div class="by-radar-empty-seal">🧲 ${escapeHtml(t.emptyTrayHint)}</div>
          <div class="by-radar-empty-actions">
            <button type="button" class="by-chip-btn by-chip-critical" data-empty-preset="apap-liver-crisis">${isEn ? '#FluComboLiverFailure' : '#感冒药混吃肝衰竭#'}</button>
            <button type="button" class="by-chip-btn by-chip-critical" data-empty-preset="disulfiram-huoxiang">${isEn ? '#CephalosporinShock' : '#头孢+藿香正气水#'}</button>
            <button type="button" class="by-chip-btn by-chip-violet" data-empty-preset="diarrhea-adsorption-fail">${isEn ? '#ClayChelation2hGap' : '#蒙脱石散+沙星错峰#'}</button>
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
              <span class="by-node-item-title" title="${escapeHtml(item.name)}">${escapeHtml(item.name)}</span>
              <div class="by-node-controls">
                <button type="button" class="by-node-step-btn" data-node-dose-delta="-1" data-item-id="${escapeHtml(item.id)}" title="-1/d">−</button>
                <span class="by-node-dose-val">${item.dailyDoses}x</span>
                <button type="button" class="by-node-step-btn" data-node-dose-delta="1" data-item-id="${escapeHtml(item.id)}" title="+1/d">+</button>
                <button type="button" class="by-node-rm-btn" data-node-remove="${escapeHtml(item.id)}" title="Remove">✕</button>
              </div>
            </div>
            ${
              item.isTcmWithWestern
                ? `<div class="by-node-hidden-pill">${escapeHtml(t.hiddenPillPrefix)}${escapeHtml(westernMini)}</div>`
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
        const isLocked =
          this.pinnedNode?.kind === 'molecule' && this.pinnedNode?.id === mNode.moleculeId;

        const doseText =
          mNode.unit === 'mg' || mNode.unit === 'g'
            ? `${mNode.dailyDoseTotal} ${mNode.unit}${t.perDayUnitSuffix}`
            : `${mNode.sourceItems.length} ${t.sourcesDetectedSuffix}`;

        const dupTag =
          mNode.sourceItems.length >= 2
            ? `<span class="by-mol-dup-count">${mNode.sourceItems.length}${t.boxesStackedSuffix}</span>`
            : `<span class="by-mol-organ">${escapeHtml(mol.organ)}</span>`;

        const showInlinePrune =
          isLocked && mNode.sourceItems.length >= 2 && Boolean(this.options.onPruneMolecule);

        return `
          <div class="by-node-mol sev-${mNode.severity} ${mNode.isDuplicate ? 'is-duplicate' : ''} ${isLocked ? 'is-locked' : ''}"
               data-node-kind="molecule"
               data-node-id="${escapeHtml(mNode.moleculeId)}"
               style="left:${pos.x}px; top:${pos.y}px;">
            <div class="by-node-mol-top">
              <span class="by-mol-dot"></span>
              <span class="by-mol-name">${isLocked ? '🎯 ' : ''}${escapeHtml(mol.shortName)}</span>
            </div>
            <div class="by-node-mol-meta">
              <span class="by-mol-dose">${escapeHtml(doseText)}</span>
              ${dupTag}
            </div>
            ${
              showInlinePrune
                ? `<button type="button" class="by-mol-prune-btn" data-prune-mol="${escapeHtml(mNode.moleculeId)}">${escapeHtml(t.pruneDuplicateBtn)}</button>`
                : ''
            }
          </div>
        `;
      })
      .join('');

    const resetBtnHtml =
      this.customPositions.size > 0
        ? `<button type="button" class="by-radar-reset-btn" data-reset-nodes="true">${escapeHtml(t.resetNodesBtn)}</button>`
        : '';

    this.overlay.innerHTML = `
      <div class="by-radar-col-header by-col-left-label">${escapeHtml(t.radarLeftCol)} (${this.evaluation.selectedItems.length}/6)</div>
      ${resetBtnHtml}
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
    // Locked spotlight takes priority unless actively hovering another node
    return this.pinnedNode || this.hoveredNode || null;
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
          <span>${escapeHtml(item.doseSpec)}</span>
        </div>
        <ul class="by-tt-list">${ingLines || `<li>${isEn ? 'Safe Baseline' : '安全送服基准'}</li>`}</ul>
      `;
    } else {
      const mNode = this.evaluation.moleculeNodes.find((m) => m.moleculeId === id);
      if (!mNode) return;
      const srcLines = mNode.sourceItems
        .map(
          (s) =>
            `<li><span>${escapeHtml(s.itemName)} (${s.dailyDoses}x)</span><strong>${s.dailyAmount}${escapeHtml(s.unit)}${dayTag}</strong></li>`
        )
        .join('');
      this.tooltip.innerHTML = `
        <div class="by-tt-head">
          <strong>${escapeHtml(mNode.molecule.shortName)}</strong>
          <span>${escapeHtml(mNode.molecule.organ)}</span>
        </div>
        <ul class="by-tt-list">${srcLines}</ul>
      `;
    }

    this.tooltip.hidden = false;
    const stageRect = this.container.getBoundingClientRect();
    const nodeRect = anchorEl.getBoundingClientRect();
    const ttWidth = 248;
    let left = nodeRect.left - stageRect.left + nodeRect.width / 2 - ttWidth / 2;
    left = Math.max(8, Math.min(stageRect.width - ttWidth - 8, left));
    let top = nodeRect.bottom - stageRect.top + 6;
    if (top + 115 > stageRect.height) {
      top = Math.max(8, nodeRect.top - stageRect.top - 110);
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

    this._drawSwissInstrumentBackdrop(ctx, width, height, palette, elapsed);

    if (!this.evaluation || this.evaluation.selectedItems.length === 0) {
      ctx.restore();
      return;
    }

    const focus = this._getActiveFocus();

    // Contraindication / Resolved Spacing Bridges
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

    // Bipartite Bezier Conduits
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

    // Radar Shockwaves behind Overloaded Cores
    for (const mNode of this.evaluation.moleculeNodes) {
      if (mNode.severity === 'critical' || mNode.severity === 'high') {
        const pos = moleculePositions.get(mNode.moleculeId);
        if (!pos) continue;
        const color = mNode.severity === 'critical' ? palette.critical : palette.moderate;
        const pulsePhase = (elapsed * (mNode.severity === 'critical' ? 1.35 : 0.9)) % 1;
        const radius = 22 + pulsePhase * 36;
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

    ctx.strokeStyle = palette.radarRing;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy);
    ctx.lineTo(cx + 12, cy);
    ctx.moveTo(cx, cy - 12);
    ctx.lineTo(cx, cy + 12);
    ctx.stroke();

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
    const dx = Math.max(50, Math.abs(x2 - x1) * 0.5);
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

    const baseAlpha = isRelevant ? (hasActiveFocus ? 0.96 : 0.78) : 0.1;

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

    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.arc(x1, y1, 3, 0, Math.PI * 2);
    ctx.arc(x2, y2, 3.2, 0, Math.PI * 2);
    ctx.fill();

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

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, edge.severity === 'critical' ? 8.5 : 6.5, 0, Math.PI * 2);
        ctx.fillStyle = stroke;
        ctx.globalAlpha = 0.22;
        ctx.fill();
      }
    }

    if (hasActiveFocus && isRelevant && (edge.unit === 'mg' || edge.unit === 'g')) {
      const mid = cubicBezierPoint(0.48, x1, y1, cp1x, cp1y, cp2x, cp2y, x2, y2);
      const label = `${edge.singleAmount}${edge.unit}×${edge.dailyDoses}`;
      ctx.globalAlpha = 0.96;
      ctx.font = '700 10.5px "SF Mono", "JetBrains Mono", Menlo, monospace';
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

    const isResolved = bridge.severity === 'resolved';
    const color = isResolved
      ? palette.resolved
      : bridge.severity === 'critical'
        ? palette.critical
        : palette.moderate;
    const pulse = 0.55 + 0.45 * Math.sin(elapsed * (isResolved ? 2.4 : 5.2));

    ctx.save();
    ctx.globalAlpha = isRelevant ? 0.92 : 0.18;

    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = isResolved ? 4 : 5.5;
    ctx.globalAlpha = (isRelevant ? 0.2 : 0.05) * pulse;
    ctx.stroke();

    ctx.globalAlpha = isRelevant ? 0.95 : 0.2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(midX, midY, x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
    if (!isResolved) {
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -elapsed * 28;
    }
    ctx.stroke();
    ctx.setLineDash([]);

    if (isRelevant && bridge.label) {
      const apexX = 0.25 * x1 + 0.5 * midX + 0.25 * x2;
      const apexY = 0.25 * y1 + 0.5 * midY + 0.25 * y2;
      ctx.font = '700 10.8px "PingFang SC", "Hiragino Sans GB", sans-serif';
      const tw = ctx.measureText(bridge.label).width + 14;
      ctx.fillStyle = palette.bridgePillBg;
      roundRect(ctx, apexX - tw / 2, apexY - 10.5, tw, 21, 10.5);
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
