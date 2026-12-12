import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { BundleProvider } from '../../context/BundleContext'
import { Builder } from '../builder/Builder'
import { ReviewPanel } from './ReviewPanel'

describe('ReviewPanel & Builder integration', () => {
  it('renders seeded totals and keeps card and review steppers in sync', async () => {
    const user = userEvent.setup()

    render(
      <BundleProvider>
        <Builder />
        <ReviewPanel />
      </BundleProvider>,
    )

    expect(screen.getByText('$187.89')).toBeInTheDocument()
    expect(screen.getByText('$238.81')).toBeInTheDocument()
    expect(
      screen.getByText("Congrats! You're saving $50.92 on your security bundle!"),
    ).toBeInTheDocument()

    // Two steppers exist for Wyze Cam v4 White (one on card, one in review)
    const incButtons = screen.getAllByRole('button', {
      name: 'Increase quantity of Wyze Cam v4 White',
    })
    expect(incButtons).toHaveLength(2)

    await user.click(incButtons[0])

    // Total increases by $27.98 -> $215.87
    expect(screen.getByText('$215.87')).toBeInTheDocument()

    // Checkout opens confirmation dialog
    await user.click(screen.getByRole('button', { name: 'Checkout' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
