import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import App from './App'
import { clearBundleState } from './hooks/useLocalStorage'

describe('App', () => {
  beforeEach(() => {
    clearBundleState()
  })

  it('renders the builder and review panel with seeded totals and persists saved state', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<App />)

    expect(screen.getByText('Choose your cameras')).toBeInTheDocument()
    expect(screen.getByText('Your security system')).toBeInTheDocument()
    expect(screen.getByText('$187.89')).toBeInTheDocument()

    // Increment Wyze Cam v4 White and save for later
    const incButtons = screen.getAllByRole('button', {
      name: 'Increase quantity of Wyze Cam v4 White',
    })
    await user.click(incButtons[0])
    expect(screen.getByText('$215.87')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Save my system for later' }))
    expect(screen.getByRole('status')).toHaveTextContent('System saved')

    // Remount and verify persisted total
    unmount()
    render(<App />)
    expect(screen.getByText('$215.87')).toBeInTheDocument()
  })
})
