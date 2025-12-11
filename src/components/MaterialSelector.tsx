import React from 'react';
import { Material } from '../types/calculator';
import { CheckCircle } from 'lucide-react';
import ShapeSelector from './ShapeSelector';
import SHAPES from '../data/shapes';
import { findSheetMaterials } from '../data/sheetMaterials';

interface MaterialSelectorProps {
  materials: Material[];
  selectedMaterial: Material;
  selectedProcessId: string;
  onSelect: (material: Material) => void;

  // optional: when operating as the central place for shape selection (AC),
  // the parent can supply profileParameters and onUpdateField so the selector
  // can write shape into the profile state.
  profileParameters?: any;
  onUpdateField?: (key: string, value: any) => void;

  // For laser/punching material list
  thickness?: number;
  width?: number;
  length?: number;
  selectedSheetMaterial?: any;
  onSelectSheetMaterial?: (material: any | null) => void;
}

export const MaterialSelector: React.FC<MaterialSelectorProps> = ({
  materials,
  selectedMaterial,
  selectedProcessId,
  onSelect,
  profileParameters,
  onUpdateField,
  thickness = 0,
  width = 0,
  length = 0,
  selectedSheetMaterial,
  onSelectSheetMaterial,
}) => {
  // For AC / Profiliai we render a ShapeSelector DROPDOWN in the same area where
  // materials are shown for punching/laser flows.
  if (selectedProcessId === 'ac-profile') {
    const selectedShapeId =
      (profileParameters?.shape &&
        (typeof profileParameters.shape === 'string'
          ? profileParameters.shape
          : profileParameters.shape.id)) ||
      SHAPES[0].id;

    const handleShapeSelect = (shapeId: string) => {
      if (onUpdateField) {
        onUpdateField('shape', shapeId);
        onUpdateField('shapeDimensions', {}); // reset dims
        // reset painting selection if present
        try {
          if (profileParameters?.paintingParameters?.selectedColorId) {
            onUpdateField('paintingParameters', {
              selectedColorId: null,
              sides: 'one',
              dc: null,
            });
          }
        } catch {
          // noop
        }
      } else {
        // If parent didn't provide updater, at least warn (helps debugging)
        // eslint-disable-next-line no-console
        console.warn(
          'MaterialSelector: onUpdateField not provided, shape selection will not persist.'
        );
      }
    };

    return (
      <div className="space-y-3">
        <h3 className="text-base font-semibold text-gray-800">Forma</h3>
        <div>
          <ShapeSelector
            shapes={SHAPES}
            selectedShapeId={selectedShapeId}
            onSelect={handleShapeSelect}
            profileParameters={profileParameters}
            onUpdateProfileField={onUpdateField}
          />
        </div>
      </div>
    );
  }

  // Filter materials based on selected process
  const availableMaterials =
    selectedProcessId === 'ensis-laser'
      ? materials.filter(
          (material) =>
            material.id === 'aluminum' ||
            material.id === 'steel' ||
            material.id === 'stainless'
        ) // aluminum, steel, stainless for laser
      : selectedProcessId === 'amada-punching'
      ? materials.filter(
          (material) =>
            material.id === 'aluminum' ||
            material.id === 'zinc' ||
            material.id === 'stainless'
        ) // aluminum, zinc, stainless for punching
      : materials; // All materials for other processes

  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold text-gray-800">Žaliava</h3>
      <div className="grid grid-cols-1 gap-2">
        {availableMaterials.map((material) => (
          <button
            key={material.id}
            onClick={() => onSelect(material)}
            className={`relative p-3 rounded-lg border-2 transition-all duration-200 ${
              selectedMaterial.id === material.id
                ? 'border-blue-500 bg-blue-50 shadow-lg'
                : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
            }`}
            type="button"
          >
            <div
              className={`w-full h-1.5 rounded-full bg-gradient-to-r ${material.color} mb-2`}
            />
            <div className="text-left">
              <h4 className="text-sm font-semibold text-gray-800 mb-1">
                {material.name}
              </h4>
              <p className="text-xs text-gray-600">
                {material.density.toLocaleString()} kg/m³
              </p>
            </div>
            {selectedMaterial.id === material.id && (
              <CheckCircle className="absolute top-2 right-2 w-4 h-4 text-blue-500" />
            )}
          </button>
        ))}
      </div>

      {/* Sheet material list - for laser and punching */}
      {(selectedProcessId === 'ensis-laser' ||
        selectedProcessId === 'amada-punching') &&
        thickness > 0 &&
        (width > 0 || length > 0) && (
          <div className="pt-3 border-t border-gray-200">
            <label className="block text-xs font-medium text-gray-700 mb-2">
              Available materials for {thickness}mm {selectedMaterial.id}
            </label>
            {(() => {
              const materialType =
                selectedMaterial.id === 'zinc'
                  ? 'zinc'
                  : selectedMaterial.id === 'steel'
                  ? 'steel'
                  : selectedMaterial.id === 'aluminum'
                  ? 'aluminum'
                  : selectedMaterial.id === 'stainless'
                  ? 'stainless'
                  : null;

              if (!materialType) {
                return null;
              }

              // Don't show zinc materials for laser
              if (
                selectedProcessId === 'ensis-laser' &&
                materialType === 'zinc'
              ) {
                return null;
              }

              const availableSheetMaterials = findSheetMaterials(
                materialType as 'aluminum' | 'steel' | 'zinc' | 'stainless',
                thickness,
                selectedProcessId === 'ensis-laser' ? 'laser' : 'punching'
              );

              return availableSheetMaterials.length > 0 ? (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {availableSheetMaterials.map((material) => (
                    <button
                      key={material.code}
                      onClick={() => {
                        if (onSelectSheetMaterial) {
                          onSelectSheetMaterial(material);
                        }
                      }}
                      className={`w-full text-left px-3 py-2 rounded-md border text-sm transition-colors ${
                        selectedSheetMaterial?.code === material.code
                          ? 'border-blue-500 bg-blue-50 text-blue-900'
                          : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="font-medium">{material.code}</div>
                      <div className="text-xs text-gray-600 mt-1">
                        {material.description} {material.thickness_mm}x
                        {material.width_mm}x{material.height_mm} •{' '}
                        {material.grade}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-600 text-sm">
                  No materials available for {thickness}mm {materialType}
                </div>
              );
            })()}
          </div>
        )}
    </div>
  );
};

export default MaterialSelector;
