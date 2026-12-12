import type { StepConfig } from '../../types'
import { ChevronIcon, StepIcon } from '../common/Icon'

export interface StepHeaderProps {
  step: StepConfig
  isOpen: boolean
  selectedCount: number
  panelId: string
  onToggle: () => void
}

export function StepHeader({
  step,
  isOpen,
  selectedCount,
  panelId,
  onToggle,
}: StepHeaderProps) {
  return (
    <div>
      <div className="pl-[15px] pt-[12px] pb-[4px] border-b border-gray-400">
        <span className="text-[11px] xl:text-[12px] font-medium uppercase tracking-[0.06em] text-gray-600">
          {step.label}
        </span>
      </div>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={onToggle}
        className="w-full px-[15px] pt-[20px] pb-[16px] flex items-center justify-between gap-3 text-left rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple"
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <StepIcon
            name={step.icon}
            className="shrink-0 w-5 h-5 md:w-[30px] md:h-[30px] xl:w-[26px] xl:h-[26px] text-obsidian"
          />
          <span className="text-[17px] md:text-[24px] xl:text-[22px] font-medium text-obsidian leading-tight truncate">
            {step.title}
          </span>
        </span>
        <span className="shrink-0 flex items-center gap-2 text-purple">
          {selectedCount > 0 && (
            <span className="text-[12px] md:text-[13px] font-medium">
              {selectedCount} selected
            </span>
          )}
          <ChevronIcon direction={isOpen ? 'up' : 'down'} className="w-3 h-3" />
        </span>
      </button>
    </div>
  )
}
