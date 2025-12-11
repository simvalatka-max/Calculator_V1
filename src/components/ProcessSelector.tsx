import React from 'react';
import { ProcessType } from '../types/calculator';
import * as Icons from 'lucide-react';
import { CheckCircle, Calculator } from 'lucide-react';

interface ProcessSelectorProps {
  processTypes: ProcessType[];
  selectedProcess: ProcessType;
  onSelect: (process: ProcessType) => void;
}

export const ProcessSelector: React.FC<ProcessSelectorProps> = ({
  processTypes,
  selectedProcess,
  onSelect,
}) => {
  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold text-gray-800">Process</h3>
      <div className="grid grid-cols-1 gap-2">
        {processTypes.map((process) => {
          // safe lookup for icon; fall back to Calculator if not found
          const IconComponent =
            (Icons[process.icon as keyof typeof Icons] as React.ElementType) ||
            Calculator;

          const isSelected = selectedProcess.id === process.id;

          return (
            <button
              key={process.id}
              onClick={() => onSelect(process)}
              aria-pressed={isSelected}
              aria-current={isSelected ? 'true' : undefined}
              title={process.name}
              className={`relative p-3 rounded-lg border-2 transition-all duration-200 ${
                isSelected
                  ? 'border-blue-500 bg-blue-50 shadow-lg'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
              }`}
              // keep it a real button for keyboard/aria semantics
              type="button"
              data-process-id={process.id}
            >
              <div className="flex items-start space-x-2">
                <div
                  className={`p-2 rounded-lg ${
                    isSelected ? 'bg-blue-100' : 'bg-gray-100'
                  }`}
                >
                  <IconComponent
                    className={`w-4 h-4 ${
                      isSelected ? 'text-blue-600' : 'text-gray-600'
                    }`}
                    aria-hidden
                  />
                </div>
                <div className="flex-1 text-left">
                  <h4 className="text-sm font-semibold text-gray-800 mb-1">
                    {process.name}
                  </h4>
                  {process.description ? (
                    <p className="text-xs text-gray-600">{process.description}</p>
                  ) : null}
                </div>
              </div>
              {isSelected && (
                <CheckCircle
                  className="absolute top-2 right-2 w-4 h-4 text-blue-500"
                  aria-hidden
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};