/**
 * BianYao (辨药) — High-DPI 24h Plasma / Hepatic Concentration Curve Canvas
 * Visualizes real-time pharmacokinetic peak superposition, 2h GI adsorption/chelation recovery,
 * and 72h/7d irreversible enzyme locks as the user drags the 0h <-> 12h spacing slider.
 */

export class MetabolismTimeline {
  constructor(canvasEl, options = {}) {
    this.canvas = canvasEl;
    this.ctx = this.canvas.getContext('2d');
    this.theme = options.theme || 'light';
    this.lang = options.lang || 'zh';
    this.sim = null;
    this.hoverHour = null;
    this.width = 600;
    this.height = 70;
    this.dpr = 1;

    this._bindEvents();
  }

  _bindEvents() {
    this.resizeObserver = new ResizeObserver(() => {
      this._resize();
      this.draw();
    });
    if (this.canvas.parentElement) {
      this.resizeObserver.observe(this.canvas.parentElement);
    }

    this.canvas.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const padL = 44;
      const padR = 14;
      const plotW = Math.max(1, rect.width - padL - padR);
      const relX = e.clientX - rect.left - padL;
      if (relX < 0 || relX > plotW) {
        this.hoverHour = null;
      } else {
        this.hoverHour = Math.max(0, Math.min(24, (relX / plotW) * 24));
      }
      this.draw();
    });

    this.canvas.addEventListener('pointerleave', () => {
      this.hoverHour = null;
      this.draw();
    });

    this._resize();
  }

  setTheme(theme) {
    this.theme = theme === 'night' ? 'night' : 'light';
    this.draw();
  }

  setLang(lang) {
    this.lang = lang === 'en' ? 'en' : 'zh';
    this.draw();
  }

  update(spacingSimulation) {
    this.sim = spacingSimulation;
    this._resize();
    this.draw();
  }

  _resize() {
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : this.canvas.getBoundingClientRect();
    const width = Math.max(240, Math.floor(rect.width || 600));
    const height = Math.max(54, Math.floor(rect.height || 66));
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
    this.width = width;
    this.height = height;
    this.dpr = dpr;
  }

  draw() {
    const ctx = this.ctx;
    if (!ctx) return;
    const { width, height, dpr } = this;
    const isNight = this.theme === 'night';

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const padL = 44;
    const padR = 12;
    const padT = 8;
    const padB = 15;
    const plotW = Math.max(40, width - padL - padR);
    const plotH = Math.max(24, height - padT - padB);

    const gridColor = isNight ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.07)';
    const labelColor = isNight ? '#94a3b8' : '#64748b';

    // Draw hour grid ticks (0h, 4h, 8h, 12h, 16h, 20h, 24h)
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.font = '600 9.5px "SF Mono", "JetBrains Mono", Menlo, monospace';
    ctx.fillStyle = labelColor;
    ctx.textAlign = 'center';

    for (let h = 0; h <= 24; h += 4) {
      const x = padL + (h / 24) * plotW;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();
      ctx.fillText(`${h}h`, x, height - 3);
    }

    // Baseline
    ctx.beginPath();
    ctx.moveTo(padL, padT + plotH);
    ctx.lineTo(padL + plotW, padT + plotH);
    ctx.strokeStyle = isNight ? 'rgba(148, 163, 184, 0.25)' : 'rgba(15, 23, 42, 0.15)';
    ctx.stroke();

    if (!this.sim || !this.sim.curve24h || this.sim.curve24h.points.length === 0) {
      ctx.restore();
      return;
    }

    const { points, peakValue, ceilingValue, ceilingLabel, unit, doseMarkers } = this.sim.curve24h;
    const maxY = Math.max(ceilingValue * 1.32, peakValue * 1.12, 100);

    const toX = (t) => padL + (t / 24) * plotW;
    const toY = (v) => padT + plotH - Math.min(1, Math.max(0, v / maxY)) * plotH;

    // Color theme by verdictStatus
    let lineColor = '#059669';
    let fillTop = 'rgba(5, 150, 105, 0.26)';
    if (this.sim.verdictStatus === 'locked' || (this.sim.mode !== 'absorption' && peakValue > ceilingValue)) {
      lineColor = isNight ? '#f87171' : '#dc2626';
      fillTop = isNight ? 'rgba(248, 113, 113, 0.3)' : 'rgba(220, 38, 38, 0.24)';
    } else if (this.sim.verdictStatus === 'caution') {
      lineColor = isNight ? '#fbbf24' : '#d97706';
      fillTop = isNight ? 'rgba(251, 191, 36, 0.26)' : 'rgba(217, 119, 6, 0.22)';
    }

    // Threshold / Ceiling Dashed Line
    const yCeil = toY(ceilingValue);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle =
      this.sim.mode === 'absorption'
        ? 'rgba(5, 150, 105, 0.65)'
        : isNight
          ? 'rgba(248, 113, 113, 0.7)'
          : 'rgba(220, 38, 38, 0.62)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, yCeil);
    ctx.lineTo(padL + plotW, yCeil);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = '700 9.5px "PingFang SC", "Helvetica Neue", sans-serif';
    ctx.fillStyle =
      this.sim.mode === 'absorption'
        ? isNight
          ? '#34d399'
          : '#047857'
        : isNight
          ? '#fca5a5'
          : '#b91c1c';
    ctx.textAlign = 'right';
    ctx.fillText(ceilingLabel, padL + plotW - 3, Math.max(15, yCeil - 3));
    ctx.restore();

    // Y-axis top value label
    ctx.font = '600 9px "SF Mono", Menlo, monospace';
    ctx.fillStyle = labelColor;
    ctx.textAlign = 'right';
    ctx.fillText(`${Math.round(ceilingValue)}${unit}`, padL - 4, yCeil + 3);

    // Area fill under PK curve
    const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
    grad.addColorStop(0, fillTop);
    grad.addColorStop(1, 'rgba(5, 150, 105, 0.01)');

    ctx.beginPath();
    ctx.moveTo(toX(points[0].t), padT + plotH);
    for (const pt of points) {
      ctx.lineTo(toX(pt.t), toY(pt.v));
    }
    ctx.lineTo(toX(points[points.length - 1].t), padT + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Crisp PK Curve Stroke
    ctx.beginPath();
    points.forEach((pt, i) => {
      const px = toX(pt.t);
      const py = toY(pt.v);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Dose intake ticks along baseline
    for (const dm of (doseMarkers || []).slice(0, 14)) {
      const dx = toX(dm.hour);
      ctx.fillStyle = lineColor;
      ctx.beginPath();
      ctx.arc(dx, padT + plotH, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Interactive Hover Scrub Crosshair
    if (this.hoverHour !== null) {
      const idx = Math.min(points.length - 1, Math.max(0, Math.round(this.hoverHour * 4)));
      const pt = points[idx];
      const hx = toX(pt.t);
      const hy = toY(pt.v);

      ctx.strokeStyle = isNight ? '#e2e8f0' : '#0f172a';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(hx, padT);
      ctx.lineTo(hx, padT + plotH);
      ctx.stroke();

      ctx.fillStyle = lineColor;
      ctx.beginPath();
      ctx.arc(hx, hy, 3.8, 0, Math.PI * 2);
      ctx.fill();

      const tag = `${pt.t.toFixed(1)}h: ${Math.round(pt.v)}${unit}`;
      ctx.font = '700 10px "SF Mono", Menlo, monospace';
      const tw = ctx.measureText(tag).width + 10;
      const bx = Math.min(padL + plotW - tw, Math.max(padL, hx - tw / 2));
      ctx.fillStyle = isNight ? 'rgba(15, 23, 42, 0.92)' : 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(bx, padT + 1, tw, 15);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(tag, bx + tw / 2, padT + 12);
    }

    ctx.restore();
  }

  destroy() {
    if (this.resizeObserver) this.resizeObserver.disconnect();
  }
}
