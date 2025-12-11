import React, { useState, useEffect } from 'react';
import { Ruler, CornerDownRight, Paintbrush, Info, X } from 'lucide-react';
import {
  BendingParameters,
  PaintingParameters,
  WeldingParameters,
  PaintColor,
  GeometryInput,
} from '../types/calculator';
import { PaintColorSelector } from './PaintColorSelector';
import { findSheetMaterials } from '../data/sheetMaterials';

interface DimensionInputsProps {
  dimensions: {
    length: number | string;
    width: number | string;
    thickness: number | string;
    materialLength: number;
    materialWidth: number;
    holes: number | string;
    holesSmall: number | string;
    holesLarge: number | string;
    complexity: 'basic' | 'moderate';
    // Perforation fields
    perforationEnabled?: boolean;
    perforationUseSheetDimensions?: boolean;
    perforationArea?: {
      width_mm?: number;
      height_mm?: number;
    };
    perforationHole?: {
      width_mm?: number;
      height_mm?: number;
    };
    perforationDistance?: {
      width_distance_mm?: number;
      height_distance_mm?: number;
    };
    perforationToolPunchAmount?: number;
  };
  bendingParameters: BendingParameters;
  paintingParameters: PaintingParameters;
  weldingParameters: WeldingParameters;
  paintColors: PaintColor[];
  selectedProcessId: string;
  selectedMaterialId?: string; // 'zinc' or 'steel'
  selectedSheetMaterial?: any; // The selected sheet material object
  onUpdate: (
    key:
      | 'length'
      | 'width'
      | 'thickness'
      | 'materialLength'
      | 'materialWidth'
      | 'holes'
      | 'holesSmall'
      | 'holesLarge'
      | 'complexity'
      | 'perforationEnabled'
      | 'perforationUseSheetDimensions'
      | 'perforationArea'
      | 'perforationHole'
      | 'perforationDistance'
      | 'perforationToolPunchAmount',
    value: number | string | boolean | object
  ) => void;
  onSelectSheetMaterial?: (material: any | null) => void;
  onUpdateBending: (key: keyof BendingParameters, value: number) => void;
  onUpdatePainting: (
    key: keyof PaintingParameters,
    value: number | string
  ) => void;
  onUpdateWelding: (key: keyof WeldingParameters, value: number) => void;

  /* HAAS/geometry forwarding */
  geometry?: GeometryInput;
  setHaasEnabled?: (enabled: boolean) => void;
  updateGeometryField?: (key: keyof GeometryInput, value: any) => void;

  /* Clear function */
  onClear?: () => void;
}

