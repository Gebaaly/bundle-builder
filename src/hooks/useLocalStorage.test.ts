import { beforeEach, describe, expect, it } from 'vitest'
import { bundleData, getInitialState } from '../utils/calculations'
import {
  clearBundleState,
  loadBundleState,
  saveBundleState,
  STORAGE_KEY,
} from './useLocalStorage'

describe('useLocalStorage persistence', () => {
  beforeEach(() => {
    clearBundleState()
  })

  it('round-trips a valid state', () => {
    const initial = getInitialState(bundleData)
    const modified = {
      ...initial,
      openStep: 'sensors' as const,
      quantities: {
        ...initial.quantities,
        'cam-v4:cam-v4-black': 3,
      },
    }

    expect(saveBundleState(modified)).toBe(true)
    expect(loadBundleState(bundleData)).toEqual(modified)
  })

  it('returns null on corrupt JSON or wrong version', () => {
    window.localStorage.setItem(STORAGE_KEY, '{not-valid-json')
    expect(loadBundleState(bundleData)).toBeNull()

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99, state: {} }))
    expect(loadBundleState(bundleData)).toBeNull()
  })

  it('drops unknown product/variant ids and clamps quantities', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        state: {
          openStep: 'invalid-step',
          activeVariant: {
            'cam-v4': 'nonexistent-variant',
            unknown: 'x',
          },
          quantities: {
            'unknown-product': 5,
            'cam-v4:nonexistent-variant': 2,
            'cam-v4:cam-v4-white': 4,
            'cam-unlimited': 5,
            'sense-hub': 0,
          },
        },
      }),
    )

    const loaded = loadBundleState(bundleData)
    expect(loaded).not.toBeNull()
    expect(loaded?.openStep).toBe('cameras')
    expect(loaded?.activeVariant['cam-v4']).toBe('cam-v4-white')
    expect(loaded?.quantities['unknown-product']).toBeUndefined()
    expect(loaded?.quantities['cam-v4:nonexistent-variant']).toBeUndefined()
    expect(loaded?.quantities['cam-v4:cam-v4-white']).toBe(4)
    expect(loaded?.quantities['cam-unlimited']).toBe(1)
    expect(loaded?.quantities['sense-hub']).toBe(1)
  })
})
