import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { BundleProvider } from '../../context/BundleContext'
import { Accordion } from './Accordion'

describe('Accordion', () => {
  it('renders step 1 open by default with seed counters and advances via Next button', async () => {
    const user = userEvent.setup()
    render(
      <BundleProvider>
        <Accordion />
      </BundleProvider>,
    )

    const step1Button = screen.getByRole('button', { name: /^Choose your cameras/i })
    const step2Button = screen.getByRole('button', { name: /^Choose your plan/i })

    expect(step1Button).toHaveAttribute('aria-expanded', 'true')
    expect(step2Button).toHaveAttribute('aria-expanded', 'false')

    expect(screen.getAllByText('2 selected')).toHaveLength(2)
    expect(screen.getAllByText('1 selected')).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: /Next: Choose your plan/i }))

    expect(step1Button).toHaveAttribute('aria-expanded', 'false')
    expect(step2Button).toHaveAttribute('aria-expanded', 'true')
  })
})
