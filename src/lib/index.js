/**
 * BianYao (辨药) — Public SDK Entrypoint (`bianyao-otc-conflict-radar`)
 * Exports both the `<otc-conflict-radar>` Web Component and pure toxicology dataset/engine.
 */

export {
  OtcConflictRadarElement,
  registerOtcConflictRadar
} from './otc-radar-viewer.js';

export {
  CATEGORIES,
  MOLECULES,
  MEDICATION_ITEMS,
  CONFLICT_RULES,
  TRAGEDY_PRESETS,
  QUIZ_QUESTIONS,
  DEFAULT_BOOKMARKED_CABINET,
  POPULATION_PROFILES,
  UI_TEXT,
  localizeCategory,
  localizeMolecule,
  localizeMedication,
  localizePreset,
  localizeQuizQuestion,
  getMedicationById,
  getMoleculeById,
  normalizeTrayInput,
  evaluateMedicationTray,
  pruneMoleculeDuplicates,
  computeAutoFixTray,
  buildCabinetPosterSummary
} from '../data/index.js';

export { BipartiteRadar } from '../radar/bipartite-radar.js';
export { generateCabinetPosterSvg, renderSvgToPngBlob } from '../radar/poster-generator.js';
