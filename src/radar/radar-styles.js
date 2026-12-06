/**
 * Shared CSS rules for the BipartiteRadar stage, apothecary drug nodes,
 * extracted molecule cores, X-ray tags, and HUD tooltip (used in both main app & Shadow DOM).
 */

export const RADAR_STAGE_CSS = `
.by-radar-stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 290px;
  overflow: hidden;
  user-select: none;
  background: var(--by-stage-bg, #ffffff);
}

.by-radar-stage [hidden] {
  display: none !important;
}

.by-radar-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
}

.by-radar-overlay {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.by-radar-col-header {
  position: absolute;
  top: 10px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--by-muted, #64748b);
  background: var(--by-pill-surface, rgba(247, 248, 250, 0.88));
  border: 1px solid var(--by-border, #e2e8f0);
  padding: 3px 9px;
  border-radius: 999px;
  backdrop-filter: blur(4px);
}

.by-col-left-label {
  left: 14px;
}

.by-col-right-label {
  right: 14px;
}

/* Left Arc: Selected Apothecary Box Node */
.by-node-item {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 172px;
  background: var(--by-card-bg, #ffffff);
  border: 1px solid var(--by-border-strong, #cbd5e1);
  border-top: 3.5px solid var(--band-color, #2563eb);
  border-radius: 8px;
  padding: 6px 9px;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.07);
  pointer-events: auto;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease, border-color 0.18s ease;
  z-index: 3;
}

.by-node-item:hover,
.by-node-item.is-focused {
  transform: translate(-50%, -50%) scale(1.035);
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.15);
  border-color: var(--by-ink, #0f172a);
  z-index: 8;
}

.by-node-item.is-tcm-western {
  border-color: rgba(124, 58, 237, 0.55);
}

.by-node-item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}

.by-node-item-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--by-ink, #0f172a);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.by-node-dose-badge {
  font-family: 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace;
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--by-subtle-bg, #f1f5f9);
  color: var(--by-ink, #0f172a);
  flex-shrink: 0;
}

.by-node-item-sub {
  font-size: 10.5px;
  color: var(--by-muted, #64748b);
  margin-top: 1px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.by-node-hidden-pill,
.by-node-compound-pill {
  margin-top: 4px;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 10px;
  font-weight: 700;
  line-height: 1.3;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.by-node-hidden-pill {
  background: rgba(124, 58, 237, 0.13);
  color: var(--by-violet, #6d28d9);
  border: 1px dashed rgba(124, 58, 237, 0.45);
}

.by-node-compound-pill {
  background: rgba(37, 99, 235, 0.09);
  color: var(--by-blue, #1d4ed8);
}

/* Right/Center Arc: Extracted Active Molecule Node */
.by-node-mol {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 152px;
  background: var(--by-card-bg, #ffffff);
  border: 1.5px solid var(--by-border-strong, #cbd5e1);
  border-radius: 9px;
  padding: 6px 9px;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
  pointer-events: auto;
  cursor: pointer;
  transition: transform 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease;
  z-index: 4;
}

.by-node-mol:hover,
.by-node-mol.is-focused {
  transform: translate(-50%, -50%) scale(1.05);
  z-index: 9;
}

.by-node-mol.sev-safe {
  border-color: rgba(5, 150, 105, 0.45);
}

.by-node-mol.sev-moderate {
  border-color: #d97706;
  background: var(--by-amber-tint, #fffbeb);
}

.by-node-mol.sev-high {
  border-color: #ea580c;
  background: var(--by-amber-tint, #fff7ed);
  box-shadow: 0 0 0 3px rgba(234, 88, 12, 0.13);
}

.by-node-mol.sev-critical {
  border-color: #dc2626;
  background: var(--by-crimson-tint, #fef2f2);
  box-shadow: 0 0 0 3.5px rgba(220, 38, 38, 0.18);
}

.by-node-mol-top {
  display: flex;
  align-items: center;
  gap: 5px;
}

.by-mol-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #059669;
  flex-shrink: 0;
}

.sev-moderate .by-mol-dot { background: #d97706; }
.sev-high .by-mol-dot { background: #ea580c; }
.sev-critical .by-mol-dot {
  background: #dc2626;
  box-shadow: 0 0 8px #dc2626;
}

.by-mol-name {
  font-size: 12px;
  font-weight: 700;
  color: var(--by-ink, #0f172a);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.by-node-mol-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 3px;
  gap: 4px;
}

.by-mol-dose {
  font-family: 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace;
  font-size: 11px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--by-ink, #0f172a);
}

.by-mol-organ {
  font-size: 10px;
  color: var(--by-muted, #64748b);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.by-mol-dup-count {
  font-size: 10px;
  font-weight: 800;
  padding: 1px 5px;
  border-radius: 999px;
  background: #dc2626;
  color: #ffffff;
  flex-shrink: 0;
}

.sev-moderate .by-mol-dup-count,
.sev-high .by-mol-dup-count {
  background: #d97706;
}

.is-dimmed {
  opacity: 0.2 !important;
}

/* Empty Radar State */
.by-radar-empty {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 24px;
  pointer-events: auto;
}

.by-radar-empty-seal {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: var(--by-ink, #0f172a);
  padding: 4px 12px;
  border: 1.5px solid var(--by-border-strong, #cbd5e1);
  border-radius: 999px;
  margin-bottom: 10px;
  background: var(--by-card-bg, #ffffff);
}

.by-radar-empty p {
  max-width: 420px;
  font-size: 13px;
  line-height: 1.6;
  color: var(--by-muted, #64748b);
  margin: 0 0 14px;
}

.by-radar-empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.by-chip-btn {
  border: 1px solid var(--by-border-strong, #cbd5e1);
  background: var(--by-card-bg, #ffffff);
  color: var(--by-ink, #0f172a);
  font-size: 12px;
  font-weight: 700;
  padding: 6px 11px;
  border-radius: 999px;
  cursor: pointer;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.by-chip-btn:hover {
  transform: translateY(-1px);
}

.by-chip-critical {
  border-color: rgba(220, 38, 38, 0.45);
  color: #dc2626;
}

.by-chip-violet {
  border-color: rgba(124, 58, 237, 0.45);
  color: #7c3aed;
}

/* Floating Clinical HUD Tooltip */
.by-radar-tooltip {
  position: absolute;
  width: 280px;
  background: var(--by-tooltip-bg, rgba(15, 23, 42, 0.96));
  color: #f8fafc;
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 12px;
  box-shadow: 0 12px 28px rgba(15, 23, 42, 0.32);
  z-index: 25;
  pointer-events: none;
}

.by-tt-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 3px;
}

.by-tt-head strong {
  font-size: 13px;
  color: #ffffff;
}

.by-tt-head span {
  font-size: 10.5px;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.14);
  color: #e2e8f0;
}

.by-tt-sub {
  font-size: 11px;
  color: #94a3b8;
  margin-bottom: 6px;
}

.by-tt-xray {
  font-size: 11px;
  line-height: 1.45;
  padding: 5px 7px;
  border-radius: 6px;
  background: rgba(124, 58, 237, 0.28);
  border: 1px solid rgba(167, 139, 250, 0.45);
  color: #ede9fe;
  margin-bottom: 6px;
}

.by-tt-desc {
  font-size: 11px;
  line-height: 1.45;
  color: #cbd5e1;
  margin: 0 0 6px;
}

.by-tt-list {
  list-style: none;
  padding: 0;
  margin: 0;
  border-top: 1px solid rgba(148, 163, 184, 0.2);
  padding-top: 5px;
}

.by-tt-list li {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  padding: 2px 0;
  color: #e2e8f0;
}

.by-tt-list li strong {
  font-family: 'SF Mono', 'JetBrains Mono', Menlo, monospace;
  color: #fbbf24;
}

@media (max-width: 640px) {
  .by-node-item {
    width: 132px;
    padding: 5px 7px;
  }
  .by-node-mol {
    width: 124px;
    padding: 5px 7px;
  }
  .by-node-item-title,
  .by-mol-name {
    font-size: 11px;
  }
}
`;
