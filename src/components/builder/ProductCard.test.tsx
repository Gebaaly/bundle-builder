import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BundleProvider } from '../../context/BundleContext'
import { bundleData } from '../../utils/calculations'
import { ProductCard } from './ProductCard'

describe('ProductCard', () => {
  it('renders discount badge, Learn More link, card prices, and selected border when qty > 0', () => {
    const camV4 = bundleData.products.find((p) => p.id === 'cam-v4')!
    const batteryPro = bundleData.products.find((p) => p.id === 'cam-battery-pro')!

    const { container } = render(
      <BundleProvider>
        <ProductCard product={camV4} />
        <ProductCard product={batteryPro} />
      </BundleProvider>,
    )

    expect(screen.getByText('Save 22%')).toBeInTheDocument()
    expect(screen.getByText('$35.98')).toBeInTheDocument()
    expect(screen.getByText('$27.98')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Learn more about Wyze Cam v4' })).toBeInTheDocument()

    const articles = container.querySelectorAll('article')
    expect(articles[0]).toHaveClass('border-purple')
    expect(articles[1]).not.toHaveClass('border-purple')
  })
})
