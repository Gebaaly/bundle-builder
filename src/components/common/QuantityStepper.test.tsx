import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { QuantityStepper } from './QuantityStepper'

describe('QuantityStepper', () => {
  it('calls increment/decrement handlers and disables buttons at min/max', async () => {
    const user = userEvent.setup()
    const onIncrement = vi.fn()
    const onDecrement = vi.fn()

    const { rerender } = render(
      <QuantityStepper
        value={1}
        min={1}
        max={1}
        itemLabel="Wyze Sense Hub"
        onIncrement={onIncrement}
        onDecrement={onDecrement}
      />,
    )

    const decBtn = screen.getByRole('button', { name: 'Decrease quantity of Wyze Sense Hub' })
    const incBtn = screen.getByRole('button', { name: 'Increase quantity of Wyze Sense Hub' })

    expect(decBtn).toBeDisabled()
    expect(incBtn).toBeDisabled()

    rerender(
      <QuantityStepper
        value={2}
        min={0}
        max={5}
        itemLabel="Wyze Cam v4"
        onIncrement={onIncrement}
        onDecrement={onDecrement}
      />,
    )

    const dec2 = screen.getByRole('button', { name: 'Decrease quantity of Wyze Cam v4' })
    const inc2 = screen.getByRole('button', { name: 'Increase quantity of Wyze Cam v4' })

    expect(dec2).toBeEnabled()
    expect(inc2).toBeEnabled()

    await user.click(inc2)
    await user.click(dec2)
    expect(onIncrement).toHaveBeenCalledTimes(1)
    expect(onDecrement).toHaveBeenCalledTimes(1)
  })
})
