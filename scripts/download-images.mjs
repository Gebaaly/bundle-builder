import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataPath = path.join(rootDir, 'src', 'data', 'data.json');

const CATEGORY_DIR = {
  cameras: 'cameras',
  sensors: 'sensors',
  accessories: 'accessories',
  plan: 'plans',
};

function resolveTargetDir(filename, products) {
  for (const product of products) {
    const matchesProduct = product.image === filename;
    const matchesVariant = Array.isArray(product.variants)
      && product.variants.some((v) => v.image === filename);
    if (matchesProduct || matchesVariant) {
      return CATEGORY_DIR[product.category] ?? '';
    }
  }
  if (filename.startsWith('cam-')) return 'cameras';
  if (filename.startsWith('sense-')) return 'sensors';
  if (filename.startsWith('microsd-')) return 'accessories';
  return '';
}

async function main() {
  const raw = await readFile(dataPath, 'utf8');
  const data = JSON.parse(raw);
  const imageSources = data.meta?.imageSources ?? {};
  const products = data.products ?? [];

  const failed = [];
  const downloaded = [];

  for (const [filename, info] of Object.entries(imageSources)) {
    const url = info?.source;
    if (typeof url !== 'string' || !url.startsWith('http')) {
      continue;
    }

    const subDir = resolveTargetDir(filename, products);
    const outDir = path.join(rootDir, 'public', 'images', subDir);
    const outPath = path.join(outDir, filename);

    await mkdir(outDir, { recursive: true });

    try {
      const response = await fetch(url);
      if (!response.ok) {
        failed.push({ filename, url, reason: `HTTP ${response.status}` });
        continue;
      }
      const buffer = Buffer.from(await response.arrayBuffer());
      await writeFile(outPath, buffer);
      downloaded.push({ filename, outPath: path.relative(rootDir, outPath), bytes: buffer.length });
    } catch (error) {
      failed.push({ filename, url, reason: error instanceof Error ? error.message : String(error) });
    }
  }

  console.log(`Downloaded ${downloaded.length} images:`);
  for (const item of downloaded) {
    console.log(`  - ${item.outPath} (${item.bytes} bytes)`);
  }

  if (failed.length > 0) {
    console.error(`\nFailed ${failed.length} images:`);
    for (const item of failed) {
      console.error(`  - ${item.filename}: ${item.reason} (${item.url})`);
    }
    process.exitCode = 1;
  }
}

main();
