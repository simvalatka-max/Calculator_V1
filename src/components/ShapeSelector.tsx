// src/components/ShapeSelector.tsx
import React from 'react';
import * as Icons from 'lucide-react';
import { findFlatBarMaterials } from '../data/flatBarMaterials';
import { findLProfileMaterials } from '../data/LProfileMaterials';
import { findRoundBarMaterials } from '../data/roundBarMaterials';
import { findSquareBarMaterials } from '../data/squareBarMaterials';
import { findSquareTubeMaterials } from '../data/squareTubeMaterials';
import { findRectangleTubeMaterials } from '../data/rectangleTubeMaterials';
import { findRoundTubeMaterials } from '../data/roundTubeMaterials';

type ShapeOption = {
  id: string;
  label?: string;
  name?: string;
  icon?: string;
};

interface ShapeSelectorProps {
  shapes: ShapeOption[];
  selectedShapeId: string;
  onSelect: (shapeId: string) => void;
  className?: string;
  // Material selection props
  profileParameters?: any;
  onUpdateProfileField?: (key: string, value: any) => void;
}

/**
 * Fallback icon (small) — used when lucide icon isn't provided.
 */
function FallbackIconSmall({ id }: { id: string }) {
  const common = {
    width: 16,
    height: 16,
    viewBox: '0 0 24 24',
    fill: 'none',
  } as any;
  switch (id) {
    case 'round-tube':
      return (
        <svg {...common} aria-hidden>
          <circle
            cx="12"
            cy="12"
            r="8"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="none"
          />
          <circle
            cx="12"
            cy="12"
            r="4.5"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="white"
          />
        </svg>
      );
    case 'round-bar':
      return (
        <svg {...common} aria-hidden>
          <circle cx="12" cy="12" r="8" fill="currentColor" />
        </svg>
      );
    case 'square-tube':
      return (
        <svg {...common} aria-hidden>
          <rect
            x="4"
            y="4"
            width="16"
            height="16"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="none"
            rx="1"
          />
          <rect
            x="8"
            y="8"
            width="8"
            height="8"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="white"
            rx="0.5"
          />
        </svg>
      );
    case 'rectangle-tube':
      return (
        <svg {...common} aria-hidden>
          <rect
            x="3"
            y="6"
            width="18"
            height="12"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="none"
            rx="1"
          />
          <rect
            x="5.5"
            y="8.5"
            width="13"
            height="7"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="white"
            rx="0.5"
          />
        </svg>
      );
    case 'square-bar':
      return (
        <svg {...common} aria-hidden>
          <rect x="5" y="5" width="14" height="14" fill="currentColor" rx="1" />
        </svg>
      );
    case 'l-profile':
      return (
        <svg {...common} aria-hidden>
          <path d="M4 4h10v4H8v10H4z" fill="currentColor" />
        </svg>
      );
    case 'flat-bar':
    default:
      return (
        <svg {...common} aria-hidden>
          <rect x="3" y="9" width="18" height="4" fill="currentColor" rx="1" />
        </svg>
      );
  }
}

/**
 * Compact dropdown-style ShapeSelector with improved styling and accessibility.
 * - Shows icon + current label (uses `label` or `name`).
 * - Uses native <select> for simplicity and accessibility.
 * - Calls onSelect(shapeId) on change.
 * - Integrates seamlessly with materials column layout.
 * - Includes material selection for all shapes when dimensions are available.
 */
