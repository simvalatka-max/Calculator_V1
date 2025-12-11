import React, { useEffect, useState } from 'react';
import { X, Info } from 'lucide-react';
import {
  ProfileParameters,
  HoleSpec,
  PaintingParameters,
} from '../types/calculator';
import { paintColors } from '../data/paintColors';
import { PaintColorSelector } from './PaintColorSelector';

type Props = {
  profileParameters: ProfileParameters;
  onUpdateField: (key: keyof ProfileParameters | string, value: any) => void;
  onUpdateHole: (index: number, hole: HoleSpec) => void;
  onAddHole: () => void;
  onRemoveHole: (index: number) => void;
  onClear?: () => void;
};

export const ProfileInputs: React.FC<Props> = ({
  profileParameters,
  onUpdateField,
  onUpdateHole,
  onAddHole,
  onRemoveHole,
  onClear,
}) => {
  const holes = profileParameters?.holes ?? [];

  // threaded entry
  const threadedIndex = holes.findIndex(
    (h) => !!h.threaded || h.id === 'threaded'
  );
  const threadedEntry = threadedIndex !== -1 ? holes[threadedIndex] : undefined;

  // helper to show empty input when value is zero
  const blankIfZero = (v: number | undefined | null) =>
    v == null || v === 0 ? '' : v;

  // Keep a local thickness string in memory so we can preserve the profile thickness value,
  // but per your request we DO NOT render an editable thickness input in this component.
  // The hidden value remains in profileParameters.thickness_mm and is used for timing.
  const [localThickness, setLocalThickness] = useState<string>(
    String(profileParameters.thickness_mm ?? 10)
  );
  useEffect(() => {
    setLocalThickness(String(profileParameters.thickness_mm ?? 10));
  }, [profileParameters.thickness_mm]);

  // painting helpers using profile-level paintingParameters
  const profilePainting: PaintingParameters =
    profileParameters.paintingParameters ?? {
      selectedColorId: null,
      sides: 'one',
      dc: null,
    };

  const onProfilePaintingChange = (patch: Partial<PaintingParameters>) => {
    const next = { ...(profileParameters.paintingParameters ?? {}), ...patch };
    onUpdateField('paintingParameters', next);
  };

  // Reset painting selection (clear color) when specific dimensions change
  const resetProfilePainting = () => {
    if (profileParameters?.paintingParameters?.selectedColorId) {
      onUpdateField('paintingParameters', {
        selectedColorId: null,
        sides: 'one',
        dc: null,
      });
    }
  };

  // shape helpers - the shape selector is now moved to the materials column
  const selectedShape = (profileParameters as any).shape ?? 'flat-bar';
  const shapeDims = (profileParameters as any).shapeDimensions ?? {};

  const updateShapeDim = (key: string, value: number) => {
    const next = { ...(shapeDims || {}), [key]: value };
    onUpdateField('shapeDimensions', next);
    // changing geometry of shape counts as a dimension change -> reset painting
    resetProfilePainting();
    // Also clear material selection when dimensions change
    onUpdateField('selectedMaterial', null);
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-md font-semibold">AC / Profiliai</h2>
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

      {/* Shape-specific dimension inputs */}
      <div className="mb-4">
        <label className="block text-sm text-gray-600 mb-2">
          Shape dimensions
        </label>

        {selectedShape === 'round-tube' || selectedShape === 'round-bar' ? (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-600">
                Diameter (mm)
              </label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.diameter_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'diameter_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
            {selectedShape === 'round-tube' && (
              <div>
                <label className="block text-xs text-gray-600">
                  Wall thickness (mm)
                </label>
                <input
                  type="number"
                  className="mt-1 block w-full border rounded px-2 py-1"
                  value={shapeDims?.wall_mm ?? ''}
                  onChange={(e) =>
                    updateShapeDim(
                      'wall_mm',
                      e.target.value === '' ? 0 : Number(e.target.value)
                    )
                  }
                  min={0}
                />
              </div>
            )}
          </div>
        ) : selectedShape === 'square-tube' ||
          selectedShape === 'square-bar' ? (
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-gray-600">Width (mm)</label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.width_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'width_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600">Height (mm)</label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.height_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'height_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
            {selectedShape === 'square-tube' && (
              <div>
                <label className="block text-xs text-gray-600">Wall (mm)</label>
                <input
                  type="number"
                  className="mt-1 block w-full border rounded px-2 py-1"
                  value={shapeDims?.wall_mm ?? ''}
                  onChange={(e) =>
                    updateShapeDim(
                      'wall_mm',
                      e.target.value === '' ? 0 : Number(e.target.value)
                    )
                  }
                  min={0}
                />
              </div>
            )}
          </div>
        ) : selectedShape === 'rectangle-tube' ? (
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-gray-600">Width (mm)</label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.width_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'width_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600">Height (mm)</label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.height_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'height_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600">Wall (mm)</label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.wall_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'wall_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
          </div>
        ) : selectedShape === 'l-profile' ? (
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-gray-600">Leg A (mm)</label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.a_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'a_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600">Leg B (mm)</label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.b_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'b_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600">
                Thickness (mm)
              </label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.thickness_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'thickness_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
          </div>
        ) : selectedShape === 'bespoke' ? (
          // Bespoke - manual input for area and perimeter
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-600">
                Section Area (mm²)
              </label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.area_mm2 ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'area_mm2',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
                placeholder="Enter cross-section area"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600">
                Perimeter (mm)
              </label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.perimeter_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'perimeter_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
                placeholder="Enter perimeter"
              />
            </div>
          </div>
        ) : (
          // flat-bar and default
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <label className="block text-xs text-gray-600">
                  Width (mm)
                </label>
                <div className="group relative">
                  <Info className="w-4 h-4 text-blue-500 cursor-help" />
                  <div className="invisible group-hover:visible absolute left-0 top-6 z-10 w-64 p-2 bg-gray-900 text-white text-xs rounded shadow-lg">
                    106DC max plotis 220mm, 104 – 450mm
                  </div>
                </div>
              </div>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.width_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'width_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600">
                Thickness (mm)
              </label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={shapeDims?.thickness_mm ?? ''}
                onChange={(e) =>
                  updateShapeDim(
                    'thickness_mm',
                    e.target.value === '' ? 0 : Number(e.target.value)
                  )
                }
                min={0}
              />
            </div>
          </div>
        )}
      </div>

      {/* Row 1: Part length | Material length */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="block text-sm text-gray-600">
            Part length (mm)
          </label>
          <input
            type="number"
            className="mt-1 block w-full border rounded px-2 py-1"
            value={blankIfZero(profileParameters.partLength_mm) as any}
            onChange={(e) => {
              const val = e.target.value === '' ? 0 : Number(e.target.value);
              onUpdateField('partLength_mm', val);
              // reset painting because part length is a key dimension
              resetProfilePainting();
            }}
            min={0}
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600">
            Material length (mm)
          </label>
          <input
            type="number"
            className="mt-1 block w-full border rounded px-2 py-1"
            value={profileParameters.materialLength_mm ?? 6000}
            onChange={(e) => {
              const val = Number(e.target.value || 0);
              onUpdateField('materialLength_mm', val);
              // reset painting because material length is a key dimension
              resetProfilePainting();
            }}
            min={0}
          />
        </div>
      </div>

      {/* Optimized material - HIDDEN FOR NOW */}
      {/* 
      <div className="mb-4">
        <label className="inline-flex items-center text-sm text-gray-600">
          <input
            type="checkbox"
            className="mr-2"
            checked={!!profileParameters.optimizedMaterial}
            onChange={(e) => {
              const newVal = Boolean(e.target.checked);
              onUpdateField('optimizedMaterial', newVal);

              // defensive cleanup: remove punch ops if any
              try {
                const ops = (profileParameters as any).operationCenters;
                if (Array.isArray(ops) && newVal) {
                  const filtered = ops.filter((op) => {
                    const opName = (op?.operation || '')
                      .toString()
                      .toLowerCase();
                    return !(
                      opName.includes('punch') || opName.includes('perfor')
                    );
                  });
                  if (filtered.length !== ops.length)
                    onUpdateField('operationCenters', filtered);
                }
              } catch {
                // noop
              }
            }}
          />
          Optimized material (skip Komplektavimas)
        </label>
      </div>
      */}

      {/* Milled area / perimeter */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div>
          <label className="block text-sm text-gray-600">
            Milled area (mm²)
          </label>
          <input
            type="number"
            className="mt-1 block w-full border rounded px-2 py-1"
            value={blankIfZero(profileParameters.milledArea_mm2) as any}
            onChange={(e) =>
              onUpdateField(
                'milledArea_mm2',
                e.target.value === '' ? 0 : Number(e.target.value)
              )
            }
            min={0}
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600">
            Milled perimeter (mm)
          </label>
          <input
            type="number"
            className="mt-1 block w-full border rounded px-2 py-1"
            value={blankIfZero(profileParameters.milledPerimeter_mm) as any}
            onChange={(e) =>
              onUpdateField(
                'milledPerimeter_mm',
                e.target.value === '' ? 0 : Number(e.target.value)
              )
            }
            min={0}
          />
        </div>
      </div>

      {/* Holes */}
      <div className="mt-4">
        <h3 className="text-sm font-medium mb-2">Holes</h3>

        <div className="space-y-3">
          {holes
            .filter((h) => !h.threaded)
            .map((hole) => {
              const originalIndex = holes.findIndex((x) => x.id === hole.id);
              return (
                <div
                  key={hole.id ?? originalIndex}
                  className="flex items-center space-x-3"
                >
                  <div className="w-1/3">
                    <label className="block text-xs text-gray-600">
                      Diameter (mm)
                    </label>
                    <input
                      type="number"
                      className="mt-1 block w-full border rounded px-2 py-1"
                      value={blankIfZero(hole.diameter_mm) as any}
                      onChange={(e) =>
                        onUpdateHole(originalIndex, {
                          ...hole,
                          diameter_mm:
                            e.target.value === '' ? 0 : Number(e.target.value),
                        })
                      }
                      min={0}
                    />
                  </div>

                  <div className="w-1/3">
                    <label className="block text-xs text-gray-600">Count</label>
                    <input
                      type="number"
                      className="mt-1 block w-full border rounded px-2 py-1"
                      value={(hole.count === 0 ? '' : hole.count) as any}
                      onChange={(e) =>
                        onUpdateHole(originalIndex, {
                          ...hole,
                          count:
                            e.target.value === '' ? 0 : Number(e.target.value),
                        })
                      }
                      min={0}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      className="text-red-500 text-sm ml-2"
                      onClick={() => onRemoveHole(originalIndex)}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
        </div>

        <div className="mt-3 flex items-center justify-start">
          <button
            type="button"
            className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded text-sm"
            onClick={onAddHole}
          >
            Add hole size
          </button>
        </div>

        {/* Threads */}
        <div className="mt-4 border-t pt-3">
          <label className="block text-sm text-gray-600 mb-2">Threads</label>

          <div className="flex items-center space-x-3">
            <div className="w-1/4">
              <label className="block text-xs text-gray-600">
                Threaded count
              </label>
              <input
                type="number"
                className="mt-1 block w-full border rounded px-2 py-1"
                value={
                  (threadedEntry
                    ? threadedEntry.count === 0
                      ? ''
                      : threadedEntry.count
                    : '') as any
                }
                onChange={(e) => {
                  const val =
                    e.target.value === '' ? 0 : Number(e.target.value);
                  if (threadedIndex !== -1) {
                    onUpdateHole(threadedIndex, {
                      ...threadedEntry!,
                      count: val,
                      diameter_mm: threadedEntry!.diameter_mm ?? 0,
                      threaded: true,
                    });
                  } else {
                    onAddHole();
                  }
                }}
                min={0}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Painting */}
      <div className="mt-4 border-t pt-3">
        <div className="flex items-center mb-2">
          <svg
            className="w-5 h-5 text-orange-500 mr-2"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M3 3h18v4H3z" fill="currentColor" />
          </svg>
          <h3 className="text-sm font-medium">Painting</h3>
        </div>

        {/* Sides selector */}
        <div className="mb-3">
          <label className="block text-xs text-gray-600 mb-1">Sides</label>
          <select
            className="block w-40 border rounded px-2 py-1 text-sm"
            value={profilePainting.sides ?? 'one'}
            onChange={(e) =>
              onProfilePaintingChange({
                sides: e.target.value as 'one' | 'both',
              })
            }
          >
            <option value="one">One</option>
            <option value="both">Both</option>
          </select>
        </div>

        <PaintColorSelector
          paintColors={paintColors}
          selectedColorId={profilePainting.selectedColorId}
          onSelectColor={(colorId) =>
            onProfilePaintingChange({ selectedColorId: colorId })
          }
        />
      </div>
    </div>
  );
};

export default ProfileInputs;
