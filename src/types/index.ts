export type StepId = 'cameras' | 'plan' | 'sensors' | 'protection'

export type CategoryId = 'cameras' | 'sensors' | 'accessories' | 'plan' | 'shipping'

export type ReviewGroupId = 'cameras' | 'sensors' | 'accessories' | 'plan'

export type StepIconName = 'camera' | 'shield' | 'sensor' | 'grid'

export interface ProductVariant {
  id: string
  label: string
  swatch: string
  image: string
}

export interface Product {
  id: string
  name: string
  description: string | null
  learnMoreUrl: string | null
  price: number
  compareAtPrice: number | null
  cardPrice?: number
  cardCompareAtPrice?: number
  priceUnit?: string
  discountLabel: string | null
  currency: string
  minQty: number
  maxQty: number | null
  defaultQty: number
  category: CategoryId
  required: boolean
  image: string | null
  variants: ProductVariant[]
}

export interface StepConfig {
  id: StepId
  number: number
  label: string
  title: string
  icon: StepIconName
  expandedByDefault?: boolean
}

export interface ReviewDefaults {
  groupOrder: ReviewGroupId[]
  groupLabels: Record<ReviewGroupId, string>
  heading: string
  subheading: string
  returnsTitle: string
  returnsBody: string
  monthlyPillTemplate: string
  monthlyPillValue: number
  savingsTemplate: string
  checkoutLabel: string
  saveLaterLabel: string
  nextButtonTemplate: string
  shipping: {
    productId: string
    price: number
    compareAtPrice: number
  }
  plan: {
    productId: string
    price: number
    compareAtPrice: number
    unit: string
  }
  badge: {
    label: string
    image: string
    imageSize: number[]
  }
}

export interface BundleData {
  steps: StepConfig[]
  products: Product[]
  reviewDefaults: ReviewDefaults
}

export interface BundleState {
  quantities: Record<string, number>
  activeVariant: Record<string, string>
  openStep: StepId | null
}

export interface ReviewLineItem {
  lineKey: string
  product: Product
  variant: ProductVariant | null
  showVariantLabel: boolean
  qty: number
  unitPrice: number
  unitCompareAt: number | null
  linePrice: number
  lineCompareAt: number | null
}

export interface ReviewGroup {
  id: ReviewGroupId
  label: string
  items: ReviewLineItem[]
}

export interface BundleTotals {
  total: number
  compareAtTotal: number
  savings: number
}
