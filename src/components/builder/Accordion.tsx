import clsx from 'clsx'
import { useBundle } from '../../context/BundleContext'
import { getProductsForStep, getStepSelectedCount } from '../../utils/calculations'
import { ProductCard } from './ProductCard'
import { StepContent } from './StepContent'
import { StepHeader } from './StepHeader'

export function Accordion() {
  const { state, dispatch, data } = useBundle()

  return (
    <div className="flex flex-col">
      {data.steps.map((step, index) => {
        const isOpen = state.openStep === step.id
        const selectedCount = getStepSelectedCount(state.quantities, data, step.id)
        const products = getProductsForStep(data, step.id)
        const nextStep = data.steps[index + 1] ?? null
        const panelId = `step-panel-${step.id}`

        return (
          <section
            key={step.id}
            aria-label={step.title}
            className={clsx(
              isOpen
                ? 'bg-panel rounded-[8px]'
                : 'bg-white border-b border-gray-400',
            )}
          >
            <StepHeader
              step={step}
              isOpen={isOpen}
              selectedCount={selectedCount}
              panelId={panelId}
              onToggle={() => dispatch({ type: 'TOGGLE_STEP', stepId: step.id })}
            />
            {isOpen && (
              <StepContent
                panelId={panelId}
                products={products}
                nextStepTitle={nextStep ? nextStep.title : null}
                nextButtonTemplate={data.reviewDefaults.nextButtonTemplate}
                onNextStep={() => dispatch({ type: 'NEXT_STEP' })}
                renderProduct={(product) => <ProductCard product={product} />}
              />
            )}
          </section>
        )
      })}
    </div>
  )
}
