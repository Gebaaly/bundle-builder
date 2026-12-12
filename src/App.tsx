import { useMemo } from 'react'
import { Builder } from './components/builder/Builder'
import { AppLayout } from './components/layout/AppLayout'
import { ReviewPanel } from './components/review/ReviewPanel'
import { BundleProvider } from './context/BundleContext'
import { loadBundleState } from './hooks/useLocalStorage'
import { bundleData, getInitialState } from './utils/calculations'

function App() {
  const initialState = useMemo(
    () => loadBundleState(bundleData) ?? getInitialState(bundleData),
    [],
  )

  return (
    <BundleProvider initialState={initialState} data={bundleData}>
      <AppLayout builder={<Builder />} review={<ReviewPanel />} />
    </BundleProvider>
  )
}

export default App
