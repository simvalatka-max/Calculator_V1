import React, { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp } from 'lucide-react';
import { PaintColor } from '../types/calculator';

interface PaintColorSelectorProps {
  paintColors: PaintColor[];
  selectedColorId: string | null;
  onSelectColor: (colorId: string | null) => void;
}

export const PaintColorSelector: React.FC<PaintColorSelectorProps> = ({
  paintColors,
  selectedColorId,
  onSelectColor,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const selectedColor =
    paintColors.find((color) => color.id === selectedColorId) ?? null;

  const filteredColors = useMemo(() => {
    if (!searchTerm) return paintColors;
    const term = searchTerm.toLowerCase();
    return paintColors.filter(
      (color) =>
        (color.erpCode || '').toLowerCase().includes(term) ||
        (color.colorCode || '').toLowerCase().includes(term) ||
        (color.name || '').toLowerCase().includes(term) ||
        (color.gloss || '').toLowerCase().includes(term) ||
        (color.qualitycoat || '').toLowerCase().includes(term)
    );
  }, [paintColors, searchTerm]);

  const handleColorSelect = (color: PaintColor) => {
    onSelectColor(color.id);
    setIsOpen(false);
    setSearchTerm('');
  };

  const clearSelection = () => {
    onSelectColor(null);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <label className="block text-xs font-medium text-gray-600 mb-1">
        Spalvos
      </label>

      {/* Selected Color Display / Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 text-sm bg-white text-left flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex-1 min-w-0">
            {selectedColor ? (
              <>
                <div className="truncate font-medium text-gray-900">
                  {selectedColor.colorCode ||
                    selectedColor.erpCode ||
                    selectedColor.id}
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                  {selectedColor.erpCode && (
                    <span className="truncate">{selectedColor.erpCode}</span>
                  )}
                  {selectedColor.name && (
                    <span className="italic">• {selectedColor.name}</span>
                  )}
                </div>
              </>
            ) : (
              <span className="text-gray-500">Select paint color...</span>
            )}
          </div>
        </div>

        {isOpen ? (
          <ChevronUp className="w-4 h-4" />
        ) : (
          <ChevronDown className="w-4 h-4" />
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-hidden">
          {/* Search Input */}
          <div className="p-3 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by ERP, color code, name..."
                className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                autoFocus
              />
            </div>
          </div>

          {/* Clear Selection Option */}
          <div className="max-h-64 overflow-y-auto">
            <button
              type="button"
              onClick={clearSelection}
              className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 text-sm text-gray-500 italic"
            >
              No paint color selected
            </button>

            {/* Color Options */}
            {filteredColors.length > 0 ? (
              filteredColors.map((color) => {
                const isSelected = selectedColorId === color.id;
                return (
                  <button
                    key={color.id}
                    type="button"
                    onClick={() => handleColorSelect(color)}
                    className={`w-full px-3 py-3 text-left hover:bg-blue-50 border-b border-gray-100 text-sm transition-colors flex items-center gap-3 ${
                      isSelected ? 'bg-blue-50' : 'bg-white'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div
                        className={`flex items-center justify-between gap-3`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="font-medium truncate">
                            {color.colorCode || color.erpCode}
                          </div>
                          <div className="text-xs text-gray-500 truncate">
                            {color.erpCode}
                          </div>
                        </div>
                        <div className="text-xs text-gray-600">
                          €{color.costPerM2}
                        </div>
                      </div>

                      {/* small meta row */}
                      <div className="flex items-center flex-wrap gap-2 mt-2">
                        {color.name && (
                          <span className="text-xs text-gray-500">
                            {color.name}
                          </span>
                        )}
                        {color.gloss && (
                          <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                            {color.gloss}
                          </span>
                        )}
                        {color.qualitycoat && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                            {color.qualitycoat}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <div className="px-3 py-4 text-center text-gray-500 text-sm">
                No colors found matching "{searchTerm}"
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};