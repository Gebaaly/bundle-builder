import type { CategoryId } from '../types'

const CATEGORY_IMAGE_DIR: Partial<Record<CategoryId, string>> = {
  cameras: 'cameras',
  sensors: 'sensors',
  accessories: 'accessories',
  plan: 'plans',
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
 * Resolves a product or badge filename from `data.json` to its public `/images/...` path.
 */
export function resolveImageUrl(
  filename: string | null | undefined,
  category?: CategoryId,
): string | null {
  if (!filename) {
    return null
  }
  const dir = category ? CATEGORY_IMAGE_DIR[category] : undefined
  return dir ? `/images/${dir}/${filename}` : `/images/${filename}`
}
