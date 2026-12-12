import type { ReactNode } from 'react'

export interface AppLayoutProps {
  builder: ReactNode
  review: ReactNode
}

export function AppLayout({ builder, review }: AppLayoutProps) {
  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto w-full max-w-[1226px] px-[15px] py-[20px] md:px-[24px] md:py-[32px] xl:px-[15px] xl:py-[40px]">
        <div className="flex flex-col xl:flex-row xl:items-start gap-[24px] md:gap-[28px] xl:gap-[29px]">
          {builder}
          {review}
        </div>
      </div>
    </main>
  )
}
