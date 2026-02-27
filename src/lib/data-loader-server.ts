/**
 * 服务器端数据加载器
 * 用于构建时加载框架数据
 */

import { readFile } from 'fs/promises';
import { join } from 'path';
import type { Framework, FrameworkMeta } from './data-loader';
import type { Language } from './i18n';

async function readJsonSafe(path: string): Promise<any | null> {
  try {
    const fileContent = await readFile(path, 'utf-8');
    return JSON.parse(fileContent);
  } catch {
    return null;
  }
}

function countFrameworkRequirements(framework: Framework | null | undefined): number {
  if (!framework) return 0;
  let requirements = 0;
  for (const category of framework.categories || []) {
    for (const subcategory of category.subcategories || []) {
      requirements += subcategory.requirements?.length || 0;
    }
  }
  return requirements;
}

function mergeIndexRequirements(preferred: FrameworkMeta[], fallback: FrameworkMeta[]): FrameworkMeta[] {
  const fallbackMap = new Map(fallback.map(item => [item.id, item.requirements]));
  return preferred.map(item => {
    const fallbackReq = fallbackMap.get(item.id);
    if (typeof fallbackReq !== 'number') return item;
    return {
      ...item,
      requirements: Math.max(item.requirements || 0, fallbackReq),
    };
  });
}

/**
 * 获取所有框架元数据列表（服务器端）
 */
export async function getFrameworksServer(lang: Language = 'zh'): Promise<FrameworkMeta[]> {
  try {
    const dataDir = join(process.cwd(), 'public/data/frameworks');
    const primaryPath = join(dataDir, lang === 'en' ? 'index-en.json' : 'index.json');
    const primaryData = await readJsonSafe(primaryPath);
    const primaryFrameworks: FrameworkMeta[] = primaryData?.frameworks || [];

    if (lang === 'zh') {
      const fallbackData = await readJsonSafe(join(dataDir, 'index-en.json'));
      const fallbackFrameworks: FrameworkMeta[] = fallbackData?.frameworks || [];
      return mergeIndexRequirements(primaryFrameworks, fallbackFrameworks);
    }

    if (primaryFrameworks.length > 0) {
      return primaryFrameworks;
    }

    const fallbackData = await readJsonSafe(join(dataDir, 'index.json'));
    return fallbackData?.frameworks || [];
  } catch (error) {
    console.error('Failed to load frameworks:', error);
    return [];
  }
}

/**
 * 获取单个框架详情（服务器端）
 */
export async function getFrameworkServer(id: string, lang: Language = 'zh'): Promise<Framework | null> {
  try {
    const dataDir = join(process.cwd(), 'public/data/frameworks');
    const zhPath = join(dataDir, `${id}.json`);
    const enPath = join(dataDir, `${id}-en.json`);

    if (lang === 'zh') {
      const [zhData, enData] = await Promise.all([
        readJsonSafe(zhPath) as Promise<Framework | null>,
        readJsonSafe(enPath) as Promise<Framework | null>,
      ]);
      const zhCount = countFrameworkRequirements(zhData);
      const enCount = countFrameworkRequirements(enData);
      return zhData && zhCount >= enCount ? zhData : enData || zhData;
    }

    const enData = (await readJsonSafe(enPath)) as Framework | null;
    if (enData) return enData;
    const zhData = (await readJsonSafe(zhPath)) as Framework | null;
    return zhData;
  } catch (error) {
    console.error(`Failed to load framework ${id}:`, error);
    return null;
  }
}
