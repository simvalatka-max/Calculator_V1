import React from 'react';

export interface GeometryInput {
  complexity?: 'basic' | 'moderate';
  haasEnabled?: boolean;
  haasGrooveLength?: number;
  haasGrooveWidth?: number;
  haasTotalWidth?: number;
  threadingEnabled?: boolean;
  threadedHolesCount?: number;
  threadingMethod?: 'manual' | 'haas';
  threadingHoleDiameter?: number;
  nuozulos?: boolean;
}

type Props = {
  geometry?: GeometryInput;
  onChange?: (next: GeometryInput) => void;
};

export const GeometryInputComponent: React.FC<Props> = ({
  geometry,
  onChange,
}) => {
  const updateField = (key: keyof GeometryInput, value: any) => {
    if (onChange) {
      onChange({
        ...(geometry || {}),
        [key]: value,
      });
    }
  };

  const haasEnabled = geometry?.haasEnabled ?? false;
  const threadingEnabled = geometry?.threadingEnabled ?? false;
  const threadingMethod = geometry?.threadingMethod ?? 'manual';

  return (
    <div className="space-y-4 p-4 border rounded-md bg-gray-50">
      <h3 className="text-sm font-medium text-gray-800">Geometry Settings</h3>

      {/* Complexity */}
      <div>
        <label className="block text-xs font-medium text-gray-700 mb-1">
          Complexity
        </label>
        <select
          value={geometry?.complexity ?? 'basic'}
          onChange={(e) =>
            updateField('complexity', e.target.value as 'basic' | 'moderate')
          }
          className="block w-full border rounded p-2 text-sm"
        >
          <option value="basic">Basic</option>
          <option value="moderate">Moderate</option>
        </select>
      </div>

      {/* Grioveliai (HAAS) */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            checked={haasEnabled}
            onChange={(e) => updateField('haasEnabled', e.target.checked)}
            className="h-4 w-4"
          />
          <label className="text-xs font-medium text-gray-700">
            Grioveliai (HAAS)
          </label>
        </div>

        {haasEnabled && (
          <div className="pl-4 space-y-2">
            <div>
              <label className="block text-xs text-gray-500">
                Groove length (mm)
              </label>
              <input
                type="number"
                value={geometry?.haasGrooveLength ?? ''}
                onChange={(e) =>
                  updateField(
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
                value={geometry?.haasGrooveWidth ?? ''}
                onChange={(e) =>
                  updateField(
                    'haasGrooveWidth',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                className="mt-1 block w-full border rounded p-2 text-sm"
                min={0.1}
                step="0.1"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500">
                Total groove width (mm)
              </label>
              <input
                type="number"
                value={geometry?.haasTotalWidth ?? ''}
                onChange={(e) =>
                  updateField(
                    'haasTotalWidth',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                className="mt-1 block w-full border rounded p-2 text-sm"
                min={0}
                step="0.1"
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
            onChange={(e) => updateField('nuozulos', e.target.checked)}
            className="h-4 w-4"
          />
          <label className="text-xs font-medium text-gray-700">Nuožulos</label>
        </div>
      </div>

      {/* Sriegiavimas (Threading) */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="checkbox"
            checked={threadingEnabled}
            onChange={(e) => updateField('threadingEnabled', e.target.checked)}
            className="h-4 w-4"
          />
          <label className="text-xs font-medium text-gray-700">
            Sriegiavimas (Threading)
          </label>
        </div>

        {threadingEnabled && (
          <div className="pl-4 space-y-3">
            <div className="w-1/2">
              <label className="block text-xs text-gray-500">
                Threaded holes count
              </label>
              <input
                type="number"
                value={geometry?.threadedHolesCount ?? ''}
                onChange={(e) =>
                  updateField(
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
                    onChange={() => updateField('threadingMethod', 'manual')}
                  />
                  <span className="ml-2">
                    Manual threading (up to M12) - DC 256
                  </span>
                </label>
                <label className="inline-flex items-center text-xs">
                  <input
                    type="radio"
                    name="threadingMethod"
                    className="form-radio text-blue-600"
                    checked={threadingMethod === 'haas'}
                    onChange={() => updateField('threadingMethod', 'haas')}
                  />
                  <span className="ml-2">
                    HAAS threading (above M12) - DC 112
                  </span>
                </label>
              </div>
            </div>

            {/* HAAS hole diameter input - appears BELOW threading method selection when HAAS is selected */}
            {threadingMethod === 'haas' && (
              <div className="w-1/2">
                <label className="block text-xs text-gray-500">
                  Hole diameter (mm)
                </label>
                <input
                  type="number"
                  value={geometry?.threadingHoleDiameter ?? ''}
                  onChange={(e) =>
                    updateField(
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
  );
};

export default GeometryInputComponent;
