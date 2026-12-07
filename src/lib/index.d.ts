/**
 * TypeScript Declarations for `bianyao-otc-conflict-radar`
 */

export type SeverityLevel = 'safe' | 'moderate' | 'high' | 'critical';
export type PopulationType = 'adult' | 'liver_sensitive' | 'child';
export type SupportedLanguage = 'zh' | 'en';

export interface MedicationIngredient {
  moleculeId: string;
  amount: number;
  unit: string;
  label: string;
}

export interface MedicationItem {
  id: string;
  name: string;
  nameEn: string;
  genericName: string;
  genericNameEn: string;
  category: string;
  dosageForm: string;
  otcBadge: string;
  doseSpec: string;
  defaultDailyDoses: number;
  maxRecommendedDailyDoses: number;
  isTcmWithWestern: boolean;
  hasHiddenWestern: boolean;
  herbalFacade: string | null;
  hiddenWesternReveal: string | null;
  pediatricAlert: string | null;
  safeAlternativeId: string | null;
  keywords: string[];
  clinicalNote: string;
  ingredients: MedicationIngredient[];
}

export interface MoleculeDefinition {
  id: string;
  name: string;
  enName: string;
  shortName: string;
  organ: string;
  unit: string;
  isWesternChemical: boolean;
  sedationWeight: number;
  giRiskWeight: number;
  cautionDailyMg?: number;
  maxDailyMg?: number;
  maxSingleMg?: number;
  summary: string;
}

export interface TrayEntryInput {
  id: string;
  dailyDoses?: number;
}

export interface EvaluateTrayOptions {
  population?: PopulationType;
  childWeightKg?: number;
  dosesById?: Record<string, number>;
  lang?: SupportedLanguage;
  spacingHours?: number;
}

export interface ApapGaugeResult {
  singleDoseMg: number;
  dailyDoseMg: number;
  cautionMg: number;
  redlineMg: number;
  maxSingleMg: number;
  percentOfRedline: number;
  sourceCount: number;
  hasEthanolSynergy: boolean;
  status: 'safe' | 'caution' | 'danger';
  statusLabel: string;
  populationLabel: string;
  breakdown: Array<{
    itemId: string;
    itemName: string;
    dailyDoses: number;
    singleAmount: number;
    dailyAmount: number;
    unit: string;
  }>;
}

export interface TrayEvaluationResult {
  population: {
    id: PopulationType;
    label: string;
    subtitle: string;
    childWeightKg: number | null;
    apapThresholds: {
      cautionMg: number;
      redlineMg: number;
      maxSingleMg: number;
      weightKg?: number;
    };
  };
  selectedItems: Array<{
    id: string;
    name: string;
    genericName: string;
    category: string;
    dailyDoses: number;
    isTcmWithWestern: boolean;
    hasHiddenWestern: boolean;
    hiddenWesternReveal: string | null;
    ingredients: MedicationIngredient[];
  }>;
  moleculeNodes: Array<{
    moleculeId: string;
    molecule: MoleculeDefinition;
    unit: string;
    singleDoseTotal: number;
    dailyDoseTotal: number;
    isDuplicate: boolean;
    severity: SeverityLevel;
    sourceItems: Array<{
      itemId: string;
      itemName: string;
      dailyDoses: number;
      singleAmount: number;
      dailyAmount: number;
    }>;
  }>;
  bipartiteEdges: Array<{
    id: string;
    fromItemId: string;
    toMoleculeId: string;
    singleAmount: number;
    dailyAmount: number;
    unit: string;
    isHiddenWesternEdge: boolean;
    severity: SeverityLevel;
  }>;
  contraindicatedBridges: Array<{
    id: string;
    ruleId: string;
    fromMoleculeId: string;
    toMoleculeId: string;
    severity: SeverityLevel;
    label: string;
  }>;
  conflicts: Array<{
    id: string;
    type: string;
    severity: SeverityLevel;
    badge: string;
    title: string;
    involvedItemIds: string[];
    involvedItemNames: string[];
    mechanism: string;
    safeAction: string;
  }>;
  hiddenWesternItems: Array<{
    id: string;
    name: string;
    isTcmWithWestern: boolean;
    badge: string;
    revealText: string | null;
  }>;
  gauges: {
    apap: ApapGaugeResult;
    drowsiness: {
      score: number;
      status: string;
      statusLabel: string;
      drivingBan: boolean;
      antihistamineCount: number;
    };
    giBleeding: {
      score: number;
      status: string;
      statusLabel: string;
      nsaidCount: number;
    };
    redline: {
      hasDisulfiram: boolean;
      hasCardioPressor: boolean;
      hasCypLock: boolean;
      hasHypoglycemia: boolean;
      hasSpacingTrap: boolean;
      activeFlags: string[];
      status: string;
      statusLabel: string;
    };
  };
  overallRisk: {
    level: SeverityLevel;
    label: string;
    color: string;
    summary: string;
    conflictCount: number;
  };
}

export declare const MEDICATION_ITEMS: MedicationItem[];
export declare const MOLECULES: Record<string, MoleculeDefinition>;
export declare const CATEGORIES: Array<{ id: string; label: string; shortLabel: string; color: string }>;
export declare const CONFLICT_RULES: Array<Record<string, unknown>>;
export declare const TRAGEDY_PRESETS: Array<{
  id: string;
  hashtag: string;
  shortTitle: string;
  severity: SeverityLevel;
  tray: TrayEntryInput[];
  scenario: string;
}>;
export declare const QUIZ_QUESTIONS: Array<Record<string, unknown>>;
export declare const DEFAULT_BOOKMARKED_CABINET: string[];

export declare function getMedicationById(id: string): MedicationItem | null;
export declare function getMoleculeById(id: string): MoleculeDefinition | null;
export declare function evaluateMedicationTray(
  trayInput: Array<string | TrayEntryInput>,
  options?: EvaluateTrayOptions
): TrayEvaluationResult;
export declare function pruneMoleculeDuplicates(
  trayInput: Array<string | TrayEntryInput>,
  moleculeId: string
): TrayEntryInput[];
export declare function computeAutoFixTray(
  trayInput: Array<string | TrayEntryInput>,
  options?: EvaluateTrayOptions
): { tray: TrayEntryInput[]; spacingHours: number };
export declare function generateCabinetPosterSvg(
  bookmarkedIds?: string[],
  options?: { familyName?: string; dateStr?: string }
): string;
export declare function renderSvgToPngBlob(svgString: string, scale?: number): Promise<Blob>;

export declare class OtcConflictRadarElement extends HTMLElement {
  setTray(trayInput: Array<string | TrayEntryInput>, options?: EvaluateTrayOptions): TrayEvaluationResult;
  loadPreset(presetId: string): TrayEvaluationResult | null;
  getEvaluation(): TrayEvaluationResult;
}

export declare function registerOtcConflictRadar(tagName?: string): typeof OtcConflictRadarElement;

declare global {
  interface HTMLElementTagNameMap {
    'otc-conflict-radar': OtcConflictRadarElement;
  }
}
