import clsx from 'clsx'
import type { ButtonHTMLAttributes } from 'react'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary'
}

export function Button({
  variant = 'primary',
  className,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={clsx(
        'inline-flex items-center justify-center font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple disabled:opacity-50 disabled:cursor-not-allowed',
        variant === 'primary' &&
          'h-[48px] w-full rounded-[6px] bg-purple text-white text-[16px] font-semibold hover:bg-purple/90',
        variant === 'secondary' &&
          'h-[39px] rounded-[6px] bg-white border border-purple text-purple text-[16px] font-medium hover:bg-purple/5',
        className,
      )}
      {...props}
    />
  )
}
