import type { ReviewLineItem } from '../../types'
import { formatPrice, resolveImageUrl } from '../../utils/formatPrice'
import { ShieldIcon } from '../common/Icon'
import { QuantityStepper } from '../common/QuantityStepper'

export interface ReviewItemProps {
  item: ReviewLineItem
  onIncrement: (lineKey: string) => void
  onDecrement: (lineKey: string) => void
}

export function ReviewItem({ item, onIncrement, onDecrement }: ReviewItemProps) {
  const {
    lineKey,
    product,
    variant,
    showVariantLabel,
    qty,
    linePrice,
    lineCompareAt,
  } = item

  const isPlan = product.category === 'plan'
  const showStepper = product.maxQty === null || product.maxQty > 1
  const imageUrl = resolveImageUrl(variant?.image ?? product.image, product.category)

  const activePriceText = formatPrice(linePrice, {
    freeLabel: product.discountLabel ?? 'FREE',
    unit: product.priceUnit,
  })
  const compareAtText =
    lineCompareAt !== null && lineCompareAt > linePrice
      ? formatPrice(lineCompareAt, { unit: product.priceUnit })
      : null

  const itemLabel = variant ? `${product.name} ${variant.label}` : product.name

  return (
    <div className="flex items-center gap-2.5 py-2">
      {isPlan ? (
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          <ShieldIcon className="w-5 h-5 text-purple shrink-0" />
          <span className="text-[14px] font-bold leading-tight truncate">
            {product.name === 'Cam Unlimited' ? (
              <>
                <span className="text-obsidian">Cam </span>
                <span className="text-purple">Unlimited</span>
              </>
            ) : (
              <span className="text-obsidian">{product.name}</span>
            )}
          </span>
        </div>
      ) : (
        <>
          <div className="w-[41px] h-[41px] rounded-[6px] bg-white flex items-center justify-center p-1 shrink-0">
            {imageUrl && (
              <img
                src={imageUrl}
                alt={itemLabel}
                className="max-w-full max-h-full object-contain"
              />
            )}
          </div>
          <div className="flex-1 min-w-0 text-[14px] text-obsidian leading-[1.25]">
            <span className="line-clamp-2">
              {product.name}
              {showVariantLabel && variant ? ` (${variant.label})` : ''}
            </span>
          </div>
        </>
      )}

      {showStepper && (
        <div className="shrink-0">
          <QuantityStepper
            value={qty}
            min={product.minQty}
            max={product.maxQty}
            itemLabel={itemLabel}
            size="review"
            onIncrement={() => onIncrement(lineKey)}
            onDecrement={() => onDecrement(lineKey)}
          />
        </div>
      )}

      <div className="shrink-0 flex flex-col md:flex-row md:items-baseline md:gap-1.5 xl:flex-col xl:gap-0 items-end text-right leading-tight min-w-[54px]">
        {compareAtText && (
          <span className="text-[13px] text-gray-600 line-through tabular-nums">
            {compareAtText}
          </span>
        )}
        <span className="text-[14px] font-bold text-purple tabular-nums">
          {activePriceText}
        </span>
      </div>
    </div>
  )
}
