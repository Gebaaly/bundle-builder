import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { BundleProvider } from '../../context/BundleContext'
import { bundleData } from '../../utils/calculations'
import { ProductCard } from './ProductCard'

describe('VariantSelector integration', () => {
  it('switches activeVariant without changing other variants quantities', async () => {
    const user = userEvent.setup()
    const camV4 = bundleData.products.find((p) => p.id === 'cam-v4')!

    render(
      <BundleProvider>
        <ProductCard product={camV4} />
      </BundleProvider>,
    )

    const whiteChip = screen.getByRole('button', { name: 'White' })
    const blackChip = screen.getByRole('button', { name: 'Black' })

    expect(whiteChip).toHaveAttribute('aria-pressed', 'true')
    expect(blackChip).toHaveAttribute('aria-pressed', 'false')

    // Increment White from 1 -> 2
    await user.click(screen.getByRole('button', { name: 'Increase quantity of Wyze Cam v4 White' }))
    expect(screen.getByText('2')).toBeInTheDocument()

    // Switch to Black -> stepper shows 0, card stays selected
    await user.click(blackChip)
    expect(blackChip).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('0')).toBeInTheDocument()

    // Switch back to White -> still 2
    await user.click(whiteChip)
    expect(screen.getByText('2')).toBeInTheDocument()
  })
})
