import { describe, expect, it } from 'vitest'
import { bundleReducer } from '../context/BundleContext'
import {
  bundleData,
  calculateTotals,
  getInitialState,
  getReviewGroups,
  getStepSelectedCount,
  makeLineKey,
} from './calculations'
import { formatPrice, resolveImageUrl } from './formatPrice'

describe('formatPrice', () => {
  it('formats standard USD currency', () => {
    expect(formatPrice(27.98)).toBe('$27.98')
    expect(formatPrice(0)).toBe('$0.00')
  })

  it('uses freeLabel when amount is 0', () => {
    expect(formatPrice(0, { freeLabel: 'FREE' })).toBe('FREE')
  })

  it('appends /mo for monthly plans', () => {
    expect(formatPrice(9.99, { unit: 'month' })).toBe('$9.99/mo')
  })
})

describe('resolveImageUrl', () => {
  it('resolves bundled asset filenames to non-empty URLs and returns null for missing/unknown', () => {
    const knownFiles = [
      bundleData.reviewDefaults.badge.image,
      ...bundleData.products.flatMap((product) => [
        ...(product.image ? [product.image] : []),
        ...product.variants.map((variant) => variant.image),
      ]),
    ]

    for (const filename of knownFiles) {
      const resolved = resolveImageUrl(filename)
      expect(resolved, `Expected ${filename} to resolve`).toBeTruthy()
      expect(typeof resolved).toBe('string')
    }

    expect(resolveImageUrl('unknown-asset.png', 'cameras')).toBeNull()
    expect(resolveImageUrl(null, 'cameras')).toBeNull()
    expect(resolveImageUrl(undefined)).toBeNull()
  })
})

describe('calculations & selectors', () => {
  it('computes exact seed totals, savings, and step counters', () => {
    const initial = getInitialState(bundleData)
    expect(initial.openStep).toBe('cameras')

    const totals = calculateTotals(initial.quantities, bundleData)
    expect(totals).toEqual({
      total: 187.89,
      compareAtTotal: 238.81,
      savings: 50.92,
    })

    expect(getStepSelectedCount(initial.quantities, bundleData, 'cameras')).toBe(2)
    expect(getStepSelectedCount(initial.quantities, bundleData, 'plan')).toBe(1)
    expect(getStepSelectedCount(initial.quantities, bundleData, 'sensors')).toBe(2)
    expect(getStepSelectedCount(initial.quantities, bundleData, 'protection')).toBe(1)
  })

  it('orders review groups and shows variant label only when multiple variants are in cart', () => {
    const initial = getInitialState(bundleData)
    const groups = getReviewGroups(initial.quantities, bundleData)

    expect(groups.map((g) => g.id)).toEqual(['cameras', 'sensors', 'accessories', 'plan'])
    expect(groups[0].items.every((item) => item.showVariantLabel === false)).toBe(true)

    const withTwoVariants = bundleReducer(
      initial,
      { type: 'INCREMENT_LINE', lineKey: makeLineKey('cam-v4', 'cam-v4-black') },
      bundleData,
    )
    const updatedGroups = getReviewGroups(withTwoVariants.quantities, bundleData)
    const camV4Lines = updatedGroups[0].items.filter((i) => i.product.id === 'cam-v4')
    expect(camV4Lines).toHaveLength(2)
    expect(camV4Lines.every((i) => i.showVariantLabel === true)).toBe(true)
  })
})

describe('bundleReducer', () => {
  it('increments, decrements, removes zero entries, and clamps min/max', () => {
    let state = getInitialState(bundleData)

    // Decrement Wyze Cam v4 White from 1 -> 0 (removes key)
    state = bundleReducer(state, {
      type: 'DECREMENT_LINE',
      lineKey: 'cam-v4:cam-v4-white',
    })
    expect(state.quantities['cam-v4:cam-v4-white']).toBeUndefined()

    // Decrement Wyze Sense Hub (minQty=1) stays clamped at 1
    state = bundleReducer(state, { type: 'DECREMENT_LINE', lineKey: 'sense-hub' })
    expect(state.quantities['sense-hub']).toBe(1)

    // Increment Cam Unlimited (maxQty=1) stays clamped at 1
    state = bundleReducer(state, { type: 'INCREMENT_LINE', lineKey: 'cam-unlimited' })
    expect(state.quantities['cam-unlimited']).toBe(1)
  })

  it('keeps variant quantities isolated when switching activeVariant', () => {
    let state = getInitialState(bundleData)
    state = bundleReducer(state, {
      type: 'SET_LINE_QTY',
      lineKey: 'cam-v4:cam-v4-white',
      qty: 2,
    })

    state = bundleReducer(state, {
      type: 'SELECT_VARIANT',
      productId: 'cam-v4',
      variantId: 'cam-v4-black',
    })

    expect(state.activeVariant['cam-v4']).toBe('cam-v4-black')
    expect(state.quantities['cam-v4:cam-v4-white']).toBe(2)
    expect(state.quantities['cam-v4:cam-v4-black']).toBeUndefined()
  })
})
