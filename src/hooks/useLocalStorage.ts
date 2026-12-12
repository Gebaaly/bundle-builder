import type { BundleData, BundleState, StepId } from '../types'
import {
  bundleData,
  clampQuantity,
  getInitialState,
  makeLineKey,
  parseLineKey,
} from '../utils/calculations'

export const STORAGE_KEY = 'bundle-builder:v1'
export const STORAGE_VERSION = 1

interface StoredPayload {
  version: number
  state: BundleState
}

export function saveBundleState(state: BundleState): boolean {
  try {
    const payload: StoredPayload = {
      version: STORAGE_VERSION,
      state,
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    return true
  } catch {
    return false
  }
}

export function clearBundleState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY)
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function loadBundleState(data: BundleData = bundleData): BundleState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }

    const parsed = JSON.parse(raw) as Partial<StoredPayload>
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      parsed.version !== STORAGE_VERSION ||
      !parsed.state ||
      typeof parsed.state !== 'object'
    ) {
      return null
    }

    const fallback = getInitialState(data)
    const rawState = parsed.state as Partial<BundleState>
    const productMap = new Map(data.products.map((p) => [p.id, p]))
    const validStepIds = new Set<StepId>(data.steps.map((s) => s.id))

    const openStep: StepId | null =
      rawState.openStep === null
        ? null
        : rawState.openStep && validStepIds.has(rawState.openStep)
          ? rawState.openStep
          : fallback.openStep

    const activeVariant: Record<string, string> = { ...fallback.activeVariant }
    if (rawState.activeVariant && typeof rawState.activeVariant === 'object') {
      for (const [productId, variantId] of Object.entries(rawState.activeVariant)) {
        const product = productMap.get(productId)
        if (
          product &&
          typeof variantId === 'string' &&
          product.variants.some((v) => v.id === variantId)
        ) {
          activeVariant[productId] = variantId
        }
      }
    }

    const quantities: Record<string, number> = {}
    if (rawState.quantities && typeof rawState.quantities === 'object') {
      for (const [lineKey, rawQty] of Object.entries(rawState.quantities)) {
        if (typeof rawQty !== 'number' || !Number.isFinite(rawQty)) continue
        const { productId, variantId } = parseLineKey(lineKey)
        const product = productMap.get(productId)
        if (!product || product.category === 'shipping') continue

        if (product.variants.length > 0) {
          if (!variantId || !product.variants.some((v) => v.id === variantId)) {
            continue
          }
        } else if (variantId !== null) {
          continue
        }

        const clamped = clampQuantity(Math.floor(rawQty), product)
        if (clamped > 0) {
          quantities[makeLineKey(productId, variantId)] = clamped
        }
      }
    }

    // Ensure required products (minQty > 0) remain present at least at minQty
    for (const product of data.products) {
      if (product.category === 'shipping' || product.minQty <= 0) continue
      if (product.variants.length === 0) {
        const key = makeLineKey(product.id)
        if ((quantities[key] ?? 0) < product.minQty) {
          quantities[key] = product.minQty
        }
      }
    }

    return {
      quantities,
      activeVariant,
      openStep,
    }
  } catch {
    return null
  }
}
