import { createContext, useContext, useReducer, type Dispatch, type ReactNode } from 'react'
import type { BundleData, BundleState, StepId } from '../types'
import { bundleData, clampQuantity, getInitialState, parseLineKey } from '../utils/calculations'

export type BundleAction =
  | { type: 'SET_OPEN_STEP'; stepId: StepId | null }
  | { type: 'TOGGLE_STEP'; stepId: StepId }
  | { type: 'NEXT_STEP' }
  | { type: 'SELECT_VARIANT'; productId: string; variantId: string }
  | { type: 'INCREMENT_LINE'; lineKey: string }
  | { type: 'DECREMENT_LINE'; lineKey: string }
  | { type: 'SET_LINE_QTY'; lineKey: string; qty: number }
  | { type: 'HYDRATE_STATE'; state: BundleState }
  | { type: 'RESET_STATE' }

export function bundleReducer(
  state: BundleState,
  action: BundleAction,
  data: BundleData = bundleData,
): BundleState {
  switch (action.type) {
    case 'SET_OPEN_STEP':
      return { ...state, openStep: action.stepId }

    case 'TOGGLE_STEP':
      return {
        ...state,
        openStep: state.openStep === action.stepId ? null : action.stepId,
      }

    case 'NEXT_STEP': {
      const currentIndex = data.steps.findIndex((s) => s.id === state.openStep)
      if (currentIndex === -1 || currentIndex >= data.steps.length - 1) {
        return state
      }
      return {
        ...state,
        openStep: data.steps[currentIndex + 1].id,
      }
    }

    case 'SELECT_VARIANT': {
      const product = data.products.find((p) => p.id === action.productId)
      if (!product || !product.variants.some((v) => v.id === action.variantId)) {
        return state
      }
      return {
        ...state,
        activeVariant: {
          ...state.activeVariant,
          [action.productId]: action.variantId,
        },
      }
    }

    case 'INCREMENT_LINE':
    case 'DECREMENT_LINE':
    case 'SET_LINE_QTY': {
      const { productId } = parseLineKey(action.lineKey)
      const product = data.products.find((p) => p.id === productId)
      if (!product || product.category === 'shipping') {
        return state
      }

      const currentQty = state.quantities[action.lineKey] ?? 0
      const targetQty =
        action.type === 'INCREMENT_LINE'
          ? currentQty + 1
          : action.type === 'DECREMENT_LINE'
            ? currentQty - 1
            : action.qty

      const nextQty = clampQuantity(targetQty, product)
      const nextQuantities = { ...state.quantities }

      if (nextQty <= 0) {
        delete nextQuantities[action.lineKey]
      } else {
        nextQuantities[action.lineKey] = nextQty
      }

      return {
        ...state,
        quantities: nextQuantities,
      }
    }

    case 'HYDRATE_STATE':
      return action.state

    case 'RESET_STATE':
      return getInitialState(data)

    default:
      return state
  }
}

interface BundleContextValue {
  state: BundleState
  dispatch: Dispatch<BundleAction>
  data: BundleData
}

const BundleContext = createContext<BundleContextValue | null>(null)

export interface BundleProviderProps {
  children: ReactNode
  initialState?: BundleState
  data?: BundleData
}

export function BundleProvider({
  children,
  initialState,
  data = bundleData,
}: BundleProviderProps) {
  const [state, dispatch] = useReducer(
    (prev: BundleState, action: BundleAction) => bundleReducer(prev, action, data),
    initialState ?? getInitialState(data),
  )

  return (
    <BundleContext.Provider value={{ state, dispatch, data }}>
      {children}
    </BundleContext.Provider>
  )
}

export function useBundle(): BundleContextValue {
  const ctx = useContext(BundleContext)
  if (!ctx) {
    throw new Error('useBundle must be used within a BundleProvider')
  }
  return ctx
}
