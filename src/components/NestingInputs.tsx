import React from 'react';
import { Grid3X3 } from 'lucide-react';
import { NestingParameters } from '../types/calculator';

interface NestingInputsProps {
  nestingParameters: NestingParameters;
  onUpdate: (key: keyof NestingParameters, value: number) => void;
}

export const NestingInputs: React.FC<NestingInputsProps> = ({
  nestingParameters,
  onUpdate,
}) => {
  // display helper: show blank when value is 0 or null/undefined
  const display = (n?: number) => (n == null || n === 0 ? '' : String(n));

  const handleInputChange = (key: keyof NestingParameters, value: string) => {
    const numValue = value === '' ? 0 : parseFloat(value) || 0;
    onUpdate(key, numValue);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2 mb-3">
        <Grid3X3 className="w-5 h-5 text-blue-600" />
        <h3 className="text-base font-semibold text-gray-800">
          Sheet & Nesting
        </h3>
      </div>

      {/* Sheet Dimensions */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-gray-700">
            Sheet Width (mm)
          </label>
          <div className="relative">
            <input
              type="number"
              value={display(nestingParameters.sheetWidth)}
              onChange={(e) => handleInputChange('sheetWidth', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm"
              placeholder="1250"
              min="0"
              step="1"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-gray-700">
            Sheet Length (mm)
          </label>
          <div className="relative">
            <input
              type="number"
              value={display(nestingParameters.sheetLength)}
              onChange={(e) => handleInputChange('sheetLength', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm"
              placeholder="2500"
              min="0"
              step="1"
            />
          </div>
        </div>
      </div>

      {/* Nesting Parameters */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-gray-700">
            Retraction X (mm)
          </label>
          <div className="relative">
            <input
              type="number"
              value={display(nestingParameters.retractionX)}
              onChange={(e) => handleInputChange('retractionX', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm"
              placeholder="20"
              min="0"
              step="1"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-gray-700">
            Retraction Y (mm)
          </label>
          <div className="relative">
            <input
              type="number"
              value={display(nestingParameters.retractionY)}
              onChange={(e) => handleInputChange('retractionY', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm"
              placeholder="4"
              min="0"
              step="1"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="block text-xs font-medium text-gray-700">
            Distance X (mm)
          </label>
          <div className="relative">
            <input
              type="number"
              value={display(nestingParameters.distanceBetweenPartsX)}
              onChange={(e) =>
                handleInputChange('distanceBetweenPartsX', e.target.value)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm"
              placeholder="3"
              min="0"
              step="1"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-xs font-medium text-gray-700">
            Distance Y (mm)
          </label>
          <div className="relative">
            <input
              type="number"
              value={display(nestingParameters.distanceBetweenPartsY)}
              onChange={(e) =>
                handleInputChange('distanceBetweenPartsY', e.target.value)
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm"
              placeholder="5"
              min="0"
              step="1"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
