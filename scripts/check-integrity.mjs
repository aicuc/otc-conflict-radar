#!/usr/bin/env node
/**
 * Project & Dataset Integrity Verifier (`npm run check`)
 */

import { access, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CATEGORIES,
  MOLECULES,
  MEDICATION_ITEMS,
  CONFLICT_RULES,
  TRAGEDY_PRESETS,
  QUIZ_QUESTIONS,
  DEFAULT_BOOKMARKED_CABINET,
  evaluateMedicationTray
} from '../src/data/index.js';
import { createDatasetPayload } from './build-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const REQUIRED_FILES = [
  '.nojekyll',
  '.gitignore',
  '.editorconfig',
  'LICENSE',
  'package.json',
  'README.md',
  'README.en.md',
  'CONTRIBUTING.md',
  'SECURITY.md',
  'CHANGELOG.md',
  'index.html',
  'assets/preview.png',
  'src/app.js',
  'src/styles/main.css',
  'src/data/index.js',
  'src/data/i18n.js',
  'src/data/molecules.js',
  'src/data/medications.js',
  'src/data/rules-and-presets.js',
  'src/radar/bipartite-radar.js',
  'src/radar/pk-timeline.js',
  'src/radar/poster-generator.js',
  'src/lib/otc-radar-viewer.js',
  'src/lib/index.js',
  'src/lib/index.d.ts',
  'examples/embed-demo.html',
  'data/otc-conflict-radar.json',
  '.github/workflows/ci.yml',
  '.github/workflows/npm-publish.yml',
  '.github/PULL_REQUEST_TEMPLATE.md',
  '.github/ISSUE_TEMPLATE/add_medication.md',
  '.github/ISSUE_TEMPLATE/bug_report.md',
  'tests/radar.test.mjs'
];

const errors = [];

for (const rel of REQUIRED_FILES) {
  try {
    await access(path.join(rootDir, rel));
  } catch {
    errors.push(`Missing required file: ${rel}`);
  }
}

// Check zero external CDN runtime scripts
for (const htmlRel of ['index.html', 'examples/embed-demo.html']) {
  try {
    const html = await readFile(path.join(rootDir, htmlRel), 'utf8');
    if (/<script[^>]+src=["']https?:\/\/(?!stats\.hicuc\.com\/sdk\.js)/i.test(html)) {
      errors.push(`${htmlRel} contains external CDN script dependency`);
    }
    if (/<link(?![^>]*rel=["']canonical["'])[^>]+href=["']https?:\/\//i.test(html)) {
      errors.push(`${htmlRel} contains external CDN stylesheet/font dependency`);
    }
  } catch {
    // caught by REQUIRED_FILES check
  }
}

// Check dataset integrity
if (MEDICATION_ITEMS.length < 70) {
  errors.push(`Expected >= 70 curated items in v1.1.0, found ${MEDICATION_ITEMS.length}`);
}

try {
  const previewStat = await stat(path.join(rootDir, 'assets/preview.png'));
  if (previewStat.size < 50 * 1024) {
    errors.push(`assets/preview.png is too small (${previewStat.size} bytes < 50KB)`);
  }
} catch {
  errors.push('Could not stat assets/preview.png');
}

try {
  const indexHtml = await readFile(path.join(rootDir, 'index.html'), 'utf8');
  if (!indexHtml.includes('property="og:image"') || !indexHtml.includes('twitter:card')) {
    errors.push('index.html is missing OpenGraph / Twitter social preview meta tags');
  }
} catch {
  // handled above
}

const validCatIds = new Set(CATEGORIES.map((c) => c.id).filter((id) => id !== 'all'));
const itemIds = new Set();

for (const item of MEDICATION_ITEMS) {
  if (!item.id || itemIds.has(item.id)) {
    errors.push(`Duplicate or missing medication ID: ${item.id}`);
  }
  itemIds.add(item.id);

  if (!validCatIds.has(item.category)) {
    errors.push(`Invalid category "${item.category}" on item "${item.id}"`);
  }
  if (!item.nameEn || !item.genericNameEn) {
    errors.push(`Missing bilingual nameEn/genericNameEn on item "${item.id}"`);
  }

  for (const ing of item.ingredients) {
    if (!MOLECULES[ing.moleculeId]) {
      errors.push(`Unknown moleculeId "${ing.moleculeId}" on item "${item.id}"`);
    }
    if (typeof ing.amount !== 'number' || ing.amount <= 0) {
      errors.push(`Invalid amount on ingredient "${ing.moleculeId}" of "${item.id}"`);
    }
  }
}

for (const rule of CONFLICT_RULES) {
  for (const m of [...rule.moleculesA, ...rule.moleculesB]) {
    if (!MOLECULES[m]) {
      errors.push(`Rule "${rule.id}" references unknown molecule "${m}"`);
    }
  }
  if (rule.swapSuggestion) {
    if (!itemIds.has(rule.swapSuggestion.fromItemId) || !itemIds.has(rule.swapSuggestion.toItemId)) {
      errors.push(`Rule "${rule.id}" swapSuggestion references unknown item ID`);
    }
  }
}

if (TRAGEDY_PRESETS.length < 8) {
  errors.push(`Expected at least 8 tragedy presets, found ${TRAGEDY_PRESETS.length}`);
}

for (const preset of TRAGEDY_PRESETS) {
  for (const t of preset.tray) {
    if (!itemIds.has(t.id)) {
      errors.push(`Preset "${preset.id}" references unknown item "${t.id}"`);
    }
  }
  const ev = evaluateMedicationTray(preset.tray, { population: preset.population });
  if (ev.conflicts.length === 0) {
    errors.push(`Preset "${preset.id}" failed to trigger any clinical conflicts`);
  }
}

for (const q of QUIZ_QUESTIONS) {
  if (typeof q.answerIndex !== 'number' || !q.options?.[q.answerIndex]) {
    errors.push(`Quiz question "${q.id}" has invalid answerIndex`);
  }
  for (const t of q.radarTray || []) {
    if (!itemIds.has(t.id)) {
      errors.push(`Quiz question "${q.id}" radarTray references unknown item "${t.id}"`);
    }
  }
}

for (const bmId of DEFAULT_BOOKMARKED_CABINET) {
  if (!itemIds.has(bmId)) {
    errors.push(`DEFAULT_BOOKMARKED_CABINET references unknown item "${bmId}"`);
  }
}

// Check JSON artifact sync
try {
  const diskJson = await readFile(path.join(rootDir, 'data', 'otc-conflict-radar.json'), 'utf8');
  const expectedJson = JSON.stringify(createDatasetPayload(), null, 2) + '\n';
  if (diskJson !== expectedJson) {
    errors.push('data/otc-conflict-radar.json is out of sync with src/data/* (run npm run build:data)');
  }
} catch (err) {
  errors.push(`Failed reading data/otc-conflict-radar.json: ${err.message}`);
}

if (errors.length > 0) {
  console.error('[check] Integrity verification FAILED:');
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `[check] OK — ${MEDICATION_ITEMS.length} items, ${Object.keys(MOLECULES).length} molecules, ${CONFLICT_RULES.length} conflict rules, ${TRAGEDY_PRESETS.length} presets, zero external dependencies.`
);
