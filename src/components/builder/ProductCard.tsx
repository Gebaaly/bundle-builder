import type { Product } from '../../types'

export interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <article className="bg-white rounded-[8px] p-[11px] border border-gray-300">
      <h3 className="text-[15px] font-medium text-obsidian">{product.name}</h3>
    </article>
  )
}
