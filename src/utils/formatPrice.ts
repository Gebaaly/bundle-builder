import type { CategoryId } from '../types'

const assetModules = import.meta.glob('../assets/images/*', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>

const IMAGE_URL_BY_FILENAME: Record<string, string> = {}
for (const [assetPath, assetUrl] of Object.entries(assetModules)) {
  const basename = assetPath.split('/').pop()
  if (basename) {
    IMAGE_URL_BY_FILENAME[basename] = assetUrl
  }
}

export interface FormatPriceOptions {
  freeLabel?: string | null
  unit?: string | null
}

/**
 * Formats a numeric USD amount, returning the free label when 0 (if provided)
 * and appending a billing unit suffix such as `/mo` when applicable.
 */
export function formatPrice(amount: number, options?: FormatPriceOptions): string {
  if (amount === 0 && options?.freeLabel) {
    return options.freeLabel
  }

  const formatted = `$${amount.toFixed(2)}`
  if (!options?.unit) {
    return formatted
  }

  const unitSuffix = options.unit === 'month' ? 'mo' : options.unit
  return `${formatted}/${unitSuffix}`
}

/**
 * Resolves a product, variant, or badge filename from `data.json` to its bundled
 * `src/assets/images/*` URL, or `null` when missing or unknown.
 */
export function resolveImageUrl(
  filename: string | null | undefined,
  _category?: CategoryId,
): string | null {
  if (!filename) {
    return null
  }

  if (IMAGE_URL_BY_FILENAME[filename]) {
    return IMAGE_URL_BY_FILENAME[filename]
  }

  if (filename.endsWith('.svg')) {
    const pngFallback = filename.replace(/\.svg$/i, '.png')
    if (IMAGE_URL_BY_FILENAME[pngFallback]) {
      return IMAGE_URL_BY_FILENAME[pngFallback]
    }
  }

  return null
}