export const DimensionInputs: React.FC<DimensionInputsProps> = ({
  dimensions,
  bendingParameters,
  paintingParameters,
  weldingParameters,
  paintColors,
  selectedProcessId,
  selectedMaterialId,
  selectedSheetMaterial,
  onUpdate,
  onUpdateBending,
  onUpdatePainting,
  onUpdateWelding,
  onSelectSheetMaterial,
  geometry,
  setHaasEnabled,
  updateGeometryField,
  onClear,
}) => {
  // Evaluate simple expressions on blur
  const evaluateExpression = (expression: string): number => {
    try {
      if (!expression || expression.trim() === '') return 0;
      const sanitized = expression.replace(/[^0-9+\-*/.() ]/g, '');
      if (!sanitized) return 0;
      // eslint-disable-next-line no-new-func
      const result = new Function('return ' + sanitized)();
      return isNaN(result) ? 0 : Number(result);
    } catch {
      return 0;
    }
  };

  const handleInputBlur = (
    key:
      | 'length'
      | 'width'
      | 'thickness'
      | 'holes'
      | 'holesSmall'
      | 'holesLarge',
    value: string
  ) => {
    if (
      value.includes('+') ||
      value.includes('-') ||
      value.includes('*') ||
      value.includes('/') ||
      value.includes('(')
    ) {
      const numValue = evaluateExpression(value);
      onUpdate(key, numValue);
    }
  };

  const handleBendingInputBlur = (
    key: keyof BendingParameters,
    value: string
  ) => {
    if (
      value.includes('+') ||
      value.includes('-') ||
      value.includes('*') ||
      value.includes('/') ||
      value.includes('(')
    ) {
      const numValue = Math.round(evaluateExpression(value));
      onUpdateBending(key, numValue);
    }
  };

  const handleWeldingInputBlur = (
    key: keyof WeldingParameters,
    value: string
  ) => {
    if (
      value.includes('+') ||
      value.includes('-') ||
      value.includes('*') ||
      value.includes('/') ||
      value.includes('(')
    ) {
      const numValue = Math.round(evaluateExpression(value));
      onUpdateWelding(key, numValue);
    }
  };

  // HAAS values from geometry (safe defaults)
  const haasEnabled = !!geometry?.haasEnabled;
  const haasGrooveLength = geometry?.haasGrooveLength ?? 0;
  const haasGrooveWidth = geometry?.haasGrooveWidth ?? 0;
  const haasTotalWidth = geometry?.haasTotalWidth ?? 0;

  // Threading values from geometry
  const threadingEnabled = !!geometry?.threadingEnabled;
  const threadedHolesCount = geometry?.threadedHolesCount ?? 0;
  const threadingMethod = geometry?.threadingMethod ?? 'manual'; // 'manual' or 'haas'
  const threadingHoleDiameter = geometry?.threadingHoleDiameter ?? 0;

  // Nuožulos value from geometry
  const nuozulos = !!geometry?.nuozulos;

  // Get thickness early for use in useEffect hooks
  const thickness =
    typeof dimensions.thickness === 'number'
      ? dimensions.thickness
      : Number(dimensions.thickness) || 0;

  // Auto-switch to HAAS threading when grioveliai or nuožulos is enabled with threading
  useEffect(() => {
    if (
      threadingEnabled &&
      (haasEnabled || nuozulos) &&
      threadingMethod === 'manual'
    ) {
      // Automatically switch to HAAS threading
      if (updateGeometryField) {
        updateGeometryField('threadingMethod', 'haas');
      }
    }
  }, [
    haasEnabled,
    nuozulos,
    threadingEnabled,
    threadingMethod,
    updateGeometryField,
  ]);

  // Auto-switch to HAAS threading when thickness is <= 12mm
  useEffect(() => {
    if (threadingEnabled && threadingMethod === 'manual' && thickness <= 12) {
      // Automatically switch to HAAS threading when thickness becomes <= 12mm
      if (updateGeometryField) {
        updateGeometryField('threadingMethod', 'haas');
      }
    }
  }, [thickness, threadingEnabled, threadingMethod, updateGeometryField]);

  // helper: show blank when numeric value is 0/null, keep strings (expressions) as-is
  const displayValue = (v: any) => {
    if (v == null) return '';
    if (typeof v === 'number') return v === 0 ? '' : String(v);
    // keep expressions or other strings intact
    return String(v);
  };

  // Perforation state
  const perforationEnabled = dimensions.perforationEnabled ?? false;
  const perforationUseSheetDimensions =
    dimensions.perforationUseSheetDimensions ?? true;
  const perforationArea = dimensions.perforationArea ?? {};
  const perforationHole = dimensions.perforationHole ?? {};
  const perforationDistance = dimensions.perforationDistance ?? {};
  const perforationToolPunchAmount = dimensions.perforationToolPunchAmount ?? 1;

  const updatePerforationField = (
    category: string,
    field: string,
    value: any
  ) => {
    const currentData = (dimensions as any)[category] ?? {};
    onUpdate(category as any, { ...currentData, [field]: value });
  };

  // Get available sheet materials based on material type and thickness
  const materialType =
    selectedMaterialId === 'zinc'
      ? 'zinc'
      : selectedMaterialId === 'steel'
      ? 'steel'
      : selectedMaterialId === 'aluminum'
      ? 'aluminum'
      : selectedMaterialId === 'stainless'
      ? 'stainless'
      : null;

  const width =
    typeof dimensions.width === 'number'
      ? dimensions.width
      : Number(dimensions.width) || 0;

  const length =
    typeof dimensions.length === 'number'
      ? dimensions.length
      : Number(dimensions.length) || 0;

  const availableSheetMaterials =
    materialType && thickness > 0
      ? findSheetMaterials(
          materialType as 'aluminum' | 'steel' | 'zinc' | 'stainless',
          thickness,
          selectedProcessId === 'ensis-laser' ? 'laser' : 'punching'
        )
      : [];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <Ruler className="w-5 h-5 text-blue-600" />
          <h3 className="text-base font-semibold text-gray-800">Dimensions</h3>
        </div>
        {onClear && (
          <button
            onClick={onClear}
            className="flex items-center gap-1 px-2 py-1 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 rounded transition-colors"
            title="Clear all inputs"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-gray-700">
            Width (mm)
          </label>
          <input
            type="text"
            value={displayValue(dimensions.width)}
            onChange={(e) =>
              onUpdate('width', e.target.value === '' ? 0 : e.target.value)
            }
            onBlur={(e) => handleInputBlur('width', e.target.value)}
            className="mt-1 block w-full border rounded p-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700">
            Length (mm)
          </label>
          <input
            type="text"
            value={displayValue(dimensions.length)}
            onChange={(e) =>
              onUpdate('length', e.target.value === '' ? 0 : e.target.value)
            }
            onBlur={(e) => handleInputBlur('length', e.target.value)}
            className="mt-1 block w-full border rounded p-2 text-sm"
          />
        </div>
      </div>

      {/* Thickness input for both laser and punching */}
      {(selectedProcessId === 'ensis-laser' ||
        selectedProcessId === 'amada-punching') && (
        <div>
          <div className="flex items-center gap-2">
            <label className="block text-xs font-medium text-gray-700">
              Thickness (mm)
            </label>
            {selectedProcessId === 'ensis-laser' && (
              <div className="group relative">
                <Info className="w-4 h-4 text-blue-500 cursor-help" />
                <div className="invisible group-hover:visible absolute left-0 top-6 z-10 w-48 p-2 bg-gray-900 text-white text-xs rounded shadow-lg whitespace-pre-line">
                  Aliuminis max 12mm{'\n'}Plienas max 20mm{'\n'}NP max 15mm
                </div>
              </div>
            )}
          </div>
          <input
            type="text"
            value={displayValue(dimensions.thickness)}
            onChange={(e) => {
              onUpdate('thickness', e.target.value === '' ? 0 : e.target.value);
              // Clear selected sheet material when thickness changes
              if (onSelectSheetMaterial) {
                onSelectSheetMaterial(null);
              }
            }}
            onBlur={(e) => handleInputBlur('thickness', e.target.value)}
            className="mt-1 block w-full border rounded p-2 text-sm"
          />
        </div>
      )}

      <div className="grid grid-cols-3 gap-2">
        {selectedProcessId === 'ensis-laser' ? (
          <>
            <div>
              <label className="block text-xs font-medium text-gray-700">
                Holes small (5-12mm)
              </label>
              <input
                type="text"
                value={displayValue(dimensions.holesSmall)}
                onChange={(e) =>
                  onUpdate(
                    'holesSmall',
                    e.target.value === '' ? 0 : e.target.value
                  )
                }
                onBlur={(e) => handleInputBlur('holesSmall', e.target.value)}
                className="mt-1 block w-full border rounded p-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700">
                Holes large
              </label>
              <input
                type="text"
                value={displayValue(dimensions.holesLarge)}
                onChange={(e) =>
                  onUpdate(
                    'holesLarge',
                    e.target.value === '' ? 0 : e.target.value
                  )
                }
                onBlur={(e) => handleInputBlur('holesLarge', e.target.value)}
                className="mt-1 block w-full border rounded p-2 text-sm"
              />
            </div>
          </>
        ) : (
          <div>
            <label className="block text-xs font-medium text-gray-700">
              Holes (total)
            </label>
            <input
              type="text"
              value={displayValue(dimensions.holes)}
              onChange={(e) =>
                onUpdate('holes', e.target.value === '' ? 0 : e.target.value)
              }
              onBlur={(e) => handleInputBlur('holes', e.target.value)}
              className="mt-1 block w-full border rounded p-2 text-sm"
            />
          </div>
        )}

        {/* Complexity selector - only for punching */}
        {selectedProcessId !== 'ensis-laser' && (
          <div>
            <label className="block text-xs font-medium text-gray-700">
              Complexity
            </label>
            <select
              value={dimensions.complexity || 'basic'}
              onChange={(e) =>
                onUpdate('complexity', e.target.value as 'basic' | 'moderate')
              }
              className="mt-1 block w-full border rounded p-2 text-sm"
            >
              <option value="basic">Basic (1.0x)</option>
              <option value="moderate">Moderate (1.3x)</option>
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-gray-700">
            Bends (count)
          </label>
          <input
            type="text"
            value={displayValue(bendingParameters.numberOfBendings)}
            onChange={(e) =>
              onUpdateBending(
                'numberOfBendings',
                e.target.value === '' ? 0 : Number(e.target.value)
              )
            }
            onBlur={(e) =>
              handleBendingInputBlur('numberOfBendings', e.target.value)
            }
            className="mt-1 block w-full border rounded p-2 text-sm"
          />
        </div>
      </div>

      {/* Welding pins and perforation toggle row - only for punching */}
      {selectedProcessId !== 'ensis-laser' && (
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-xs font-medium text-gray-700">
              Welding pins
            </label>
            <input
              type="text"
              value={displayValue(weldingParameters.numberOfPins)}
              onChange={(e) =>
                onUpdateWelding(
                  'numberOfPins',
                  e.target.value === '' ? 0 : Number(e.target.value)
                )
              }
              onBlur={(e) =>
                handleWeldingInputBlur('numberOfPins', e.target.value)
              }
              className="mt-1 block w-24 border rounded p-2 text-sm"
            />
          </div>

          <div className="flex items-end col-span-2">
            <label className="inline-flex items-center text-xs font-medium text-gray-700">
              <input
                type="checkbox"
                className="mr-2 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                checked={perforationEnabled}
                onChange={(e) => {
                  onUpdate('perforationEnabled', e.target.checked);
                }}
              />
              Enable Perforation
            </label>
          </div>
        </div>
      )}

      {/* Perforation section - only show for punching when enabled */}
      {selectedProcessId !== 'ensis-laser' && perforationEnabled && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-md space-y-3">
          <h4 className="text-sm font-medium text-blue-800">
            Perforation Settings
          </h4>

          {/* Dimension options */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Perforated Area
            </label>
            <div className="space-y-1">
              <label className="inline-flex items-center text-xs">
                <input
                  type="radio"
                  className="form-radio text-blue-600"
                  checked={perforationUseSheetDimensions}
                  onChange={() =>
                    onUpdate('perforationUseSheetDimensions', true)
                  }
                />
                <span className="ml-2">
                  Use sheet dimensions (whole area perforated)
                </span>
              </label>
              <label className="inline-flex items-center text-xs">
                <input
                  type="radio"
                  className="form-radio text-blue-600"
                  checked={!perforationUseSheetDimensions}
                  onChange={() =>
                    onUpdate('perforationUseSheetDimensions', false)
                  }
                />
                <span className="ml-2">Custom perforated area</span>
              </label>
            </div>
          </div>

          {/* Show sheet dimensions when using sheet dimensions */}
          {perforationUseSheetDimensions && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-gray-600">
                  Perforated width (mm) - Auto from sheet
                </label>
                <input
                  type="number"
                  className="mt-1 block w-full border rounded p-2 text-sm bg-gray-100"
                  value={dimensions.width || ''}
                  readOnly
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600">
                  Perforated height (mm) - Auto from sheet
                </label>
                <input
                  type="number"
                  className="mt-1 block w-full border rounded p-2 text-sm bg-gray-100"
                  value={dimensions.length || ''}
                  readOnly
                />
              </div>
            </div>
          )}

          {/* Custom perforation dimensions */}
          {!perforationUseSheetDimensions && (
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-gray-600">
                  Perforated width (mm)
                </label>
                <input
                  type="number"
                  className="mt-1 block w-full border rounded p-2 text-sm"
                  value={perforationArea.width_mm ?? ''}
                  onChange={(e) =>
                    updatePerforationField(
                      'perforationArea',
                      'width_mm',
                      e.target.value === '' ? 0 : Number(e.target.value)
                    )
                  }
                  min={0}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600">
                  Perforated height (mm)
                </label>
                <input
                  type="number"
                  className="mt-1 block w-full border rounded p-2 text-sm"
                  value={perforationArea.height_mm ?? ''}
                  onChange={(e) =>
                    updatePerforationField(
                      'perforationArea',
                      'height_mm',
                      e.target.value === '' ? 0 : Number(e.target.value)
                    )
                  }
                  min={0}
                />
              </div>
            </div>
          )}

          {/* Hole dimensions */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-gray-600">
                Hole width (mm)
              </label>
              <input
                type="number"
                className="mt-1 block w-full border rounded p-2 text-sm"
                value={perforationHole.width_mm ?? ''}
                onChange={(e) =>
                  updatePerforationField(
                    'perforationHole',
                    'width_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
                step="0.1"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600">
                Hole height (mm)
              </label>
              <input
                type="number"
                className="mt-1 block w-full border rounded p-2 text-sm"
                value={perforationHole.height_mm ?? ''}
                onChange={(e) =>
                  updatePerforationField(
                    'perforationHole',
                    'height_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
                step="0.1"
              />
            </div>
          </div>

          {/* Hole distances */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-gray-600">
                Hole width distance (mm)
              </label>
              <input
                type="number"
                className="mt-1 block w-full border rounded p-2 text-sm"
                value={perforationDistance.width_distance_mm ?? ''}
                onChange={(e) =>
                  updatePerforationField(
                    'perforationDistance',
                    'width_distance_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
                step="0.1"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600">
                Hole height distance (mm)
              </label>
              <input
                type="number"
                className="mt-1 block w-full border rounded p-2 text-sm"
                value={perforationDistance.height_distance_mm ?? ''}
                onChange={(e) =>
                  updatePerforationField(
                    'perforationDistance',
                    'height_distance_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
                step="0.1"
              />
            </div>
          </div>

          {/* Tool punch amount */}
          <div className="w-1/2">
            <label className="block text-xs text-gray-600">
              Tool punch amount (holes per punch)
            </label>
            <input
              type="number"
              className="mt-1 block w-full border rounded p-2 text-sm"
              value={perforationToolPunchAmount}
              onChange={(e) =>
                onUpdate(
                  'perforationToolPunchAmount',
                  e.target.value === '' ? 1 : Number(e.target.value)
                )
              }
              min={1}
            />
          </div>
        </div>
      )}

      {/* Grioveliai (HAAS) and Sriegiavimas - only for laser process */}
      {selectedProcessId === 'ensis-laser' && (
        <div className="pt-3 border-t border-gray-200 space-y-4">
          {/* Grioveliai (HAAS) section */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                checked={haasEnabled}
                onChange={(e) =>
                  setHaasEnabled && setHaasEnabled(e.target.checked)
                }
                className="h-4 w-4"
              />
              <label className="text-xs font-medium text-gray-700">
                Grioveliai
              </label>
            </div>

            {haasEnabled && (
              <div className="grid grid-cols-1 gap-2 pl-4">
                <div>
                  <label className="block text-xs text-gray-500">
                    Groove length (mm)
                  </label>
                  <input
                    type="number"
                    value={displayValue(haasGrooveLength)}
                    onChange={(e) =>
                      updateGeometryField &&
                      updateGeometryField(
                        'haasGrooveLength',
                        e.target.value === '' ? 0 : Number(e.target.value)
                      )
                    }
                    className="mt-1 block w-full border rounded p-2 text-sm"
                    min={0}
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-500">
                    Single groove width (mm)
                  </label>
                  <input
                    type="number"
                    value={displayValue(haasGrooveWidth)}
                    onChange={(e) =>
                      updateGeometryField &&
                      updateGeometryField(
                        'haasGrooveWidth',
                        e.target.value === '' ? 0 : Number(e.target.value)
                      )
                    }
                    className="mt-1 block w-full border rounded p-2 text-sm"
                    min={0.1}
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-500">
                    Total groove width (mm)
                  </label>
                  <input
                    type="number"
                    value={displayValue(haasTotalWidth)}
                    onChange={(e) =>
                      updateGeometryField &&
                      updateGeometryField(
                        'haasTotalWidth',
                        e.target.value === '' ? 0 : Number(e.target.value)
                      )
                    }
                    className="mt-1 block w-full border rounded p-2 text-sm"
                    min={0}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Nuožulos section - independent checkbox */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                checked={geometry?.nuozulos || false}
                onChange={(e) =>
                  updateGeometryField &&
                  updateGeometryField('nuozulos', e.target.checked)
                }
                className="h-4 w-4"
              />
              <label className="text-xs font-medium text-gray-700">
                Nuožulos
              </label>
            </div>
          </div>

          {/* Threading (Sriegiavimas) section */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                checked={threadingEnabled}
                onChange={(e) =>
                  updateGeometryField &&
                  updateGeometryField('threadingEnabled', e.target.checked)
                }
                className="h-4 w-4"
              />
              <label className="text-xs font-medium text-gray-700">
                Sriegiavimas
              </label>
              <div className="group relative">
                <Info className="w-4 h-4 text-blue-500 cursor-help" />
                <div className="invisible group-hover:visible absolute left-0 top-6 z-10 w-64 p-2 bg-gray-900 text-white text-xs rounded shadow-lg">
                  Kai detalė pjaunama lazeriu ir joje yra sriegiai bei
                  reikalingas apdirbimas HAAS (nuožulos), gręžimas ir sriegiai
                  daromi ant staklių. 256 DC tampa nereikalingas
                </div>
              </div>
            </div>

            {threadingEnabled && (
              <div className="pl-4 space-y-3">
                <div className="w-1/2">
                  <label className="block text-xs text-gray-500">
                    Threaded holes count
                  </label>
                  <input
                    type="number"
                    value={displayValue(threadedHolesCount)}
                    onChange={(e) =>
                      updateGeometryField &&
                      updateGeometryField(
                        'threadedHolesCount',
                        e.target.value === '' ? 0 : Number(e.target.value)
                      )
                    }
                    className="mt-1 block w-full border rounded p-2 text-sm"
                    min={0}
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-500 mb-2">
                    Threading method
                  </label>
                  <div className="space-y-1">
                    <label className="inline-flex items-center text-xs">
                      <input
                        type="radio"
                        name="threadingMethod"
                        className="form-radio text-blue-600"
                        checked={threadingMethod === 'manual'}
                        disabled={haasEnabled || nuozulos || thickness <= 12}
                        onChange={() =>
                          updateGeometryField &&
                          updateGeometryField('threadingMethod', 'manual')
                        }
                      />
                      <span
                        className={`ml-2 ${
                          haasEnabled || nuozulos || thickness <= 12
                            ? 'text-gray-400'
                            : ''
                        }`}
                      >
                        Manual threading (thickness &gt; 12mm) - DC 256
                      </span>
                    </label>
                    <label className="inline-flex items-center text-xs">
                      <input
                        type="radio"
                        name="threadingMethod"
                        className="form-radio text-blue-600"
                        checked={threadingMethod === 'haas'}
                        disabled={haasEnabled || nuozulos}
                        onChange={() =>
                          updateGeometryField &&
                          updateGeometryField('threadingMethod', 'haas')
                        }
                      />
                      <span
                        className={`ml-2 ${
                          haasEnabled || nuozulos ? 'text-gray-400' : ''
                        }`}
                      >
                        HAAS threading (thickness ≤ 12mm or auto) - DC 112
                      </span>
                    </label>
                  </div>
                  {(haasEnabled || nuozulos) && (
                    <p className="text-xs text-blue-600 mt-2">
                      HAAS threading automatically selected when grioveliai or
                      nuožulos is enabled
                    </p>
                  )}
                </div>

                {/* HAAS hole diameter input - appears when HAAS method is selected */}
                {threadingMethod === 'haas' && (
                  <div className="w-1/2">
                    <label className="block text-xs text-gray-500">
                      Hole diameter (mm)
                    </label>
                    <input
                      type="number"
                      value={displayValue(threadingHoleDiameter)}
                      onChange={(e) =>
                        updateGeometryField &&
                        updateGeometryField(
                          'threadingHoleDiameter',
                          e.target.value === '' ? 0 : Number(e.target.value)
                        )
                      }
                      className="mt-1 block w-full border rounded p-2 text-sm"
                      min={0.1}
                      step="0.1"
                      placeholder="Enter hole diameter"
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Painting section */}
      <div className="pt-3 border-t border-gray-200 space-y-2">
        <div className="flex items-center space-x-2">
          <Paintbrush className="w-4 h-4 text-orange-600" />
          <label className="block text-xs font-medium text-gray-700">
            Painting
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs text-gray-600">Sides</label>
            <select
              value={paintingParameters.sides}
              onChange={(e) => onUpdatePainting('sides', e.target.value)}
              className="mt-1 block w-full border rounded p-2 text-sm"
            >
              <option value="one">One</option>
              <option value="both">Both</option>
            </select>
          </div>
        </div>

        <PaintColorSelector
          paintColors={paintColors}
          selectedColorId={paintingParameters.selectedColorId}
          onSelectColor={(colorId) =>
            onUpdatePainting('selectedColorId', colorId || '')
          }
        />
      </div>
    </div>
  );
};

export default DimensionInputs;
