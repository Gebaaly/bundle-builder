import clsx from 'clsx'

export interface QuantityStepperProps {
  value: number
  min?: number
  max?: number | null
  itemLabel: string
  size?: 'card' | 'review'
  onIncrement: () => void
  onDecrement: () => void
}

export function QuantityStepper({
  value,
  min = 0,
  max = null,
  itemLabel,
  size = 'card',
  onIncrement,
  onDecrement,
}: QuantityStepperProps) {
  const isDecrementDisabled = value <= min
  const isIncrementDisabled = max !== null && value >= max

  return (
    <div
      className={clsx(
        'inline-flex items-center justify-between h-[28px] select-none',
        size === 'card' ? 'w-[80px]' : 'w-[72px]',
      )}
      role="group"
      aria-label={`Quantity for ${itemLabel}`}
    >
      <button
        type="button"
        onClick={onDecrement}
        disabled={isDecrementDisabled}
        aria-label={`Decrease quantity of ${itemLabel}`}
        className="w-[20px] h-[20px] rounded-[4px] bg-gray-200 text-obsidian flex items-center justify-center transition-colors hover:bg-gray-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-purple"
      >
        <svg viewBox="0 0 8 8" className="w-[8px] h-[8px]" aria-hidden="true">
          <path d="M1 4h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </button>

      <span
        className="text-[14px] font-medium text-obsidian tabular-nums text-center min-w-[18px]"
        aria-live="polite"
      >
        {value}
      </span>

      <button
        type="button"
        onClick={onIncrement}
        disabled={isIncrementDisabled}
        aria-label={`Increase quantity of ${itemLabel}`}
        className="w-[20px] h-[20px] rounded-[4px] bg-gray-200 text-obsidian flex items-center justify-center transition-colors hover:bg-gray-300 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-gray-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-purple"
      >
        <svg viewBox="0 0 8 8" className="w-[8px] h-[8px]" aria-hidden="true">
          <path
            d="M4 1v6M1 4h6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  )
}
