#!/usr/bin/env node

import { readFile, writeFile } from 'fs/promises';
import { join } from 'path';

const ROOT = process.cwd();
const DATA_DIR = join(ROOT, 'public/data/frameworks');
const INDEX_EN_PATH = join(DATA_DIR, 'index-en.json');
const INDEX_ZH_PATH = join(DATA_DIR, 'index.json');
const BASELINE_PATH = join(ROOT, 'scripts/frameworks/official-baselines.json');
const dryRun = process.argv.includes('--dry-run');

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

async function writeJson(path, data) {
  await writeFile(path, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function countRequirements(framework) {
  let requirements = 0;
  for (const category of framework?.categories || []) {
    for (const subcategory of category?.subcategories || []) {
      requirements += (subcategory?.requirements || []).length;
    }
  }
  return requirements;
}

async function readFrameworkCount(id, lang) {
  const fileName = lang === 'en' ? `${id}-en.json` : `${id}.json`;
  const path = join(DATA_DIR, fileName);
  try {
    const data = await readJson(path);
    return countRequirements(data);
  } catch {
    return null;
  }
}

function updateIndexCounts(indexData, countsById) {
  let updated = 0;
  for (const item of indexData.frameworks || []) {
    const next = countsById.get(item.id);
    if (typeof next !== 'number') {
      continue;
    }
    if (item.requirements !== next) {
      item.requirements = next;
      updated += 1;
    }
  }
  return updated;
}

async function main() {
  const [indexEn, indexZh, baselineRaw] = await Promise.all([
    readJson(INDEX_EN_PATH),
    readJson(INDEX_ZH_PATH),
    readJson(BASELINE_PATH),
  ]);
  const baselines = baselineRaw?.frameworks || {};

  const ids = new Set([
    ...(indexEn.frameworks || []).map(item => item.id),
    ...(indexZh.frameworks || []).map(item => item.id),
  ]);

  const countsById = new Map();
  for (const id of ids) {
    const [enCount, zhCount] = await Promise.all([
      readFrameworkCount(id, 'en'),
      readFrameworkCount(id, 'zh'),
    ]);
    const canonical = baselines[id]?.canonicalLanguage === 'zh' ? 'zh' : 'en';
    const canonicalCount = canonical === 'zh' ? zhCount : enCount;
    const fallbackCount = canonical === 'zh' ? enCount : zhCount;
    const resolved = canonicalCount || fallbackCount || 0;
    if (resolved > 0) {
      countsById.set(id, resolved);
    }
  }

  const updatedEn = updateIndexCounts(indexEn, countsById);
  const updatedZh = updateIndexCounts(indexZh, countsById);

  if (!dryRun) {
    await Promise.all([writeJson(INDEX_EN_PATH, indexEn), writeJson(INDEX_ZH_PATH, indexZh)]);
  }

  console.log(
    `Synced index requirement counts: ids=${countsById.size} updated_en=${updatedEn} updated_zh=${updatedZh} dry_run=${dryRun}`
  );
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