export const ShapeSelector: React.FC<ShapeSelectorProps> = ({
  shapes,
  selectedShapeId,
  onSelect,
  className = '',
  profileParameters,
  onUpdateProfileField,
}) => {
  const selected = shapes.find((s) => s.id === selectedShapeId) ?? shapes[0];

  // allow both `label` and `name` fields (some data sources use `name`)
  const selectedLabel =
    selected?.label ?? (selected as any).name ?? selected?.id;
  const SelectedIcon = (selected as any)?.icon
    ? (Icons as any)[(selected as any).icon]
    : null;

  // Material selection logic for all shapes
  const shapeDims = profileParameters?.shapeDimensions ?? {};
  let availableMaterials: any[] = [];
  let dimensionLabel = '';

  if (onUpdateProfileField) {
    switch (selectedShapeId) {
      case 'flat-bar':
        if (shapeDims?.width_mm && shapeDims?.thickness_mm) {
          availableMaterials = findFlatBarMaterials(
            shapeDims.width_mm,
            shapeDims.thickness_mm
          );
          dimensionLabel = `${shapeDims.width_mm}x${shapeDims.thickness_mm}mm`;
        }
        break;
      case 'l-profile':
        // ProfileInputs uses a_mm and b_mm instead of width_mm and height_mm
        if (shapeDims?.a_mm && shapeDims?.b_mm && shapeDims?.thickness_mm) {
          availableMaterials = findLProfileMaterials(
            shapeDims.a_mm,
            shapeDims.b_mm,
            shapeDims.thickness_mm
          );
          dimensionLabel = `${shapeDims.a_mm}x${shapeDims.b_mm}x${shapeDims.thickness_mm}mm`;
        }
        break;
      case 'round-bar':
        if (shapeDims?.diameter_mm) {
          availableMaterials = findRoundBarMaterials(shapeDims.diameter_mm);
          dimensionLabel = `Ø${shapeDims.diameter_mm}mm`;
        }
        break;
      case 'square-bar':
        // ProfileInputs uses width_mm, but for square bars width = height, so use width as side
        if (shapeDims?.width_mm) {
          availableMaterials = findSquareBarMaterials(shapeDims.width_mm);
          dimensionLabel = `${shapeDims.width_mm}x${shapeDims.width_mm}mm`;
        }
        break;
      case 'square-tube':
        // ProfileInputs uses width_mm for square tubes (width = height)
        if (shapeDims?.width_mm && shapeDims?.wall_mm) {
          availableMaterials = findSquareTubeMaterials(
            shapeDims.width_mm,
            shapeDims.wall_mm
          );
          dimensionLabel = `${shapeDims.width_mm}x${shapeDims.width_mm}x${shapeDims.wall_mm}mm`;
        }
        break;
      case 'rectangle-tube':
        if (shapeDims?.width_mm && shapeDims?.height_mm && shapeDims?.wall_mm) {
          availableMaterials = findRectangleTubeMaterials(
            shapeDims.width_mm,
            shapeDims.height_mm,
            shapeDims.wall_mm
          );
          dimensionLabel = `${shapeDims.width_mm}x${shapeDims.height_mm}x${shapeDims.wall_mm}mm`;
        }
        break;
      case 'round-tube':
        if (shapeDims?.diameter_mm && shapeDims?.wall_mm) {
          availableMaterials = findRoundTubeMaterials(
            shapeDims.diameter_mm,
            shapeDims.wall_mm
          );
          dimensionLabel = `Ø${shapeDims.diameter_mm}x${shapeDims.wall_mm}mm`;
        }
        break;
    }
  }

  const selectedMaterial = profileParameters?.selectedMaterial;

  return (
    <div className={`w-full ${className}`}>
      <label className="block text-sm text-gray-600 mb-1">Profile Shape</label>

      <div className="relative inline-flex items-center w-full">
        <div className="absolute left-3 pointer-events-none flex items-center z-10">
          {SelectedIcon ? (
            // @ts-ignore
            <SelectedIcon className="w-4 h-4 text-gray-600" />
          ) : (
            <span className="text-gray-600">
              <FallbackIconSmall id={selected?.id ?? ''} />
            </span>
          )}
        </div>

        <select
          className="block w-full pl-10 pr-8 py-2 border border-gray-300 rounded-md bg-white text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-gray-400 transition-colors"
          value={selectedShapeId}
          onChange={(e) => onSelect(e.target.value)}
          aria-label="Select profile shape"
        >
          {shapes.map((s) => {
            const display = s.label ?? (s as any).name ?? s.id;
            return (
              <option key={s.id} value={s.id}>
                {display}
              </option>
            );
          })}
        </select>

        <div className="absolute right-3 pointer-events-none">
          <svg
            className="w-4 h-4 text-gray-400"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden
          >
            <path
              d="M6 9l6 6 6-6"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Material selection for all shapes */}
      {availableMaterials.length > 0 &&
        dimensionLabel &&
        onUpdateProfileField && (
          <div className="mt-3">
            <label className="block text-sm text-gray-600 mb-2">
              Available materials for {dimensionLabel}
            </label>

            <div className="space-y-2 max-h-48 overflow-y-auto">
              {availableMaterials.map((material) => (
                <button
                  key={material.code}
                  onClick={() =>
                    onUpdateProfileField('selectedMaterial', material)
                  }
                  className={`w-full text-left px-3 py-2 rounded-md border text-sm transition-colors ${
                    selectedMaterial?.code === material.code
                      ? 'border-blue-500 bg-blue-50 text-blue-900'
                      : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="font-medium">{material.code}</div>
                  <div className="text-xs text-gray-600 mt-1">
                    {material.description} • {material.alloy}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

      {/* Show message when dimensions are entered but no materials found */}
      {dimensionLabel &&
        availableMaterials.length === 0 &&
        onUpdateProfileField && (
          <div className="mt-3">
            <label className="block text-sm text-gray-600 mb-2">
              Materials for {dimensionLabel}
            </label>
            <div className="px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-600 text-sm">
              No materials available for these dimensions
            </div>
          </div>
        )}
    </div>
  );
};

// Default shape options for AC profiles
export const DEFAULT_PROFILE_SHAPES: ShapeOption[] = [
  { id: 'flat-bar', label: 'Flat Bar' },
  { id: 'round-tube', label: 'Round Tube' },
  { id: 'round-bar', label: 'Round Bar' },
  { id: 'square-tube', label: 'Square Tube' },
  { id: 'square-bar', label: 'Square Bar' },
  { id: 'rectangle-tube', label: 'Stačiakampis vamzdis' },
  { id: 'l-profile', label: 'L-Profile (Angle)' },
];

export default ShapeSelector;
