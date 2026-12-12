import { useEffect, useState } from 'react'
import { useBundle } from '../../context/BundleContext'
import { saveBundleState } from '../../hooks/useLocalStorage'
import { calculateTotals, getReviewGroups } from '../../utils/calculations'
import { formatPrice } from '../../utils/formatPrice'
import { Button } from '../common/Button'
import { ShippingTruckIcon } from '../common/Icon'
import { OrderSummary } from './OrderSummary'
import { ReviewItem } from './ReviewItem'

export interface ReviewPanelProps {
  onSaveForLater?: () => void
}

export function ReviewPanel({ onSaveForLater }: ReviewPanelProps) {
  const { state, dispatch, data } = useBundle()
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)
  const [showSavedToast, setShowSavedToast] = useState(false)

  useEffect(() => {
    if (!showSavedToast) return
    const timer = window.setTimeout(() => setShowSavedToast(false), 2500)
    return () => window.clearTimeout(timer)
  }, [showSavedToast])

  function handleSaveForLater() {
    saveBundleState(state)
    setShowSavedToast(true)
    onSaveForLater?.()
  }

  const groups = getReviewGroups(state.quantities, data)
  const totals = calculateTotals(state.quantities, data)
  const isCartEmpty = groups.length === 0

  const shippingProduct = data.products.find(
    (p) => p.id === data.reviewDefaults.shipping.productId,
  )

  return (
    <aside
      aria-label="Order review"
      className="w-full xl:w-[399px] shrink-0 bg-panel rounded-[8px] p-[15px] md:p-[24px] xl:p-[15px]"
    >
      <div className="md:grid md:grid-cols-2 md:gap-8 xl:block">
        <div>
          <span className="block text-[11px] xl:text-[12px] font-medium uppercase tracking-[0.06em] text-gray-600">
            Review
          </span>
          <h2 className="mt-1 text-[22px] md:text-[24px] xl:text-[22px] font-medium text-obsidian leading-tight">
            {data.reviewDefaults.heading}
          </h2>
          <p className="mt-1.5 text-[14px] leading-[1.4] text-gray-700">
            {data.reviewDefaults.subheading}
          </p>

          <div className="mt-3 divide-y divide-gray-300">
            {groups.length === 0 ? (
              <p className="py-6 text-center text-[14px] text-gray-600">
                Your bundle is currently empty. Select items from the steps to get started.
              </p>
            ) : (
              groups.map((group) => (
                <div key={group.id} className="py-2.5">
                  <h3 className="text-[11px] font-medium uppercase tracking-[0.05em] text-gray-500 mb-1">
                    {group.id === 'plan' ? (
                      <>
                        <span className="md:hidden">HOME MONITORING PLAN</span>
                        <span className="hidden md:inline">{group.label}</span>
                      </>
                    ) : (
                      group.label
                    )}
                  </h3>
                  <div className="divide-y divide-gray-300/60">
                    {group.items.map((item) => (
                      <ReviewItem
                        key={item.lineKey}
                        item={item}
                        onIncrement={(lineKey) =>
                          dispatch({ type: 'INCREMENT_LINE', lineKey })
                        }
                        onDecrement={(lineKey) =>
                          dispatch({ type: 'DECREMENT_LINE', lineKey })
                        }
                      />
                    ))}
                  </div>
                </div>
              ))
            )}

            {/* Shipping row */}
            {shippingProduct && (
              <div className="py-3 flex items-center gap-2.5">
                <div className="w-[41px] h-[41px] rounded-[6px] bg-white flex items-center justify-center shrink-0">
                  <ShippingTruckIcon className="w-5 h-5 text-savings-green" />
                </div>
                <span className="flex-1 text-[14px] text-obsidian">
                  {shippingProduct.name}
                </span>
                <div className="shrink-0 flex flex-col md:flex-row md:items-baseline md:gap-1.5 xl:flex-col xl:gap-0 items-end text-right leading-tight">
                  <span className="text-[13px] text-gray-600 line-through tabular-nums">
                    {formatPrice(data.reviewDefaults.shipping.compareAtPrice)}
                  </span>
                  <span className="text-[14px] font-bold text-purple">
                    {shippingProduct.discountLabel ?? 'FREE'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="xl:mt-0">
          <OrderSummary
            totals={totals}
            reviewDefaults={data.reviewDefaults}
            isCartEmpty={isCartEmpty}
            onCheckout={() => setIsCheckoutOpen(true)}
            onSaveForLater={handleSaveForLater}
          />
          {showSavedToast && (
            <div
              role="status"
              aria-live="polite"
              className="mt-2 rounded-[6px] bg-obsidian px-3 py-2 text-center text-[13px] font-medium text-white"
            >
              System saved
            </div>
          )}
        </div>
      </div>

      {isCheckoutOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="checkout-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/50 p-4"
        >
          <div className="w-full max-w-md rounded-[8px] bg-white p-6 shadow-xl">
            <h3
              id="checkout-dialog-title"
              className="text-[20px] font-semibold text-obsidian"
            >
              System Ready for Checkout
            </h3>
            <p className="mt-2 text-[14px] text-gray-700">
              Your custom security bundle totals{' '}
              <span className="font-bold text-purple">{formatPrice(totals.total)}</span>
              {totals.savings > 0 && (
                <>
                  {' '}
                  (saving{' '}
                  <span className="font-semibold text-savings-green">
                    {formatPrice(totals.savings)}
                  </span>
                  )
                </>
              )}
              . This prototype ends before payment processing.
            </p>
            <div className="mt-5 flex justify-end">
              <Button
                variant="primary"
                onClick={() => setIsCheckoutOpen(false)}
                className="w-auto px-6 h-[40px]"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
