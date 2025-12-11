import React, { useState, useRef, useMemo } from 'react';
import { Upload, Plus, Trash2, Search, FileSpreadsheet } from 'lucide-react';
import paintColors from '../data/paintColors';
import { SHEET_MATERIALS } from '../data/sheetMaterials';
import { BatchImportResults } from './BatchImportResults';

interface PartRow {
  id: string;
  partName: string;
  length: number;
  width: number;
  thickness: number;
  materialType: 'aluminum' | 'zinc' | 'stainless' | null;
  material: string | null;
  holes: number;
  complexity: 'basic' | 'moderate';
  bends: number;
  weldingPins: number;
  paintColor: string | null;
  paintSides: 'one' | 'both';
  toWelding: boolean;
}

export const ImportTable: React.FC = () => {
  const [projectNumber, setProjectNumber] = useState<string>('');
  const [projectYear, setProjectYear] = useState<string>('');
  const [lastSequenceNumber, setLastSequenceNumber] = useState<string>('');
  const [paintColorSequences, setPaintColorSequences] = useState<
    Record<string, string>
  >({});
  const [rowsToAdd, setRowsToAdd] = useState<string>('');
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [searchTerms, setSearchTerms] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState<boolean>(false);
  const [parts, setParts] = useState<PartRow[]>([
    {
      id: '1',
      partName: '',
      length: 0,
      width: 0,
      thickness: 0,
      materialType: null,
      material: null,
      holes: 0,
      complexity: 'basic',
      bends: 0,
      weldingPins: 0,
      paintColor: null,
      paintSides: 'one',
      toWelding: false,
    },
  ]);

  const partNameRef = useRef<HTMLTextAreaElement>(null);

  // Generate article number for a given row index
  const generateArticleNumber = (index: number): string => {
    const part = parts[index];

    // If part has paint color, use color-specific sequence
    if (part && part.paintColor) {
      const color = getSelectedColor(part.paintColor);
      if (color && paintColorSequences[color.id] && projectNumber) {
        const sequenceNum = parseInt(paintColorSequences[color.id], 10);
        if (!isNaN(sequenceNum)) {
          // Count how many parts before this one have the same color
          let colorIndex = 0;
          for (let i = 0; i < index; i++) {
            if (parts[i].paintColor === part.paintColor) {
              colorIndex++;
            }
          }
          const newNum = sequenceNum + colorIndex + 1;
          const paddedSequence = newNum
            .toString()
            .padStart(paintColorSequences[color.id].length, '0');
          return `LG-${color.erpCode}-${projectNumber}-${paddedSequence}`;
        }
      }
      return '';
    }

    // For unpainted parts, use standard format
    if (!projectNumber || !projectYear || !lastSequenceNumber) return '';

    const lastNum = parseInt(lastSequenceNumber, 10);
    if (isNaN(lastNum)) return '';

    // Count how many unpainted parts before this one
    let unpaintedIndex = 0;
    for (let i = 0; i < index; i++) {
      if (!parts[i].paintColor) {
        unpaintedIndex++;
      }
    }

    const newNum = lastNum + unpaintedIndex + 1;
    const paddedSequence = newNum
      .toString()
      .padStart(lastSequenceNumber.length, '0');

    return `LG-${projectNumber}-${projectYear}-${paddedSequence}`;
  };

  // Handle paste event for part names (Excel-style vertical paste)
  const handlePartNamePaste = (
    e: React.ClipboardEvent<HTMLTextAreaElement>
  ) => {
    e.preventDefault();
    const pastedText = e.clipboardData.getData('text');
    const lines = pastedText.split('\n').filter((line) => line.trim() !== '');

    if (lines.length > 0) {
      const newParts: PartRow[] = lines.map((line, index) => ({
        id: `${Date.now()}-${index}`,
        partName: line.trim(),
        length: 0,
        width: 0,
        thickness: 0,
        materialType: null,
        material: null,
        holes: 0,
        complexity: 'basic',
        bends: 0,
        weldingPins: 0,
        paintColor: null,
        paintSides: 'one',
        toWelding: false,
      }));

      setParts(newParts);
    }
  };

  const updatePart = (
    id: string,
    field: keyof PartRow,
    value: string | number | boolean
  ) => {
    setParts((prev) =>
      prev.map((part) => (part.id === id ? { ...part, [field]: value } : part))
    );
  };

  const addRows = () => {
    const count = parseInt(rowsToAdd, 10);
    if (isNaN(count) || count <= 0) return;

    const newRows: PartRow[] = [];
    for (let i = 0; i < count; i++) {
      newRows.push({
        id: `${Date.now()}-${i}`,
        partName: '',
        length: 0,
        width: 0,
        thickness: 0,
        materialType: null,
        material: null,
        holes: 0,
        complexity: 'basic',
        bends: 0,
        weldingPins: 0,
        paintColor: null,
        paintSides: 'one',
        toWelding: false,
      });
    }

    setParts((prev) => [...prev, ...newRows]);
    setRowsToAdd('');
  };

  const removeRow = (id: string) => {
    if (parts.length > 1) {
      setParts((prev) => prev.filter((part) => part.id !== id));
    }
  };

  const getFilteredColors = (partId: string) => {
    const searchTerm = searchTerms[partId] || '';
    if (!searchTerm) return paintColors;
    const term = searchTerm.toLowerCase();
    return paintColors.filter(
      (color) =>
        (color.erpCode || '').toLowerCase().includes(term) ||
        (color.colorCode || '').toLowerCase().includes(term) ||
        (color.gloss || '').toLowerCase().includes(term) ||
        (color.qualitycoat || '').toLowerCase().includes(term)
    );
  };

  const getSelectedColor = (colorId: string | null) => {
    if (!colorId) return null;
    return paintColors.find((c) => c.id === colorId) || null;
  };

  const getAvailableMaterials = (
    thickness: number,
    materialType: 'aluminum' | 'zinc' | 'stainless' | null
  ) => {
    if (!thickness || thickness <= 0 || !materialType) return [];
    return SHEET_MATERIALS.filter(
      (m) => m.thickness_mm === thickness && m.material === materialType
    );
  };

  const getSelectedMaterial = (materialCode: string | null) => {
    if (!materialCode) return null;
    return SHEET_MATERIALS.find((m) => m.code === materialCode) || null;
  };

  // Calculate prep and production times for all parts using formulas from useCalculator
  const calculations = useMemo(() => {
    return parts.map((part, index) => {
      const articleNumber = generateArticleNumber(index);
      const material = getSelectedMaterial(part.material);
      const paintColor = getSelectedColor(part.paintColor);

      // Weight calculation
      const baseArea = part.length * part.width; // mm²
      const volumeCm3 = (baseArea * part.thickness) / 1000; // cm³
      const volumeM3 = volumeCm3 / 1000000;
      const density =
        part.materialType === 'aluminum'
          ? 2.7
          : part.materialType === 'zinc'
          ? 7.14
          : 7.85;
      const weight = volumeM3 * density * 1000; // kg (multiply by 1000)

      // Area calculation
      const partAreaM2 = baseArea / 1000000; // m²

      // Material usage calculation - how much of the sheet is used
      let materialUsage = 1.0; // Default to 1 sheet if no material selected
      if (!material) {
        // No material selected - should show validation message
        materialUsage = 1.0;
      } else if (material) {
        const sheetWidth = material.width_mm;
        const sheetHeight = material.height_mm;
        const sheetArea = sheetWidth * sheetHeight; // mm²

        // Calculate how many parts fit on one sheet (simple grid layout)
        const partsPerRow = Math.floor(sheetWidth / part.width);
        const partsPerColumn = Math.floor(sheetHeight / part.length);
        const partsPerSheet = partsPerRow * partsPerColumn;

        // Material usage = 1 part / parts per sheet
        materialUsage = partsPerSheet > 0 ? 1 / partsPerSheet : 1.0;
      }

      // Punching times - based on useCalculator formula
      const R4 = 50; // perimeter conversion factor
      const T4 = 140; // time factor
      const perimeter = (part.width + part.length) * 2;
      const S4 = perimeter / R4 + part.holes;
      const complexityFactor = part.complexity === 'moderate' ? 1.3 : 1.0;

      // Calculate nesting Y4 based on material sheet size
      let Y4 = 1;
      if (material && part.width > 0 && part.length > 0) {
        const sheetWidth = material.width_mm;
        const sheetHeight = material.height_mm;
        const P4 =
          Math.floor(sheetWidth / part.width) *
          Math.floor(sheetHeight / part.length);
        const Q4 =
          Math.floor(sheetWidth / part.length) *
          Math.floor(sheetHeight / part.width);
        Y4 = Math.max(P4, Q4, 1); // At least 1
      }

      const AB4 = 0.5 / Y4; // preparation time component
      const AC4 = (Y4 < 2 ? 30 : 60) / 60 / Y4; // tool selection time

      const punchingPrepTime = AB4 + AC4; // in minutes
      const punchingProductionTime = (S4 / T4) * 1.25 * complexityFactor;

      // Bending times - based on useCalculator formula
      const getBendingMultiplier = (len: number) => {
        if (len <= 1000) return 0.15;
        if (len <= 2000) return 0.21;
        if (len <= 3000) return 0.3;
        if (len <= 4000) return 0.4;
        return 0.4;
      };
      const bendingMultiplier = getBendingMultiplier(part.length);
      const bendingPrepTime = part.bends > 0 ? 2 : 0; // 2 minutes prep time when bending
      const bendingProductionTime = part.bends * bendingMultiplier;

      // Welding times - based on useCalculator formula
      const weldingPrepTime = part.weldingPins > 0 ? 0.3 : 0; // setup time
      const weldingProductionTime = part.weldingPins * 0.5; // 0.5 min per pin

      // Painting cost - based on area or weight calculation
      const paintingMultiplier = part.paintSides === 'both' ? 2 : 1;
      const paintingAreaM2 = partAreaM2 * paintingMultiplier;
      let paintingCost = 0;
      if (paintColor) {
        // R61 (hot-dip galvanizing) uses weight-based pricing
        if (paintColor.costPerKg) {
          paintingCost = weight * paintColor.costPerKg;
        } else {
          paintingCost = paintingAreaM2 * paintColor.costPerM2;
        }
      }

      const totalPrepTime =
        punchingPrepTime + bendingPrepTime + weldingPrepTime;
      const totalProductionTime =
        punchingProductionTime + bendingProductionTime + weldingProductionTime;

      // Material Output (material usage based on sheet efficiency)
      const materialOutput = materialUsage;

      return {
        partRow: { ...part, articleNumber },
        punchingPrepTime,
        punchingProductionTime,
        bendingPrepTime,
        bendingProductionTime,
        weldingPrepTime,
        weldingProductionTime,
        paintingCost,
        totalPrepTime,
        totalProductionTime,
        weight,
        area: partAreaM2,
        materialOutput,
      };
    });
  }, [
    parts,
    projectNumber,
    projectYear,
    lastSequenceNumber,
    paintColorSequences,
  ]);

  if (showResults) {
    console.log('Calculations:', calculations);
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowResults(false)}
            className="px-4 py-2 text-sm bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors"
          >
            ← Back to Import
          </button>
        </div>
        <BatchImportResults calculations={calculations} />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Batch Import
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              value={rowsToAdd}
              onChange={(e) => setRowsToAdd(e.target.value)}
              placeholder="# rows"
              className="w-20 border border-gray-300 rounded px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              min={1}
            />
            <button
              onClick={addRows}
              disabled={!rowsToAdd || parseInt(rowsToAdd, 10) <= 0}
              className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              Add Rows
            </button>
          </div>
        </div>

        {/* Article Number Input */}
        <div className="flex items-center gap-3 mb-2">
          <label className="text-sm font-medium text-gray-700 whitespace-nowrap">
            Article Format (LG-xxxx-xx-yyyy):
          </label>
          <input
            type="text"
            value={projectNumber}
            onChange={(e) => setProjectNumber(e.target.value)}
            placeholder="Project (e.g., 1234)"
            className="w-32 border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            maxLength={4}
          />
          <span className="text-gray-500">-</span>
          <input
            type="text"
            value={projectYear}
            onChange={(e) => setProjectYear(e.target.value)}
            placeholder="Year (e.g., 24)"
            className="w-20 border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            maxLength={2}
          />
          <span className="text-gray-500">-</span>
          <input
            type="text"
            value={lastSequenceNumber}
            onChange={(e) => setLastSequenceNumber(e.target.value)}
            placeholder="Last Seq (e.g., 0456)"
            className="w-32 border border-gray-300 rounded px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {projectNumber && projectYear && lastSequenceNumber && (
            <span className="text-xs text-gray-600">
              First article:{' '}
              <span className="font-semibold text-blue-600">
                {generateArticleNumber(0)}
              </span>
            </span>
          )}
        </div>

        {/* Paint Color Sequences */}
        <div className="flex items-start gap-3 mb-2">
          <label className="text-sm font-medium text-gray-700 whitespace-nowrap mt-1">
            Paint Color Sequences:
          </label>
          <div className="flex flex-wrap gap-2">
            {Object.keys(paintColorSequences).length === 0 ? (
              <span className="text-xs text-gray-500 italic">
                No paint colors configured yet
              </span>
            ) : (
              Object.entries(paintColorSequences).map(([colorId, sequence]) => {
                const color = paintColors.find((c) => c.id === colorId);
                return color ? (
                  <div
                    key={colorId}
                    className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded px-2 py-1"
                  >
                    <span className="text-xs font-medium text-blue-900">
                      {color.erpCode}:
                    </span>
                    <input
                      type="text"
                      value={sequence}
                      onChange={(e) =>
                        setPaintColorSequences((prev) => ({
                          ...prev,
                          [colorId]: e.target.value,
                        }))
                      }
                      className="w-20 border border-gray-300 rounded px-2 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="0000"
                    />
                    <button
                      onClick={() => {
                        setPaintColorSequences((prev) => {
                          const newSeq = { ...prev };
                          delete newSeq[colorId];
                          return newSeq;
                        });
                      }}
                      className="text-red-500 hover:text-red-700"
                      title="Remove"
                    >
                      ×
                    </button>
                    {projectNumber && sequence && (
                      <span className="text-xs text-gray-600">
                        Format:{' '}
                        <span className="font-mono text-blue-600">
                          LG-{color.erpCode}-{projectNumber}-{sequence}
                        </span>
                      </span>
                    )}
                  </div>
                ) : null;
              })
            )}
          </div>
        </div>

        <p className="text-xs text-gray-600">
          Paste part names from Excel vertically in the Part Name column
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="space-y-4 p-4">
          {parts.map((part, index) => (
            <table key={part.id} className="w-full border-[3px] border-black">
              <tbody>
                <tr>
                  <td className="px-3 py-2 text-sm text-gray-600" rowSpan={2}>
                    {index + 1}
                  </td>
                  <td className="px-3 py-2" rowSpan={2}>
                    <div className="text-sm font-mono text-gray-700 bg-gray-100 px-2 py-1 rounded">
                      {generateArticleNumber(index) || '-'}
                    </div>
                  </td>
                  <td className="px-3 py-2" rowSpan={2}>
                    {index === 0 ? (
                      <textarea
                        ref={partNameRef}
                        value={part.partName}
                        onChange={(e) =>
                          updatePart(part.id, 'partName', e.target.value)
                        }
                        onPaste={handlePartNamePaste}
                        placeholder="Paste part names here..."
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        rows={2}
                      />
                    ) : (
                      <input
                        type="text"
                        value={part.partName}
                        onChange={(e) =>
                          updatePart(part.id, 'partName', e.target.value)
                        }
                        placeholder="Part name"
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    )}
                  </td>
                  <td className="px-3 py-1">
                    <div className="text-xs text-gray-500 mb-0.5">Width</div>
                    <input
                      type="number"
                      value={part.width || ''}
                      onChange={(e) =>
                        updatePart(
                          part.id,
                          'width',
                          Number(e.target.value) || 0
                        )
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min={0}
                    />
                  </td>
                  <td className="px-3 py-1">
                    <div className="text-xs text-gray-500 mb-0.5">
                      Thickness
                    </div>
                    <input
                      type="number"
                      value={part.thickness || ''}
                      onChange={(e) => {
                        const newThickness = Number(e.target.value) || 0;
                        updatePart(part.id, 'thickness', newThickness);
                        if (newThickness !== part.thickness) {
                          updatePart(part.id, 'material', null);
                        }
                      }}
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min={0}
                    />
                  </td>
                  <td className="px-3 py-1">
                    <div className="text-xs text-gray-500 mb-0.5">Material</div>
                    <select
                      value={part.material || ''}
                      onChange={(e) =>
                        updatePart(part.id, 'material', e.target.value || null)
                      }
                      disabled={
                        !part.thickness ||
                        part.thickness <= 0 ||
                        !part.materialType
                      }
                      className={`w-full border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed ${
                        !part.material &&
                        part.thickness > 0 &&
                        part.materialType
                          ? 'border-red-300 bg-red-50'
                          : 'border-gray-300'
                      }`}
                    >
                      <option value="">Choose material</option>
                      {getAvailableMaterials(
                        part.thickness,
                        part.materialType
                      ).map((material) => (
                        <option key={material.code} value={material.code}>
                          {material.code} - {material.description} (
                          {material.width_mm}x{material.height_mm}mm,{' '}
                          {material.grade})
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-1">
                    <div className="text-xs text-gray-500 mb-0.5">Holes</div>
                    <input
                      type="number"
                      value={part.holes || ''}
                      onChange={(e) =>
                        updatePart(
                          part.id,
                          'holes',
                          Number(e.target.value) || 0
                        )
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min={0}
                    />
                  </td>
                  <td className="px-3 py-1" rowSpan={2}>
                    <div className="text-xs text-gray-500 mb-0.5">Pins</div>
                    <input
                      type="number"
                      value={part.weldingPins || ''}
                      onChange={(e) =>
                        updatePart(
                          part.id,
                          'weldingPins',
                          Number(e.target.value) || 0
                        )
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 mb-2"
                      min={0}
                    />
                    <div className="text-xs text-gray-500 mb-0.5">
                      Į suvirinimą?
                    </div>
                    <input
                      type="checkbox"
                      checked={part.toWelding}
                      onChange={(e) =>
                        updatePart(part.id, 'toWelding', e.target.checked)
                      }
                      className="w-5 h-5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    />
                  </td>
                  <td className="px-3 py-1 relative" rowSpan={2}>
                    <div className="text-xs text-gray-500 mb-0.5">
                      Paint Color
                    </div>
                    <div className="relative mb-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (openDropdownId === part.id) {
                            setOpenDropdownId(null);
                          } else {
                            setOpenDropdownId(part.id);
                            setSearchTerms({ ...searchTerms, [part.id]: '' });
                          }
                        }}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-left truncate"
                      >
                        {getSelectedColor(part.paintColor)?.erpCode || 'None'}
                      </button>

                      {openDropdownId === part.id && (
                        <>
                          <div
                            className="fixed inset-0 z-40"
                            onClick={() => setOpenDropdownId(null)}
                          />
                          <div className="absolute z-50 left-0 mt-1 w-80 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-hidden">
                            <div className="p-2 border-b border-gray-200">
                              <div className="relative">
                                <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 w-3 h-3 text-gray-400" />
                                <input
                                  type="text"
                                  value={searchTerms[part.id] || ''}
                                  onChange={(e) =>
                                    setSearchTerms({
                                      ...searchTerms,
                                      [part.id]: e.target.value,
                                    })
                                  }
                                  placeholder="Search colors..."
                                  className="w-full pl-7 pr-2 py-1.5 border border-gray-300 rounded text-xs focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                  autoFocus
                                  onClick={(e) => e.stopPropagation()}
                                />
                              </div>
                            </div>
                            <div className="max-h-64 overflow-y-auto">
                              <button
                                type="button"
                                onClick={() => {
                                  updatePart(part.id, 'paintColor', null);
                                  setOpenDropdownId(null);
                                }}
                                className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 text-xs text-gray-500 italic"
                              >
                                No paint color
                              </button>
                              {getFilteredColors(part.id).length > 0 ? (
                                getFilteredColors(part.id).map((color) => {
                                  const isSelected =
                                    part.paintColor === color.id;
                                  return (
                                    <button
                                      key={color.id}
                                      type="button"
                                      onClick={() => {
                                        updatePart(
                                          part.id,
                                          'paintColor',
                                          color.id
                                        );
                                        // Add color to sequences if not already there
                                        if (!paintColorSequences[color.id]) {
                                          setPaintColorSequences((prev) => ({
                                            ...prev,
                                            [color.id]: '',
                                          }));
                                        }
                                        setOpenDropdownId(null);
                                      }}
                                      className={`w-full px-3 py-2 text-left hover:bg-blue-50 border-b border-gray-100 text-xs transition-colors ${
                                        isSelected ? 'bg-blue-50' : 'bg-white'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2 min-w-0">
                                          <div className="font-medium truncate">
                                            {color.colorCode || color.erpCode}
                                          </div>
                                          <div className="text-gray-500 truncate">
                                            {color.erpCode}
                                          </div>
                                        </div>
                                        <div className="text-gray-600">
                                          €{color.costPerM2}
                                        </div>
                                      </div>
                                      {(color.gloss || color.qualitycoat) && (
                                        <div className="flex items-center gap-1 mt-1">
                                          {color.gloss && (
                                            <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded">
                                              {color.gloss}
                                            </span>
                                          )}
                                          {color.qualitycoat && (
                                            <span className="text-xs bg-green-100 text-green-700 px-1.5 py-0.5 rounded">
                                              {color.qualitycoat}
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </button>
                                  );
                                })
                              ) : (
                                <div className="px-3 py-4 text-center text-gray-500 text-xs">
                                  No colors found
                                </div>
                              )}
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 mb-0.5 mt-2">
                      Sides
                    </div>
                    <select
                      value={part.paintSides}
                      onChange={(e) =>
                        updatePart(
                          part.id,
                          'paintSides',
                          e.target.value as 'one' | 'both'
                        )
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="one">One</option>
                      <option value="both">Both</option>
                    </select>
                  </td>
                  <td className="px-3 py-2 text-center" rowSpan={2}>
                    <button
                      onClick={() => removeRow(part.id)}
                      disabled={parts.length === 1}
                      className="text-red-600 hover:text-red-700 disabled:text-gray-300 disabled:cursor-not-allowed transition-colors"
                      title="Delete row"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
                <tr>
                  <td className="px-3 py-1">
                    <div className="text-xs text-gray-500 mb-0.5">Length</div>
                    <input
                      type="number"
                      value={part.length || ''}
                      onChange={(e) =>
                        updatePart(
                          part.id,
                          'length',
                          Number(e.target.value) || 0
                        )
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min={0}
                    />
                  </td>
                  <td className="px-3 py-1">
                    <div className="text-xs text-gray-500 mb-0.5">Type</div>
                    <select
                      value={part.materialType || ''}
                      onChange={(e) => {
                        updatePart(
                          part.id,
                          'materialType',
                          e.target.value || null
                        );
                        updatePart(part.id, 'material', null);
                      }}
                      disabled={!part.thickness || part.thickness <= 0}
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      <option value="">Type...</option>
                      <option value="aluminum">AL</option>
                      <option value="zinc">ZN</option>
                      <option value="stainless">NP</option>
                    </select>
                  </td>
                  <td className="px-3 py-1">
                    <div className="text-xs text-gray-500 mb-0.5">
                      Complexity
                    </div>
                    <select
                      value={part.complexity}
                      onChange={(e) =>
                        updatePart(
                          part.id,
                          'complexity',
                          e.target.value as 'basic' | 'moderate'
                        )
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="basic">Basic</option>
                      <option value="moderate">Moderate</option>
                    </select>
                  </td>
                  <td className="px-3 py-1">
                    <div className="text-xs text-gray-500 mb-0.5">Bends</div>
                    <input
                      type="number"
                      value={part.bends || ''}
                      onChange={(e) =>
                        updatePart(
                          part.id,
                          'bends',
                          Number(e.target.value) || 0
                        )
                      }
                      className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      min={0}
                    />
                  </td>
                </tr>
              </tbody>
            </table>
          ))}
        </div>
      </div>

      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center justify-end text-sm">
          <button
            onClick={() => setShowResults(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Calculate & View Results
          </button>
        </div>
      </div>
    </div>
  );
};
