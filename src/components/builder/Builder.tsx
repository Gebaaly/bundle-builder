import { Accordion } from './Accordion'

export function Builder() {
  return (
    <div className="w-full xl:w-[768px] shrink-0">
      <h1 className="md:hidden text-[28px] font-bold text-obsidian mb-4">
        Let&apos;s get started!
      </h1>
      <Accordion />
    </div>
  )
}
