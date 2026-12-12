import rawData from '../data/data.json'
import type {
  BundleData,
  BundleState,
  BundleTotals,
  CategoryId,
  Product,
  ReviewGroup,
  ReviewLineItem,
  StepId,
} from '../types'

export const bundleData = rawData as BundleData

export const STEP_CATEGORY_MAP: Record<StepId, CategoryId> = {
  cameras: 'cameras',
  plan: 'plan',
  sensors: 'sensors',
  protection: 'accessories',
}

export function roundCents(value: number): number {
  return Math.round(value * 100) / 100
}

export function makeLineKey(productId: string, variantId?: string | null): string {
  return variantId ? `${productId}:${variantId}` : productId
}

export function parseLineKey(lineKey: string): {
  productId: string
  variantId: string | null
} {
  const separatorIndex = lineKey.indexOf(':')
  if (separatorIndex === -1) {
    return { productId: lineKey, variantId: null }
  }
  return {
    productId: lineKey.slice(0, separatorIndex),
    variantId: lineKey.slice(separatorIndex + 1) || null,
  }
}

export function clampQuantity(qty: number, product: Product): number {
  const clampedMin = Math.max(product.minQty, qty)
  if (product.maxQty === null) {
    return clampedMin
  }
  return Math.min(product.maxQty, clampedMin)
}

export function getInitialState(data: BundleData = bundleData): BundleState {
  const defaultStep =
    data.steps.find((step) => step.expandedByDefault)?.id ?? data.steps[0]?.id ?? null

  const activeVariant: Record<string, string> = {}
  const quantities: Record<string, number> = {}

  for (const product of data.products) {
    if (product.category === 'shipping') {
      continue
    }

    if (product.variants.length > 0) {
      const firstVariantId = product.variants[0].id
      activeVariant[product.id] = firstVariantId
      if (product.defaultQty > 0) {
        quantities[makeLineKey(product.id, firstVariantId)] = clampQuantity(
          product.defaultQty,
          product,
        )
      }
    } else if (product.defaultQty > 0) {
      quantities[makeLineKey(product.id)] = clampQuantity(product.defaultQty, product)
    }
  }

  return {
    quantities,
    activeVariant,
    openStep: defaultStep,
  }
}

export function getProductTotalQty(
  quantities: Record<string, number>,
  productId: string,
): number {
  let total = 0
  for (const [lineKey, qty] of Object.entries(quantities)) {
    if (qty > 0 && parseLineKey(lineKey).productId === productId) {
      total += qty
    }
  }
  return total
}

export function getProductsForStep(data: BundleData, stepId: StepId): Product[] {
  const category = STEP_CATEGORY_MAP[stepId]
  return data.products.filter((product) => product.category === category)
}

export function getStepSelectedCount(
  quantities: Record<string, number>,
  data: BundleData,
  stepId: StepId,
): number {
  const products = getProductsForStep(data, stepId)
  return products.filter((product) => getProductTotalQty(quantities, product.id) > 0).length
}

export function getReviewGroups(
  quantities: Record<string, number>,
  data: BundleData = bundleData,
): ReviewGroup[] {
  const productMap = new Map(data.products.map((p) => [p.id, p]))
  const variantCountByProduct = new Map<string, number>()

  for (const [lineKey, qty] of Object.entries(quantities)) {
    if (qty <= 0) continue
    const { productId } = parseLineKey(lineKey)
    variantCountByProduct.set(productId, (variantCountByProduct.get(productId) ?? 0) + 1)
  }

  const linesByGroup = new Map<string, ReviewLineItem[]>()
  for (const groupId of data.reviewDefaults.groupOrder) {
    linesByGroup.set(groupId, [])
  }

  for (const [lineKey, qty] of Object.entries(quantities)) {
    if (qty <= 0) continue
    const { productId, variantId } = parseLineKey(lineKey)
    const product = productMap.get(productId)
    if (!product || product.category === 'shipping') continue

    const variant = variantId
      ? product.variants.find((v) => v.id === variantId) ?? null
      : null

    const showVariantLabel =
      variant !== null && (variantCountByProduct.get(product.id) ?? 0) > 1

    const unitPrice = product.price
    const unitCompareAt = product.compareAtPrice
    const linePrice = roundCents(unitPrice * qty)
    const lineCompareAt = unitCompareAt !== null ? roundCents(unitCompareAt * qty) : null

    const groupItems = linesByGroup.get(product.category)
    if (groupItems) {
      groupItems.push({
        lineKey,
        product,
        variant,
        showVariantLabel,
        qty,
        unitPrice,
        unitCompareAt,
        linePrice,
        lineCompareAt,
      })
    }
  }

  return data.reviewDefaults.groupOrder
    .map((groupId) => ({
      id: groupId,
      label: data.reviewDefaults.groupLabels[groupId],
      items: linesByGroup.get(groupId) ?? [],
    }))
    .filter((group) => group.items.length > 0)
}

export function calculateTotals(
  quantities: Record<string, number>,
  data: BundleData = bundleData,
): BundleTotals {
  const productMap = new Map(data.products.map((p) => [p.id, p]))

  let total = 0
  let compareAtTotal = 0

  for (const [lineKey, qty] of Object.entries(quantities)) {
    if (qty <= 0) continue
    const { productId } = parseLineKey(lineKey)
    const product = productMap.get(productId)
    if (!product || product.category === 'shipping') continue

    total = roundCents(total + roundCents(product.price * qty))
    const compareUnit = product.compareAtPrice ?? product.price
    compareAtTotal = roundCents(compareAtTotal + roundCents(compareUnit * qty))
  }

  const savings = roundCents(Math.max(0, compareAtTotal - total))
  return { total, compareAtTotal, savings }
}
