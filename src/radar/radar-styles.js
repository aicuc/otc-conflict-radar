/**
 * Shared CSS rules for the Tactile BipartiteRadar stage (v1.2.0):
 * Magnetic drop-zone, draggable apothecary nodes, inline −/+ dose steppers,
 * ✕ remove button, locked molecule spotlight & 1-click prune action.
 */

export const RADAR_STAGE_CSS = `
.by-radar-stage {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 260px;
  overflow: hidden;
  user-select: none;
  background: var(--by-stage-bg, #ffffff);
  transition: box-shadow 0.18s ease;
}

.by-radar-stage [hidden] {
  display: none !important;
}

.by-radar-stage.is-drop-active {
  box-shadow: inset 0 0 0 2.5px #2563eb, inset 0 0 36px rgba(37, 99, 235, 0.14);
}

.by-radar-drop-banner {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  padding: 10px 18px;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.94);
  color: #ffffff;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.02em;
  box-shadow: 0 12px 30px rgba(37, 99, 235, 0.32);
  pointer-events: none;
  z-index: 30;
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
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: var(--by-muted, #64748b);
  background: var(--by-pill-surface, rgba(247, 248, 250, 0.9));
  border: 1px solid var(--by-border, #e2e8f0);
  padding: 2.5px 9px;
  border-radius: 999px;
  backdrop-filter: blur(4px);
}

.by-col-left-label { left: 12px; }
.by-col-right-label { right: 12px; }

.by-radar-reset-btn {
  position: absolute;
  top: 9px;
  left: 50%;
  transform: translateX(-50%);
  pointer-events: auto;
  border: 1px solid var(--by-border-strong, #cbd5e1);
  background: var(--by-card-bg, #ffffff);
  color: var(--by-ink, #0f172a);
  font-size: 10.5px;
  font-weight: 800;
  padding: 2.5px 10px;
  border-radius: 999px;
  cursor: pointer;
  z-index: 12;
  box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
}

/* Left Arc: Tactile Draggable Apothecary Box Node */
.by-node-item {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 182px;
  background: var(--by-card-bg, #ffffff);
  border: 1px solid var(--by-border-strong, #cbd5e1);
  border-top: 3.5px solid var(--band-color, #2563eb);
  border-radius: 8px;
  padding: 5px 8px 6px;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.07);
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
  transition: box-shadow 0.16s ease, opacity 0.16s ease, border-color 0.16s ease;
  z-index: 4;
}

.by-node-item:active {
  cursor: grabbing;
}

.by-node-item:hover,
.by-node-item.is-focused {
  box-shadow: 0 8px 22px rgba(15, 23, 42, 0.16);
  border-color: var(--by-ink, #0f172a);
  z-index: 10;
}

.by-node-item.is-tcm-western {
  border-color: rgba(124, 58, 237, 0.58);
}

.by-node-item-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}

.by-node-item-title {
  font-size: 12px;
  font-weight: 800;
  color: var(--by-ink, #0f172a);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
  min-width: 0;
}

.by-node-controls {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}

.by-node-step-btn,
.by-node-rm-btn {
  border: 1px solid var(--by-border, #e2e8f0);
  background: var(--by-subtle-bg, #f1f5f9);
  color: var(--by-ink, #0f172a);
  font-family: 'SF Mono', 'JetBrains Mono', Menlo, monospace;
  font-size: 10.5px;
  font-weight: 800;
  width: 17px;
  height: 17px;
  padding: 0;
  border-radius: 4px;
  display: inline-grid;
  place-items: center;
  cursor: pointer;
  line-height: 1;
}

.by-node-step-btn:hover {
  background: var(--by-ink, #0f172a);
  color: var(--by-card-bg, #ffffff);
}

.by-node-rm-btn:hover {
  background: #dc2626;
  border-color: #dc2626;
  color: #ffffff;
}

.by-node-dose-val {
  font-family: 'SF Mono', 'JetBrains Mono', Menlo, monospace;
  font-size: 10.5px;
  font-weight: 800;
  padding: 0 3px;
  color: var(--by-ink, #0f172a);
}

.by-node-hidden-pill,
.by-node-compound-pill {
  margin-top: 4px;
  padding: 2px 5px;
  border-radius: 4px;
  font-size: 9.8px;
  font-weight: 700;
  line-height: 1.25;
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
  width: 156px;
  background: var(--by-card-bg, #ffffff);
  border: 1.5px solid var(--by-border-strong, #cbd5e1);
  border-radius: 9px;
  padding: 5px 8px;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.06);
  pointer-events: auto;
  cursor: pointer;
  touch-action: none;
  transition: box-shadow 0.16s ease, opacity 0.16s ease, border-color 0.16s ease;
  z-index: 5;
}

.by-node-mol:hover,
.by-node-mol.is-focused {
  z-index: 11;
}

.by-node-mol.is-locked {
  outline: 2.5px solid #2563eb;
  outline-offset: 2px;
  z-index: 14;
}

.by-node-mol.sev-safe { border-color: rgba(5, 150, 105, 0.45); }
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
  font-size: 11.8px;
  font-weight: 800;
  color: var(--by-ink, #0f172a);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.by-node-mol-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
  gap: 4px;
}

.by-mol-dose {
  font-family: 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace;
  font-size: 10.8px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  color: var(--by-ink, #0f172a);
}

.by-mol-organ {
  font-size: 9.8px;
  color: var(--by-muted, #64748b);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.by-mol-dup-count {
  font-size: 9.8px;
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

.by-mol-prune-btn {
  margin-top: 5px;
  width: 100%;
  border: none;
  border-radius: 5px;
  background: #0f172a;
  color: #ffffff;
  font-size: 10px;
  font-weight: 800;
  padding: 3.5px 6px;
  cursor: pointer;
}

.by-mol-prune-btn:hover {
  background: #059669;
}

.is-dimmed {
  opacity: 0.18 !important;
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
  padding: 20px;
  pointer-events: auto;
}

.by-radar-empty-seal {
  font-size: 12.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--by-ink, #0f172a);
  padding: 4px 12px;
  border: 1.5px dashed var(--by-border-strong, #cbd5e1);
  border-radius: 999px;
  margin-bottom: 10px;
  background: var(--by-card-bg, #ffffff);
}

.by-radar-empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 7px;
}

.by-chip-btn {
  border: 1px solid var(--by-border-strong, #cbd5e1);
  background: var(--by-card-bg, #ffffff);
  color: var(--by-ink, #0f172a);
  font-size: 11.5px;
  font-weight: 700;
  padding: 5px 11px;
  border-radius: 999px;
  cursor: pointer;
}

.by-chip-critical { border-color: rgba(220, 38, 38, 0.45); color: #dc2626; }
.by-chip-violet { border-color: rgba(124, 58, 237, 0.45); color: #7c3aed; }

/* Compact Floating HUD Tooltip (Zero Paragraphs!) */
.by-radar-tooltip {
  position: absolute;
  width: 248px;
  background: var(--by-tooltip-bg, rgba(15, 23, 42, 0.96));
  color: #f8fafc;
  border: 1px solid rgba(148, 163, 184, 0.28);
  border-radius: 9px;
  padding: 8px 10px;
  font-size: 11.5px;
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.3);
  z-index: 25;
  pointer-events: none;
}

.by-tt-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.by-tt-head strong {
  font-size: 12px;
  color: #ffffff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.by-tt-head span {
  font-size: 10px;
  padding: 1px 5px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.14);
  color: #e2e8f0;
  flex-shrink: 0;
}

.by-tt-list {
  list-style: none;
  padding: 4px 0 0;
  margin: 0;
  border-top: 1px solid rgba(148, 163, 184, 0.2);
}

.by-tt-list li {
  display: flex;
  justify-content: space-between;
  font-size: 10.8px;
  padding: 2px 0;
  color: #e2e8f0;
}

.by-tt-list li strong {
  font-family: 'SF Mono', 'JetBrains Mono', Menlo, monospace;
  color: #fbbf24;
}

@media (max-width: 640px) {
  .by-node-item { width: 146px; padding: 4px 6px; }
  .by-node-mol { width: 130px; padding: 4px 6px; }
}
`;
