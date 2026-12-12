import type { StepIconName } from '../../types'

interface IconProps {
  className?: string
}

export function CameraIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="4" width="22" height="17" rx="3" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="14" cy="12.5" r="4" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="14" cy="12.5" r="1.4" fill="currentColor" />
      <path d="M9 24h10M14 21v3" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  )
}

export function ShieldIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14 3.5 5.5 6.8v6.7c0 5.4 3.6 10.1 8.5 11.5 4.9-1.4 8.5-6.1 8.5-11.5V6.8L14 3.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 11.5v4.2c0 1.4 1.6 2.5 3.5 2.5s3.5-1.1 3.5-2.5v-4.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function SensorIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="7.5" y="4" width="13" height="13" rx="3" stroke="currentColor" strokeWidth="1.75" />
      <circle cx="14" cy="10.5" r="2.2" fill="currentColor" />
      <path
        d="M8.5 20.5c3.2 2.4 7.8 2.4 11 0M5.5 23.5c4.9 3.4 12.1 3.4 17 0"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function GridIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="4" y="4" width="20" height="20" rx="3.5" stroke="currentColor" strokeWidth="1.75" />
      {[9, 14, 19].map((cx) =>
        [9, 14, 19].map((cy) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="1.3" fill="currentColor" />
        )),
      )}
    </svg>
  )
}

export function ChevronIcon({
  direction = 'down',
  className = 'w-3 h-3',
}: IconProps & { direction?: 'up' | 'down' }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      className={`${className} transition-transform duration-150 ${direction === 'up' ? 'rotate-180' : ''}`}
      aria-hidden="true"
    >
      <path
        d="M2.5 4.25 6 7.75l3.5-3.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function ShippingTruckIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M2 6h12v9H2V6Zm12 3h4.5L22 12.5V15h-8V9Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <circle cx="6.5" cy="17.5" r="1.8" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.5" cy="17.5" r="1.8" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}

export function StepIcon({
  name,
  className,
}: {
  name: StepIconName
  className?: string
}) {
  switch (name) {
    case 'camera':
      return <CameraIcon className={className} />
    case 'shield':
      return <ShieldIcon className={className} />
    case 'sensor':
      return <SensorIcon className={className} />
    case 'grid':
      return <GridIcon className={className} />
  }
}
