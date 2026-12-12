import type { BundleTotals, ReviewDefaults } from '../../types'
import { formatPrice, resolveImageUrl } from '../../utils/formatPrice'
import { Button } from '../common/Button'

export interface OrderSummaryProps {
  totals: BundleTotals
  reviewDefaults: ReviewDefaults
  isCartEmpty: boolean
  onCheckout: () => void
  onSaveForLater: () => void
}

export function OrderSummary({
  totals,
  reviewDefaults,
  isCartEmpty,
  onCheckout,
  onSaveForLater,
}: OrderSummaryProps) {
  const badgeUrl = resolveImageUrl(reviewDefaults.badge.image)
  const monthlyPillText = reviewDefaults.monthlyPillTemplate.replace(
    '${monthly}',
    () => `$${reviewDefaults.monthlyPillValue.toFixed(2)}`,
  )
  const savingsText = reviewDefaults.savingsTemplate.replace(
    '${saved}',
    () => `$${totals.savings.toFixed(2)}`,
  )

  return (
    <div className="pt-4 mt-2 border-t border-gray-300">
      <div className="flex items-center md:items-start xl:items-center justify-between gap-4">
        {badgeUrl && (
          <img
            src={badgeUrl}
            alt={reviewDefaults.badge.label}
            className="w-[78px] h-[78px] md:w-[131px] md:h-[131px] xl:w-[78px] xl:h-[78px] object-contain shrink-0"
          />
        )}

        <div className="flex-1 min-w-0 flex flex-col items-end md:items-start xl:items-end gap-2">
          {/* Tablet-only guarantee copy next to large badge */}
          <div className="hidden md:block xl:hidden text-left mb-1">
            <p className="text-[15px] font-bold text-obsidian leading-snug">
              {reviewDefaults.returnsTitle}
            </p>
            <p className="text-[13px] text-gray-700 leading-snug mt-0.5">
              {reviewDefaults.returnsBody}
            </p>
          </div>

          <div className="w-full flex flex-col items-end md:flex-row md:items-center md:justify-between xl:flex-col xl:items-end gap-1.5">
            <span className="inline-block bg-purple text-white text-[11px] font-medium px-2.5 py-[3px] rounded-[4px] leading-none">
              {monthlyPillText}
            </span>

            <div className="flex items-baseline gap-2">
              {totals.savings > 0 && (
                <span className="text-[16px] text-gray-600 line-through tabular-nums">
                  {formatPrice(totals.compareAtTotal)}
                </span>
              )}
              <span className="text-[28px] font-bold text-purple leading-none tabular-nums">
                {formatPrice(totals.total)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {totals.savings > 0 && (
        <p className="mt-3 text-center text-[12px] font-medium text-savings-green">
          {savingsText}
        </p>
      )}

      <div className="mt-3">
        <Button
          variant="primary"
          disabled={isCartEmpty}
          onClick={onCheckout}
        >
          {reviewDefaults.checkoutLabel}
        </Button>
      </div>

      <div className="mt-2.5 text-center">
        <button
          type="button"
          onClick={onSaveForLater}
          className="text-[14px] italic underline text-gray-700 hover:text-obsidian focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple"
        >
          {reviewDefaults.saveLaterLabel}
        </button>
      </div>
    </div>
  )
}
