import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Copy, FileSpreadsheet, Search } from 'lucide-react';
import paintColors from '../data/paintColors';
import { SHEET_MATERIALS } from '../data/sheetMaterials';
import LaserBatchImportResults from './LaserBatchImportResults';

interface LaserPartRow {
  id: string;
  partName: string;
  length: number;
  width: number;
  thickness: number;
  materialType: 'aluminum' | 'steel' | 'zinc' | 'stainless' | null;
  material: string | null;
  smallHoles: number;
  bigHoles: number;
  bends: number;
  hasGrooves: boolean;
  groovesCount: number;
  groovesLength: number;
  groovesDepth: number;
  hasChamfers: boolean;
  hasThreading: boolean;
  threadingCount: number;
  threadingMethod: 'manual' | 'haas';
  threadingHoleDiameter: number;
  toWelding: boolean;
  paintColor: string | null;
  paintSides: 'one' | 'both';
}

export const LaserImportTable: React.FC = () => {
  const [projectNumber, setProjectNumber] = useState<string>('');
  const [projectYear, setProjectYear] = useState<string>('');
  const [lastSequenceNumber, setLastSequenceNumber] = useState<string>('');
  const [paintColorSequences, setPaintColorSequences] = useState<
    Record<string, string>
  >({});
  const [showResults, setShowResults] = useState<boolean>(false);
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [searchTerms, setSearchTerms] = useState<Record<string, string>>({});

  const [rows, setRows] = useState<LaserPartRow[]>([
    {
      id: '1',
      partName: '',
      length: 0,
      width: 0,
      thickness: 0,
      materialType: null,
      material: null,
      smallHoles: 0,
      bigHoles: 0,
      bends: 0,
      hasGrooves: false,
      groovesCount: 0,
      groovesLength: 0,
      groovesDepth: 0,
      hasChamfers: false,
      hasThreading: false,
      threadingCount: 0,
      threadingMethod: 'manual',
      threadingHoleDiameter: 0,
      toWelding: false,
      paintColor: null,
      paintSides: 'one',
    },
  ]);

  const updateRow = (
    id: string,
    field: keyof LaserPartRow,
    value: string | number | boolean
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const addRows = (count: number = 1) => {
    const newRows: LaserPartRow[] = [];
    for (let i = 0; i < count; i++) {
      newRows.push({
        id: Date.now().toString() + i,
        partName: '',
        length: 0,
        width: 0,
        thickness: 0,
        materialType: null,
        material: null,
        smallHoles: 0,
        bigHoles: 0,
        bends: 0,
        hasGrooves: false,
        groovesCount: 0,
        groovesLength: 0,
        groovesDepth: 0,
        hasChamfers: false,
        hasThreading: false,
        threadingCount: 0,
        threadingMethod: 'manual',
        threadingHoleDiameter: 0,
        toWelding: false,
        paintColor: null,
        paintSides: 'one',
      });
    }
    setRows((prev) => [...prev, ...newRows]);
  };

  const deleteRow = (id: string) => {
    setRows((prev) => prev.filter((row) => row.id !== id));
  };

  const handlePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    rowId: string,
    field: keyof LaserPartRow
  ) => {
    const pastedText = e.clipboardData.getData('text');
    const lines = pastedText.split('\n').filter((line) => line.trim());

    if (lines.length > 1 || pastedText.includes('\t')) {
      e.preventDefault();

      const currentRowIndex = rows.findIndex((r) => r.id === rowId);
      if (currentRowIndex === -1) return;

      const newRows: LaserPartRow[] = [];
      lines.forEach((line, lineIndex) => {
        const cells = line.split('\t');
        const rowIndex = currentRowIndex + lineIndex;

        if (rowIndex < rows.length) {
          const updatedRow = { ...rows[rowIndex] };
          if (cells[0] !== undefined) updatedRow.partName = cells[0].trim();
          if (cells[1] !== undefined)
            updatedRow.length = parseFloat(cells[1]) || 0;
          if (cells[2] !== undefined)
            updatedRow.width = parseFloat(cells[2]) || 0;
          if (cells[3] !== undefined)
            updatedRow.thickness = parseFloat(cells[3]) || 0;
          if (cells[4] !== undefined)
            updatedRow.smallHoles = parseFloat(cells[4]) || 0;
          if (cells[5] !== undefined)
            updatedRow.bigHoles = parseFloat(cells[5]) || 0;
          if (cells[6] !== undefined)
            updatedRow.bends = parseFloat(cells[6]) || 0;

          rows[rowIndex] = updatedRow;
        } else {
          newRows.push({
            id: Date.now().toString() + lineIndex,
            partName: cells[0]?.trim() || '',
            length: parseFloat(cells[1]) || 0,
            width: parseFloat(cells[2]) || 0,
            thickness: parseFloat(cells[3]) || 0,
            materialType: null,
            material: null,
            smallHoles: parseFloat(cells[4]) || 0,
            bigHoles: parseFloat(cells[5]) || 0,
            bends: parseFloat(cells[6]) || 0,
            hasGrooves: false,
            groovesCount: 0,
            groovesLength: 0,
            groovesDepth: 0,
            hasChamfers: false,
            hasThreading: false,
            threadingCount: 0,
            threadingMethod: 'manual',
            threadingHoleDiameter: 0,
            toWelding: false,
            paintColor: null,
            paintSides: 'one',
          });
        }
      });

      setRows([...rows, ...newRows]);
    }
  };

  const clearAll = () => {
    setRows([
      {
        id: Date.now().toString(),
        partName: '',
        length: 0,
        width: 0,
        thickness: 0,
        materialType: null,
        material: null,
        smallHoles: 0,
        bigHoles: 0,
        bends: 0,
        hasGrooves: false,
        groovesCount: 0,
        groovesLength: 0,
        groovesDepth: 0,
        hasChamfers: false,
        hasThreading: false,
        threadingCount: 0,
        threadingMethod: 'manual',
        threadingHoleDiameter: 0,
        toWelding: false,
        paintColor: null,
        paintSides: 'one',
      },
    ]);
  };

  const getSelectedColor = (colorId: string | null) => {
    if (!colorId) return null;
    return paintColors.find((c) => c.id === colorId) || null;
  };

  const getFilteredColors = (rowId: string) => {
    const searchTerm = (searchTerms[rowId] || '').toLowerCase();
    if (!searchTerm) return paintColors;
    return paintColors.filter(
      (color) =>
        color.name.toLowerCase().includes(searchTerm) ||
        color.erpCode.toLowerCase().includes(searchTerm) ||
        (color.colorCode && color.colorCode.toLowerCase().includes(searchTerm))
    );
  };

  const getAvailableMaterials = (
    thickness: number,
    materialType: 'aluminum' | 'steel' | 'zinc' | 'stainless' | null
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

  const generateArticleNumber = (index: number): string => {
    const part = rows[index];

    if (part && part.paintColor) {
      const color = getSelectedColor(part.paintColor);
      if (color && paintColorSequences[color.id] && projectNumber) {
        const sequenceNum = parseInt(paintColorSequences[color.id], 10);
        if (!isNaN(sequenceNum)) {
          let colorIndex = 0;
          for (let i = 0; i < index; i++) {
            if (rows[i].paintColor === part.paintColor) {
              colorIndex++;
            }
          }
          const newNum = sequenceNum + colorIndex + 1;
          const paddedSequence = newNum
            .toString()
            .padStart(paintColorSequences[color.id].length, '0');
          return `LL-${color.erpCode}-${projectNumber}-${paddedSequence}`;
        }
      }
      return '';
    }

    if (!projectNumber || !projectYear || !lastSequenceNumber) return '';

    const lastNum = parseInt(lastSequenceNumber, 10);
    if (isNaN(lastNum)) return '';

    let unpaintedIndex = 0;
    for (let i = 0; i < index; i++) {
      if (!rows[i].paintColor) {
        unpaintedIndex++;
      }
    }

    const newNum = lastNum + unpaintedIndex + 1;
    const paddedSequence = newNum
      .toString()
      .padStart(lastSequenceNumber.length, '0');

    return `LL-${projectNumber}-${projectYear}-${paddedSequence}`;
  };

  // Calculate prep and production times for all parts using laser calculator formulas
  const calculations = useMemo(() => {
    return rows.map((row, index) => {
      const articleNumber = generateArticleNumber(index);
      const material = getSelectedMaterial(row.material);
      const paintColor = getSelectedColor(row.paintColor);

      // Weight calculation
      const baseArea = row.length * row.width; // mm²
      const volumeCm3 = (baseArea * row.thickness) / 1000; // cm³
      const volumeM3 = volumeCm3 / 1000000;
      const density =
        row.materialType === 'aluminum'
          ? 2.7
          : row.materialType === 'steel'
          ? 7.85
          : row.materialType === 'zinc'
          ? 7.14
          : 7.85;
      const weight = volumeM3 * density * 1000; // kg

      // Material usage and area calculation
      let materialUsage = 1.0;
      let partAreaM2 = baseArea / 1000000; // Default part area in m²

      if (material && row.width > 0 && row.length > 0) {
        const sheetWidth = material.width_mm;
        const sheetHeight = material.height_mm;
        const partsPerRow = Math.floor(sheetWidth / row.width);
        const partsPerColumn = Math.floor(sheetHeight / row.length);
        const partsPerSheet = partsPerRow * partsPerColumn;

        if (partsPerSheet > 0) {
          materialUsage = 1 / partsPerSheet;
          // Area consumed per part = sheet area / parts per sheet
          const sheetArea = sheetWidth * sheetHeight; // mm²
          partAreaM2 = sheetArea / partsPerSheet / 1000000; // m²
        }
      }

      // Laser cutting times (from calculator)
      const getThicknessFactor = (t: number, matType: string) => {
        const isSteel = matType === 'steel' || matType === 'stainless';
        if (isSteel) {
          if (t === 3) return 0.5;
          if (t === 4) return 0.58;
          if (t === 5) return 0.69;
          if (t === 6) return 0.82;
          if (t === 8) return 0.94;
          if (t === 10) return 1.35;
          if (t === 12) return 1.42;
          if (t === 15) return 1.67;
          if (t === 20) return 2.03;
        } else {
          if (t === 4) return 0.62;
          if (t === 5) return 0.76;
          if (t === 6) return 1.5;
          if (t === 8) return 1.68;
          if (t === 10) return 2.38;
          if (t === 12) return 2.4;
        }
        return 0;
      };

      const thicknessFactor = getThicknessFactor(
        row.thickness,
        row.materialType || 'steel'
      );
      const perimeter = (row.width + row.length) * 2;
      const smallHoleTime = row.smallHoles * 30;
      const largeHoleTime = row.bigHoles * 50;
      let laserProductionTime =
        (((perimeter + smallHoleTime + largeHoleTime) * thicknessFactor) /
          1000) *
        1.05;

      // Apply 0.8 multiplier for stainless steel
      if (row.materialType === 'stainless') {
        laserProductionTime = laserProductionTime * 0.8;
      }

      const laserPrepTime = 0.15; // Fixed prep time from calculator

      // R2 processing time (only for steel/stainless)
      let r2ProcessingTime = 0;
      if (row.materialType === 'steel' || row.materialType === 'stainless') {
        const actualPartAreaM2 = (row.length * row.width) / 1000000;
        const productionTime = Math.max(2, actualPartAreaM2 * 15);
        r2ProcessingTime = 0.3 + productionTime;
      }

      // Bending times (2 minutes prep if any bends)
      const getBendingMultiplier = (len: number) => {
        if (len <= 1000) return 0.15;
        if (len <= 2000) return 0.21;
        if (len <= 3000) return 0.3;
        if (len <= 4000) return 0.4;
        return 0.4;
      };
      const bendingMultiplier = getBendingMultiplier(row.length);
      const bendingPrepTime = row.bends > 0 ? 2 : 0;
      const bendingProductionTime = row.bends * bendingMultiplier;

      // HAAS combined time (grooves, threading if HAAS, chamfers/nuožulos)
      let haasPrepTime = 0;
      let haasProductionTime = 0;

      if (row.hasGrooves || row.hasThreading || row.hasChamfers) {
        haasPrepTime = 2; // Fixed prep time for HAAS operations

        // Grooves
        if (row.hasGrooves) {
          const singleGrooveWidth = row.groovesCount; // groovesCount is actually single groove width
          const grooveLength = row.groovesLength;
          const totalGrooveWidth = row.groovesDepth; // groovesDepth is actually total groove width

          if (
            singleGrooveWidth > 0 &&
            totalGrooveWidth > 0 &&
            grooveLength > 0
          ) {
            const estimatedNumberOfGrooves =
              totalGrooveWidth / singleGrooveWidth;
            const totalGrooveLengthMeters =
              (grooveLength * estimatedNumberOfGrooves) / 1000;
            haasProductionTime += totalGrooveLengthMeters * 2; // 2 min per meter
          }
        }

        // Threading (only if HAAS method)
        if (row.hasThreading && row.threadingMethod === 'haas') {
          // Enhanced threading calculation
          const baseDrillingTime = 0.5; // minutes per hole
          const threadDepth = row.threadingHoleDiameter * 1.5; // mm
          const depthFactor = threadDepth / row.thickness;
          const threadTime = baseDrillingTime * (1 + depthFactor * 0.3);
          haasProductionTime += row.threadingCount * threadTime;
        }

        // Chamfers (nuožulos)
        if (row.hasChamfers) {
          haasProductionTime += 2; // Fixed 2 minutes for chamfers
        }
      }

      // Manual threading (separate, only if thickness > 12mm and method is manual)
      let manualThreadingPrepTime = 0;
      let manualThreadingProductionTime = 0;
      if (row.hasThreading && row.threadingMethod === 'manual') {
        if (row.thickness > 12) {
          manualThreadingPrepTime = 1; // Drilling prep
          const drillingTime = row.threadingCount * 1.0; // 1 min per hole
          const baseDrillingTime = 0.5;
          const threadDepth = row.threadingHoleDiameter * 1.5;
          const depthFactor = threadDepth / row.thickness;
          const threadTime = baseDrillingTime * (1 + depthFactor * 0.3);
          manualThreadingProductionTime =
            drillingTime + row.threadingCount * threadTime;
        } else {
          // For thickness <= 12mm, force to HAAS and add to haasProductionTime
          const baseDrillingTime = 0.5;
          const threadDepth = row.threadingHoleDiameter * 1.5;
          const depthFactor = threadDepth / row.thickness;
          const threadTime = baseDrillingTime * (1 + depthFactor * 0.3);
          haasProductionTime += row.threadingCount * threadTime;
          if (!row.hasGrooves && !row.hasChamfers) {
            haasPrepTime = 2; // Add HAAS prep if not already set
          }
        }
      }

      // Painting cost - use actual part area, not sheet area consumed
      const actualPartAreaM2 = (row.length * row.width) / 1000000;
      const paintingMultiplier = row.paintSides === 'both' ? 2 : 1;
      const paintingCost =
        paintColor && actualPartAreaM2 > 0
          ? actualPartAreaM2 * paintColor.costPerM2 * paintingMultiplier
          : 0;

      const totalPrepTime =
        laserPrepTime +
        bendingPrepTime +
        haasPrepTime +
        manualThreadingPrepTime;
      const totalProductionTime =
        laserProductionTime +
        r2ProcessingTime +
        bendingProductionTime +
        haasProductionTime +
        manualThreadingProductionTime;

      return {
        partRow: {
          ...row,
          articleNumber,
        },
        laserPrepTime,
        laserProductionTime: laserProductionTime,
        r2ProcessingTime,
        bendingPrepTime,
        bendingProductionTime,
        haasPrepTime,
        haasProductionTime,
        manualThreadingPrepTime,
        manualThreadingProductionTime,
        paintingCost,
        totalPrepTime,
        totalProductionTime:
          laserProductionTime +
          r2ProcessingTime +
          bendingProductionTime +
          haasProductionTime +
          manualThreadingProductionTime,
        weight,
        area: partAreaM2,
        materialOutput: materialUsage,
      };
    });
  }, [
    rows,
    projectNumber,
    projectYear,
    lastSequenceNumber,
    paintColorSequences,
  ]);

  if (showResults) {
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
        <LaserBatchImportResults calculations={calculations} />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-visible">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Copy className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Laser Batch Import
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={clearAll}
              className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
            >
              Clear All
            </button>
            <button
              onClick={() => addRows(1)}
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
            >
              <Plus className="w-4 h-4" />
              Add Row
            </button>
            <button
              onClick={() => addRows(10)}
              className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
            >
              <Plus className="w-4 h-4" />
              Add 10 Rows
            </button>
          </div>
        </div>

        {/* Article Format Inputs */}
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-gray-700 font-medium">
              Article Format (LL-xxxx-xx-yyyy):
            </span>
          </div>
          <input
            type="text"
            value={projectNumber}
            onChange={(e) => setProjectNumber(e.target.value)}
            placeholder="Project (e.g., 123)"
            className="px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 w-40"
          />
          <span className="text-gray-500">-</span>
          <input
            type="text"
            value={projectYear}
            onChange={(e) => setProjectYear(e.target.value)}
            placeholder="Year (e.g., 24)"
            className="px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 w-32"
          />
          <span className="text-gray-500">-</span>
          <input
            type="text"
            value={lastSequenceNumber}
            onChange={(e) => setLastSequenceNumber(e.target.value)}
            placeholder="Last Seq (e.g., 04)"
            className="px-3 py-1.5 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 w-32"
          />
        </div>

        {/* Paint Color Sequences */}
        <div className="mt-3 flex items-start gap-3">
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
                      className="text-red-600 hover:text-red-800 text-xs"
                      title="Remove"
                    >
                      ×
                    </button>
                  </div>
                ) : null;
              })
            )}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto overflow-visible">
        <div className="space-y-4 p-4">
          {rows.map((row, index) => {
            const articleNumber = generateArticleNumber(index);
            return (
              <table key={row.id} className="w-full border-[3px] border-black">
                <tbody>
                  <tr>
                    <td className="px-3 py-2 text-sm text-gray-600" rowSpan={2}>
                      {index + 1}
                    </td>
                    <td className="px-3 py-2" rowSpan={2}>
                      <div className="text-sm font-mono text-gray-700 bg-gray-100 px-2 py-1 rounded">
                        {articleNumber || '-'}
                      </div>
                    </td>
                    <td className="px-3 py-2" rowSpan={2}>
                      <input
                        type="text"
                        value={row.partName}
                        onChange={(e) =>
                          updateRow(row.id, 'partName', e.target.value)
                        }
                        onPaste={(e) => handlePaste(e, row.id, 'partName')}
                        placeholder="Part name"
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </td>
                    <td className="px-3 py-1">
                      <div className="text-xs text-gray-500 mb-0.5">Width</div>
                      <input
                        type="number"
                        value={row.width || ''}
                        onChange={(e) =>
                          updateRow(
                            row.id,
                            'width',
                            parseFloat(e.target.value) || 0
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
                        value={row.thickness || ''}
                        onChange={(e) => {
                          const newThickness = parseFloat(e.target.value) || 0;
                          updateRow(row.id, 'thickness', newThickness);
                          if (newThickness !== row.thickness) {
                            updateRow(row.id, 'material', null);
                          }
                        }}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min={0}
                      />
                    </td>
                    <td className="px-3 py-1" rowSpan={2}>
                      <div className="text-xs text-gray-500 mb-0.5">
                        Material
                      </div>
                      <select
                        value={row.material || ''}
                        onChange={(e) =>
                          updateRow(row.id, 'material', e.target.value || null)
                        }
                        disabled={
                          !row.thickness ||
                          row.thickness <= 0 ||
                          !row.materialType
                        }
                        className={`w-full border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed mb-2 ${
                          !row.material && row.thickness > 0 && row.materialType
                            ? 'border-red-300 bg-red-50'
                            : 'border-gray-300'
                        }`}
                      >
                        <option value="">Choose material</option>
                        {getAvailableMaterials(
                          row.thickness,
                          row.materialType
                        ).map((material) => (
                          <option key={material.code} value={material.code}>
                            {material.code} - {material.description} (
                            {material.width_mm}x{material.height_mm}mm,{' '}
                            {material.grade})
                          </option>
                        ))}
                      </select>
                      <div className="text-xs text-gray-500 mb-0.5">Bends</div>
                      <input
                        type="number"
                        value={row.bends || ''}
                        onChange={(e) =>
                          updateRow(
                            row.id,
                            'bends',
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min={0}
                      />
                    </td>
                    <td className="px-3 py-1">
                      <div className="text-xs text-gray-500 mb-0.5">
                        Small Holes (5-12mm)
                      </div>
                      <input
                        type="number"
                        value={row.smallHoles || ''}
                        onChange={(e) =>
                          updateRow(
                            row.id,
                            'smallHoles',
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min={0}
                      />
                    </td>
                    <td className="px-3 py-1">
                      <div className="text-xs text-gray-500 mb-0.5">
                        Big Holes
                      </div>
                      <input
                        type="number"
                        value={row.bigHoles || ''}
                        onChange={(e) =>
                          updateRow(
                            row.id,
                            'bigHoles',
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min={0}
                      />
                    </td>
                    <td className="px-3 py-1" rowSpan={2}>
                      <div className="text-xs text-gray-500 mb-0.5">
                        Grioveliai (HAAS)
                      </div>
                      <input
                        type="checkbox"
                        checked={row.hasGrooves}
                        onChange={(e) =>
                          updateRow(row.id, 'hasGrooves', e.target.checked)
                        }
                        className="w-5 h-5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer mb-2"
                      />
                      {row.hasGrooves && (
                        <div className="space-y-1">
                          <input
                            type="number"
                            value={row.groovesCount || ''}
                            onChange={(e) =>
                              updateRow(
                                row.id,
                                'groovesCount',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Single groove width (mm)"
                          />
                          <input
                            type="number"
                            value={row.groovesLength || ''}
                            onChange={(e) =>
                              updateRow(
                                row.id,
                                'groovesLength',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Groove length (mm)"
                          />
                          <input
                            type="number"
                            value={row.groovesDepth || ''}
                            onChange={(e) =>
                              updateRow(
                                row.id,
                                'groovesDepth',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Total groove width (mm)"
                          />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-1" rowSpan={2}>
                      <div className="text-xs text-gray-500 mb-0.5">
                        Sriegiavimas
                      </div>
                      <input
                        type="checkbox"
                        checked={row.hasThreading}
                        onChange={(e) =>
                          updateRow(row.id, 'hasThreading', e.target.checked)
                        }
                        className="w-5 h-5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer mb-2"
                      />
                      {row.hasThreading && (
                        <div className="space-y-1">
                          <input
                            type="number"
                            value={row.threadingCount || ''}
                            onChange={(e) =>
                              updateRow(
                                row.id,
                                'threadingCount',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Count"
                          />
                          <select
                            value={row.threadingMethod}
                            onChange={(e) =>
                              updateRow(
                                row.id,
                                'threadingMethod',
                                e.target.value as 'manual' | 'haas'
                              )
                            }
                            className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                          >
                            {row.thickness > 12 ? (
                              <>
                                <option value="manual">Manual (DC 256)</option>
                                <option value="haas">HAAS (DC 112)</option>
                              </>
                            ) : (
                              <option value="haas">HAAS (DC 112)</option>
                            )}
                          </select>
                          <input
                            type="number"
                            value={row.threadingHoleDiameter || ''}
                            onChange={(e) =>
                              updateRow(
                                row.id,
                                'threadingHoleDiameter',
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="w-full border border-gray-300 rounded px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Hole ø mm"
                          />
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-1 relative" rowSpan={2}>
                      <div className="text-xs text-gray-500 mb-0.5">
                        Paint Color
                      </div>
                      <div className="relative mb-2">
                        <button
                          type="button"
                          onClick={() => {
                            if (openDropdownId === row.id) {
                              setOpenDropdownId(null);
                            } else {
                              setOpenDropdownId(row.id);
                              setSearchTerms({ ...searchTerms, [row.id]: '' });
                            }
                          }}
                          className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-left truncate"
                        >
                          {getSelectedColor(row.paintColor)?.erpCode || 'None'}
                        </button>

                        {openDropdownId === row.id && (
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
                                    value={searchTerms[row.id] || ''}
                                    onChange={(e) =>
                                      setSearchTerms({
                                        ...searchTerms,
                                        [row.id]: e.target.value,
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
                                    updateRow(row.id, 'paintColor', null);
                                    setOpenDropdownId(null);
                                  }}
                                  className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 text-xs text-gray-500 italic"
                                >
                                  No paint color
                                </button>
                                {getFilteredColors(row.id).length > 0 ? (
                                  getFilteredColors(row.id).map((color) => {
                                    const isSelected =
                                      row.paintColor === color.id;
                                    return (
                                      <button
                                        key={color.id}
                                        type="button"
                                        onClick={() => {
                                          updateRow(
                                            row.id,
                                            'paintColor',
                                            color.id
                                          );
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
                                  <div className="px-3 py-4 text-center text-xs text-gray-500">
                                    No colors found
                                  </div>
                                )}
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                      <div className="text-xs text-gray-500 mb-0.5">Sides</div>
                      <select
                        value={row.paintSides}
                        onChange={(e) =>
                          updateRow(
                            row.id,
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
                    <td className="px-3 py-1 text-center" rowSpan={2}>
                      <button
                        onClick={() => deleteRow(row.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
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
                        value={row.length || ''}
                        onChange={(e) =>
                          updateRow(
                            row.id,
                            'length',
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        min={0}
                      />
                    </td>
                    <td className="px-3 py-1">
                      <div className="text-xs text-gray-500 mb-0.5">Type</div>
                      <select
                        value={row.materialType || ''}
                        onChange={(e) => {
                          updateRow(
                            row.id,
                            'materialType',
                            e.target.value || null
                          );
                          updateRow(row.id, 'material', null);
                        }}
                        disabled={!row.thickness || row.thickness <= 0}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      >
                        <option value="">Type...</option>
                        <option value="aluminum">AL</option>
                        <option value="steel">Steel</option>
                        <option value="zinc">ZN</option>
                        <option value="stainless">NP</option>
                      </select>
                    </td>
                    <td className="px-3 py-1">
                      <div className="text-xs text-gray-500 mb-0.5">
                        Nuožulos?
                      </div>
                      <input
                        type="checkbox"
                        checked={row.hasChamfers}
                        onChange={(e) =>
                          updateRow(row.id, 'hasChamfers', e.target.checked)
                        }
                        className="w-5 h-5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                    <td className="px-3 py-1">
                      <div className="text-xs text-gray-500 mb-0.5">
                        Į suvirinimą?
                      </div>
                      <input
                        type="checkbox"
                        checked={row.toWelding}
                        onChange={(e) =>
                          updateRow(row.id, 'toWelding', e.target.checked)
                        }
                        className="w-5 h-5 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                      />
                    </td>
                  </tr>
                </tbody>
              </table>
            );
          })}
        </div>
      </div>

      <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between text-xs">
          <p className="flex items-center gap-1 text-gray-600">
            <Copy className="w-3 h-3" />
            Paste from Excel into first cell
          </p>
          <button
            onClick={() => setShowResults(true)}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Calculate & View Results
          </button>
        </div>
      </div>
    </div>
  );
};
