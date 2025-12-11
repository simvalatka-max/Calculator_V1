import React from 'react';
import { CornerDownRight } from 'lucide-react';
import { BendingParameters } from '../types/calculator';

interface BendingInputsProps {
  bendingParameters: BendingParameters;
  onUpdate: (key: keyof BendingParameters, value: number) => void;
}

export const BendingInputs: React.FC<BendingInputsProps> = ({
  bendingParameters,
  onUpdate
}) => {
  // display helper: show blank when value is 0 or null/undefined
  const display = (n?: number) => (n == null || n === 0 ? '' : String(n));

  const handleInputChange = (key: keyof BendingParameters, value: string) => {
    const numValue = value === '' ? 0 : parseInt(value, 10) || 0;
    onUpdate(key, numValue);
  };

  return (
    <div className="space-y-1">
      <label className="block text-xs font-medium text-gray-700">Lenkimų skaičius</label>
      <input
        type="number"
        value={display(bendingParameters.numberOfBendings)}
        onChange={(e) => handleInputChange('numberOfBendings', e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm"
        placeholder="0"
        min="0"
        step="1"
      />
    </div>
  );
};