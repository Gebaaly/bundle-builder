import clsx from 'clsx'
import { useBundle } from '../../context/BundleContext'
import type { Product } from '../../types'
import { getProductTotalQty, makeLineKey } from '../../utils/calculations'
import { formatPrice, resolveImageUrl } from '../../utils/formatPrice'
import { QuantityStepper } from '../common/QuantityStepper'
import { VariantSelector } from './VariantSelector'

export interface ProductCardProps {
  product: Product
}

function DiscountBadge({ label }: { label: string }) {
  return (
    <span className="absolute top-0 left-0 z-10 inline-flex items-center justify-center rounded-full bg-purple px-2.5 py-[2px] text-[11px] font-medium leading-[15px] text-white">
      {label}
    </span>
  )
}

function PriceBlock({
  price,
  compareAtPrice,
  unit,
  freeLabel,
}: {
  price: number
  compareAtPrice: number | null
  unit?: string
  freeLabel?: string | null
}) {
  const activeFormatted = formatPrice(price, { freeLabel: freeLabel ?? 'FREE', unit })
  const compareFormatted =
    compareAtPrice !== null ? formatPrice(compareAtPrice, { unit }) : null

  return (
    <div className="flex flex-col md:flex-row md:items-baseline md:gap-1.5 xl:flex-col xl:gap-0 items-end text-right leading-tight">
      {compareFormatted && (
        <span className="text-[13px] text-discount-red line-through tabular-nums">
          {compareFormatted}
        </span>
      )}
      <span className="text-[15px] font-medium text-gray-700 tabular-nums">
        {activeFormatted}
      </span>
    </div>
  )
}

export function ProductCard({ product }: ProductCardProps) {
  const { state, dispatch } = useBundle()

  const activeVariantId =
    product.variants.length > 0
      ? state.activeVariant[product.id] ?? product.variants[0].id
      : null

  const activeVariant = activeVariantId
    ? product.variants.find((v) => v.id === activeVariantId) ?? product.variants[0]
    : null

  const lineKey = makeLineKey(product.id, activeVariantId)
  const activeQty = state.quantities[lineKey] ?? 0
  const totalProductQty = getProductTotalQty(state.quantities, product.id)
  const isSelected = totalProductQty > 0

  const imageFilename = activeVariant?.image ?? product.image
  const imageUrl = resolveImageUrl(imageFilename, product.category)

  const displayPrice = product.cardPrice ?? product.price
  const displayCompareAt = product.cardCompareAtPrice ?? product.compareAtPrice

  return (
    <article
      className={clsx(
        'bg-white rounded-[8px] flex flex-row md:flex-col xl:flex-row gap-[14px] md:gap-[10px] xl:gap-[19px] h-full transition-colors',
        'w-full md:w-[224.6px] md:min-h-[331px] xl:w-[361.5px] xl:min-h-[164px]',
        isSelected
          ? 'border-2 border-purple p-[10px]'
          : 'border border-gray-300 p-[11px]',
      )}
    >
      {/* Image + optional discount badge */}
      <div className="relative shrink-0 w-[80px] sm:w-[101px] h-[120px] sm:h-[137px] md:w-full md:h-[140px] xl:w-[101px] xl:h-[137px] flex items-center justify-center">
        {product.discountLabel && <DiscountBadge label={product.discountLabel} />}
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={activeVariant ? `${product.name} (${activeVariant.label})` : product.name}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <div className="w-full h-full rounded-[6px] bg-gray-200" aria-hidden="true" />
        )}
      </div>

      {/* Details column */}
      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
        <div>
          <h3 className="text-[15px] md:text-[16px] xl:text-[15px] font-medium text-obsidian leading-[18px]">
            {product.name}
          </h3>
          {product.description && (
            <p className="mt-1 text-[12px] leading-[16px] text-gray-700">
              {product.description}
              <a
                href={product.learnMoreUrl ?? `#learn-more-${product.id}`}
                onClick={(e) => {
                  if (!product.learnMoreUrl) e.preventDefault()
                }}
                aria-label={`Learn more about ${product.name}`}
                className="ml-1 underline text-link-blue hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-purple"
              >
                Learn More
              </a>
            </p>
          )}
          <VariantSelector
            productName={product.name}
            category={product.category}
            variants={product.variants}
            activeVariantId={activeVariantId}
            onSelect={(variantId) =>
              dispatch({
                type: 'SELECT_VARIANT',
                productId: product.id,
                variantId,
              })
            }
          />
        </div>

        <div className="flex items-end justify-between gap-2 pt-1 mt-auto">
          <QuantityStepper
            value={activeQty}
            min={product.minQty}
            max={product.maxQty}
            itemLabel={activeVariant ? `${product.name} ${activeVariant.label}` : product.name}
            size="card"
            onIncrement={() => dispatch({ type: 'INCREMENT_LINE', lineKey })}
            onDecrement={() => dispatch({ type: 'DECREMENT_LINE', lineKey })}
          />
          <PriceBlock
            price={displayPrice}
            compareAtPrice={displayCompareAt}
            unit={product.priceUnit}
            freeLabel={product.discountLabel}
          />
        </div>
      </div>
    </article>
  )
}
