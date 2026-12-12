import clsx from 'clsx'
import type { CategoryId, ProductVariant } from '../../types'
import { resolveImageUrl } from '../../utils/formatPrice'

export interface VariantSelectorProps {
  productName: string
  category: CategoryId
  variants: ProductVariant[]
  activeVariantId: string | null
  onSelect: (variantId: string) => void
}

export function VariantSelector({
  productName,
  category,
  variants,
  activeVariantId,
  onSelect,
}: VariantSelectorProps) {
  if (variants.length === 0) {
    return null
  }

  return (
    <div
      className="flex flex-wrap items-center gap-[6px] mt-1.5"
      role="group"
      aria-label={`Color options for ${productName}`}
    >
      {variants.map((variant) => {
        const isActive = variant.id === activeVariantId
        const thumbUrl = resolveImageUrl(variant.image, category)

        return (
          <button
            key={variant.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelect(variant.id)}
            className={clsx(
              'inline-flex items-center gap-1 min-w-[65px] h-[26px] px-1.5 rounded-[4px] border text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-purple',
              isActive
                ? 'border-chip-active-border bg-chip-active-bg'
                : 'border-gray-300 bg-white hover:border-gray-400',
            )}
          >
            {thumbUrl ? (
              <img
                src={thumbUrl}
                alt=""
                className="w-[20px] h-[20px] object-contain shrink-0"
              />
            ) : (
              <span
                className="w-[16px] h-[16px] rounded-[3px] border border-gray-300 shrink-0"
                style={{ backgroundColor: variant.swatch }}
                aria-hidden="true"
              />
            )}
            <span className="text-[10px] font-medium text-obsidian leading-none whitespace-nowrap">
              {variant.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
