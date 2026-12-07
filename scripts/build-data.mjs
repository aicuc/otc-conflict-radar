#!/usr/bin/env node
/**
 * Builds deterministic `data/otc-conflict-radar.json` from `src/data/*`.
 */

import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CATEGORIES,
  MOLECULES,
  MEDICATION_ITEMS,
  CONFLICT_RULES,
  TRAGEDY_PRESETS,
  QUIZ_QUESTIONS,
  DEFAULT_BOOKMARKED_CABINET
} from '../src/data/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outPath = path.join(rootDir, 'data', 'otc-conflict-radar.json');

export function createDatasetPayload() {
  return {
    meta: {
      name: 'bianyao-otc-conflict-radar',
      title: '辨药 (BianYao) · 家庭药箱混吃冲突与中成药隐形西药视觉化雷达数据集',
      schemaVersion: '1.2.0',
      license: 'MIT',
      disclaimer:
        'Educational reference compiled from public NMPA package inserts and clinical pharmacology consensus; not clinical prescription advice.',
      counts: {
        categories: CATEGORIES.length - 1,
        molecules: Object.keys(MOLECULES).length,
        medications: MEDICATION_ITEMS.length,
        conflictRules: CONFLICT_RULES.length,
        tragedyPresets: TRAGEDY_PRESETS.length,
        quizQuestions: QUIZ_QUESTIONS.length
      }
    },
    categories: CATEGORIES,
    molecules: MOLECULES,
    medications: MEDICATION_ITEMS,
    conflictRules: CONFLICT_RULES,
    tragedyPresets: TRAGEDY_PRESETS,
    quizQuestions: QUIZ_QUESTIONS,
    defaultBookmarkedCabinet: DEFAULT_BOOKMARKED_CABINET
  };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  await mkdir(path.dirname(outPath), { recursive: true });
  const payload = createDatasetPayload();
  await writeFile(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(
    `[build:data] Wrote ${outPath} (${payload.meta.counts.medications} items, ${payload.meta.counts.molecules} molecules, ${payload.meta.counts.conflictRules} conflict rules)`
  );
}
