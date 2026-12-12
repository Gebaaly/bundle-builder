import type { Product, StepConfig } from '../../types'
import { Button } from '../common/Button'

export interface StepContentProps {
  panelId: string
  products: Product[]
  nextStepTitle: string | null
  nextButtonTemplate: string
  onNextStep: () => void
  renderProduct: (product: Product) => React.ReactNode
}

export function StepContent({
  panelId,
  products,
  nextStepTitle,
  nextButtonTemplate,
  onNextStep,
  renderProduct,
}: StepContentProps) {
  const isFiveCardLayout = products.length === 5

  return (
    <div id={panelId} className="px-[15px] pb-[20px]">
      <div
        className={
          isFiveCardLayout
            ? 'grid grid-cols-1 md:flex md:flex-wrap xl:grid xl:grid-cols-2 gap-[15px]'
            : 'grid grid-cols-1 md:flex md:flex-wrap xl:grid xl:grid-cols-2 gap-[15px]'
        }
      >
        {products.map((product, index) => {
          const isFifthCentered = isFiveCardLayout && index === 4
          return (
            <div
              key={product.id}
              className={
                isFifthCentered
                  ? 'xl:col-span-2 xl:flex xl:justify-center md:w-[224.6px] xl:w-auto'
                  : 'md:w-[224.6px] xl:w-auto'
              }
            >
              {renderProduct(product)}
            </div>
          )
        })}
      </div>

      {nextStepTitle && (
        <div className="mt-[20px] flex justify-center">
          <Button
            variant="secondary"
            onClick={onNextStep}
            className="w-full sm:w-[242px] md:w-[266px] xl:w-[242px]"
          >
            {nextButtonTemplate.replace('{nextStepTitle}', nextStepTitle)}
          </Button>
        </div>
      )}
    </div>
  )
}

export type { StepConfig }
