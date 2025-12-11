import React, { useState } from 'react';
import { Calculator, Factory, Box, Package } from 'lucide-react';
import { DimensionInputs } from './components/DimensionInputs';
import { MaterialSelector } from './components/MaterialSelector';
import { ProcessSelector } from './components/ProcessSelector';
import { GeometryInputComponent } from './components/GeometryInput';
import { NestingInputs } from './components/NestingInputs';
import { ResultsDisplay } from './components/ResultsDisplay';
import { ProfileInputs } from './components/ProfileInputs';
import { ImportTable } from './components/ImportTable';
import { LaserImportTable } from './components/LaserImportTable';
import { ElementsTable } from './components/ElementsTable';
import { SLTable } from './components/SLTable';
import { useCalculator } from './hooks/useCalculator';

type TabType = 'calculator' | 'elementai' | 'sl';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('calculator');
  const [punchingSubTab, setPunchingSubTab] = useState<'calculator' | 'batch'>(
    'calculator'
  );
  const [laserSubTab, setLaserSubTab] = useState<'calculator' | 'batch'>(
    'calculator'
  );
  const {
    materials,
    processTypes,
    selectedMaterial,
    selectedProcess,
    dimensions,
    geometry,
    bendingParameters,
    weldingParameters,
    paintingParameters,
    paintColors,
    nestingParameters,
    calculation,
    setSelectedMaterial,
    setSelectedProcess,
    updateDimension,
    updateGeometry,
    updateBendingParameter,
    updatePaintingParameter,
    updateWeldingParameter,
    updateNestingParameter,
    // HAAS helpers returned by the hook
    setHaasEnabled,
    updateGeometryField,
    // Profile (AC) helpers returned by the hook
    profileParameters,
    updateProfileField,
    updateHole,
    addHole,
    removeHole,
    // Sheet material for laser
    selectedSheetMaterial,
    setSelectedSheetMaterial,
    // Clear function
    clearCurrentProcess,
  } = useCalculator();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 mb-6">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-1.5 rounded-lg">
                <Factory className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900">
                  Metal Production Calculator
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-2 text-gray-600">
              <Calculator className="w-5 h-5" />
              <span className="text-sm font-medium">Production Estimator</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6">
        {/* Tab Navigation */}
        <div className="mb-4">
          <div className="flex space-x-1 border-b border-gray-200">
            <button
              onClick={() => setActiveTab('calculator')}
              className={`flex items-center gap-2 px-4 py-2 rounded-t-lg border-b-2 transition-all duration-200 ${
                activeTab === 'calculator'
                  ? 'bg-white border-blue-500 text-blue-600 font-medium'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Calculator className="w-4 h-4" />
              Calculator
            </button>
            <button
              onClick={() => setActiveTab('elementai')}
              className={`flex items-center gap-2 px-4 py-2 rounded-t-lg border-b-2 transition-all duration-200 ${
                activeTab === 'elementai'
                  ? 'bg-white border-blue-500 text-blue-600 font-medium'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Package className="w-4 h-4" />
              Elementai
            </button>
            <button
              onClick={() => setActiveTab('sl')}
              className={`flex items-center gap-2 px-4 py-2 rounded-t-lg border-b-2 transition-all duration-200 ${
                activeTab === 'sl'
                  ? 'bg-white border-blue-500 text-blue-600 font-medium'
                  : 'bg-gray-100 border-transparent text-gray-600 hover:bg-gray-200'
              }`}
            >
              <Package className="w-4 h-4" />
              SL
            </button>
          </div>
        </div>

        {/* Calculator Tab */}
        {activeTab === 'calculator' && (
          <>
            {/* Process Selection at Top */}
            <div className="mb-4">
              <div className="flex space-x-1">
                {processTypes.map((process) => (
                  <button
                    key={process.id}
                    onClick={() => setSelectedProcess(process)}
                    className={`px-4 py-2 rounded-t-lg border-b-2 transition-all duration-200 ${
                      selectedProcess.id === process.id
                        ? 'bg-white border-blue-500 text-blue-600 font-medium'
                        : 'bg-gray-100 border-transparent text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {process.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Punching Sub-tabs */}
            {selectedProcess.id === 'amada-punching' && (
              <div className="mb-4">
                <div className="flex space-x-1 border-b border-gray-200">
                  <button
                    onClick={() => setPunchingSubTab('calculator')}
                    className={`px-4 py-2 rounded-t-lg border-b-2 transition-all duration-200 ${
                      punchingSubTab === 'calculator'
                        ? 'bg-white border-green-500 text-green-600 font-medium'
                        : 'bg-gray-100 border-transparent text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Calculator className="w-4 h-4 inline mr-2" />
                    Calculator
                  </button>
                  <button
                    onClick={() => setPunchingSubTab('batch')}
                    className={`px-4 py-2 rounded-t-lg border-b-2 transition-all duration-200 ${
                      punchingSubTab === 'batch'
                        ? 'bg-white border-green-500 text-green-600 font-medium'
                        : 'bg-gray-100 border-transparent text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Box className="w-4 h-4 inline mr-2" />
                    Batch Import
                  </button>
                </div>
              </div>
            )}

            {/* Laser Sub-tabs */}
            {selectedProcess.id === 'ensis-laser' && (
              <div className="mb-4">
                <div className="flex space-x-1 border-b border-gray-200">
                  <button
                    onClick={() => setLaserSubTab('calculator')}
                    className={`px-4 py-2 rounded-t-lg border-b-2 transition-all duration-200 ${
                      laserSubTab === 'calculator'
                        ? 'bg-white border-green-500 text-green-600 font-medium'
                        : 'bg-gray-100 border-transparent text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Calculator className="w-4 h-4 inline mr-2" />
                    Calculator
                  </button>
                  <button
                    onClick={() => setLaserSubTab('batch')}
                    className={`px-4 py-2 rounded-t-lg border-b-2 transition-all duration-200 ${
                      laserSubTab === 'batch'
                        ? 'bg-white border-green-500 text-green-600 font-medium'
                        : 'bg-gray-100 border-transparent text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Box className="w-4 h-4 inline mr-2" />
                    Batch Import
                  </button>
                </div>
              </div>
            )}

            {/* Show Batch Import for Punching - Keep mounted to preserve state */}
            <div
              className={
                selectedProcess.id === 'amada-punching' &&
                punchingSubTab === 'batch'
                  ? 'mt-4 mb-8'
                  : 'hidden'
              }
            >
              <ImportTable />
            </div>

            {/* Show Batch Import for Laser - Keep mounted to preserve state */}
            <div
              className={
                selectedProcess.id === 'ensis-laser' && laserSubTab === 'batch'
                  ? 'mt-4 mb-8'
                  : 'hidden'
              }
            >
              <LaserImportTable />
            </div>

            {/* Show Calculator */}
            <div
              className={
                (selectedProcess.id === 'amada-punching' &&
                  punchingSubTab === 'batch') ||
                (selectedProcess.id === 'ensis-laser' &&
                  laserSubTab === 'batch')
                  ? 'hidden'
                  : 'grid grid-cols-1 lg:grid-cols-4 gap-4'
              }
            >
              {/* Left Column - Inputs (3 columns) */}
              <div className="lg:col-span-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Dimensions OR ProfileInputs (AC) */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
                    {selectedProcess.id === 'ac-profile' ? (
                      <ProfileInputs
                        profileParameters={profileParameters}
                        onUpdateField={updateProfileField}
                        onUpdateHole={updateHole}
                        onAddHole={addHole}
                        onRemoveHole={removeHole}
                        onClear={clearCurrentProcess}
                      />
                    ) : (
                      <DimensionInputs
                        dimensions={dimensions}
                        bendingParameters={bendingParameters}
                        weldingParameters={weldingParameters}
                        paintingParameters={paintingParameters}
                        paintColors={paintColors}
                        selectedProcessId={selectedProcess.id}
                        selectedMaterialId={selectedMaterial.id}
                        selectedSheetMaterial={selectedSheetMaterial}
                        onUpdate={updateDimension}
                        onUpdateBending={updateBendingParameter}
                        onUpdateWelding={updateWeldingParameter}
                        onUpdatePainting={updatePaintingParameter}
                        onSelectSheetMaterial={setSelectedSheetMaterial}
                        /* HAAS wiring */
                        geometry={geometry}
                        setHaasEnabled={setHaasEnabled}
                        updateGeometryField={updateGeometryField}
                        /* Clear function */
                        onClear={clearCurrentProcess}
                      />
                    )}
                  </div>

                  {/* Material Selection */}
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-3">
                    <MaterialSelector
                      materials={materials}
                      selectedMaterial={selectedMaterial}
                      selectedProcessId={selectedProcess.id}
                      onSelect={setSelectedMaterial}
                      /* Wire profile state so ShapeSelector can persist selection */
                      profileParameters={profileParameters}
                      onUpdateField={updateProfileField}
                      /* Sheet material selection for laser/punching */
                      thickness={Number(dimensions.thickness) || 0}
                      width={Number(dimensions.width) || 0}
                      length={Number(dimensions.length) || 0}
                      selectedSheetMaterial={selectedSheetMaterial}
                      onSelectSheetMaterial={setSelectedSheetMaterial}
                    />
                  </div>
                </div>
              </div>

              {/* Right Column - Results (1 column) */}
              <div className="lg:col-span-1">
                <div className="sticky top-6">
                  <ResultsDisplay calculation={calculation} />
                </div>
              </div>
            </div>
          </>
        )}

        {/* Elementai Tab - Keep mounted to preserve state */}
        <div className={activeTab === 'elementai' ? 'mt-4 mb-8' : 'hidden'}>
          <ElementsTable />
        </div>

        {/* SL Tab - Keep mounted to preserve state */}
        <div className={activeTab === 'sl' ? 'mt-4 mb-8' : 'hidden'}>
          <SLTable />
        </div>
      </div>
    </div>
  );
}

export default App;
