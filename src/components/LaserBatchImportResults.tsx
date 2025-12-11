import React from 'react';
import { FileSpreadsheet } from 'lucide-react';

interface LaserPartRow {
  id: string;
  partName: string;
  articleNumber: string;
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

interface LaserPartCalculation {
  partRow: LaserPartRow;
  laserPrepTime: number;
  laserProductionTime: number;
  r2ProcessingTime: number;
  bendingPrepTime: number;
  bendingProductionTime: number;
  haasPrepTime: number;
  haasProductionTime: number;
  manualThreadingPrepTime: number;
  manualThreadingProductionTime: number;
  paintingCost: number;
  totalPrepTime: number;
  totalProductionTime: number;
  weight: number;
  area: number;
  materialOutput: number;
}

interface LaserBatchImportResultsProps {
  calculations: LaserPartCalculation[];
}

const exportToTxtMaterial = async (calculations: LaserPartCalculation[]) => {
  // Check if any article numbers are missing
  const missingArticles = calculations.filter(
    (calc) => !calc.partRow.articleNumber
  );
  if (missingArticles.length > 0) {
    alert(
      'Cannot export: Some parts are missing article numbers. Please configure article format or paint color sequences.'
    );
    return;
  }

  let content = '';

  calculations.forEach((calc) => {
    const article = calc.partRow.articleNumber || '';
    const partName = calc.partRow.partName || '';
    const fop = '10'; // Default FOP value
    const materialCode = calc.partRow.material || '';
    const output = calc.materialOutput.toFixed(3).replace('.', ','); // Use 3 decimals and comma as decimal separator

    // Format: Article TAB PartName TAB FOP TAB MaterialCode TAB Output (using tabs)
    content += `${article}\t${partName}\t${fop}\t${materialCode}\t${output}\n`;
  });

  // Create blob
  const blob = new Blob([content], { type: 'text/plain' });

  // Check if File System Access API is supported
  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: `laser_material_export_${new Date()
          .toISOString()
          .slice(0, 10)}.txt`,
        types: [
          {
            description: 'Text Files',
            accept: { 'text/plain': ['.txt'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
    } catch (err) {
      // User cancelled or error occurred
      console.log('Export cancelled or failed:', err);
    }
  } else {
    // Fallback for browsers that don't support File System Access API
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laser_material_export_${new Date()
      .toISOString()
      .slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

const exportToTxtWeightInfo = async (calculations: LaserPartCalculation[]) => {
  // Check if any article numbers are missing
  const missingArticles = calculations.filter(
    (calc) => !calc.partRow.articleNumber
  );
  if (missingArticles.length > 0) {
    alert(
      'Cannot export: Some parts are missing article numbers. Please configure article format or paint color sequences.'
    );
    return;
  }

  let content = '';

  calculations.forEach((calc) => {
    const article = calc.partRow.articleNumber || '';
    const partName = calc.partRow.partName || '';
    const weight = calc.weight.toFixed(3).replace('.', ','); // 3 decimals with comma separator
    const additionalInfo = calc.partRow.toWelding ? 'Į suvirinimą' : '';

    // Format: Article TAB PartName TAB Weight TAB AdditionalInfo (using tabs)
    content += `${article}\t${partName}\t${weight}\t${additionalInfo}\n`;
  });

  // Create blob
  const blob = new Blob([content], { type: 'text/plain' });

  // Check if File System Access API is supported
  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: `laser_weight_info_export_${new Date()
          .toISOString()
          .slice(0, 10)}.txt`,
        types: [
          {
            description: 'Text Files',
            accept: { 'text/plain': ['.txt'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
    } catch (err) {
      // User cancelled or error occurred
      console.log('Export cancelled or failed:', err);
    }
  } else {
    // Fallback for browsers that don't support File System Access API
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laser_weight_info_export_${new Date()
      .toISOString()
      .slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

const exportToTxtAreaColor = async (calculations: LaserPartCalculation[]) => {
  // Check if any article numbers are missing
  const missingArticles = calculations.filter(
    (calc) => !calc.partRow.articleNumber
  );
  if (missingArticles.length > 0) {
    alert(
      'Cannot export: Some parts are missing article numbers. Please configure article format or paint color sequences.'
    );
    return;
  }

  let content = '';

  calculations.forEach((calc) => {
    const article = calc.partRow.articleNumber || '';
    const area = calc.area.toFixed(3).replace('.', ','); // 3 decimals with comma separator
    const colorCode = calc.partRow.paintColor || ''; // Paint color ID

    // Format: Article TAB Area TAB ColorCode (using tabs)
    content += `${article}\t${area}\t${colorCode}\n`;
  });

  // Create blob
  const blob = new Blob([content], { type: 'text/plain' });

  // Check if File System Access API is supported
  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: `laser_area_color_export_${new Date()
          .toISOString()
          .slice(0, 10)}.txt`,
        types: [
          {
            description: 'Text Files',
            accept: { 'text/plain': ['.txt'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
    } catch (err) {
      // User cancelled or error occurred
      console.log('Export cancelled or failed:', err);
    }
  } else {
    // Fallback for browsers that don't support File System Access API
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laser_area_color_export_${new Date()
      .toISOString()
      .slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

const exportToTxtOperations = async (calculations: LaserPartCalculation[]) => {
  // Check if any article numbers are missing
  const missingArticles = calculations.filter(
    (calc) => !calc.partRow.articleNumber
  );
  if (missingArticles.length > 0) {
    alert(
      'Cannot export: Some parts are missing article numbers. Please configure article format or paint color sequences.'
    );
    return;
  }

  let content = '';

  calculations.forEach((calc) => {
    const article = calc.partRow.articleNumber || '';
    let fopCounter = 10;

    // Laser cutting operation - DC 205
    if (calc.laserPrepTime > 0 || calc.laserProductionTime > 0) {
      const dc = '205';
      const prepTime = calc.laserPrepTime.toFixed(2).replace('.', ',');
      const prodTime = calc.laserProductionTime.toFixed(2).replace('.', ',');
      content += `${article}\t${fopCounter}\t${dc}\t${prepTime}\t${prodTime}\n`;
      fopCounter += 10;
    }

    // R2 processing - DC 208
    if (calc.r2ProcessingTime > 0) {
      const dc = '208';
      const prepTime = '0,30';
      const prodTime = Math.max(0, calc.r2ProcessingTime - 0.3)
        .toFixed(2)
        .replace('.', ',');
      content += `${article}\t${fopCounter}\t${dc}\t${prepTime}\t${prodTime}\n`;
      fopCounter += 10;
    }

    // HAAS operations (grooves/threading) - DC 112
    if (calc.haasPrepTime > 0 || calc.haasProductionTime > 0) {
      const dc = '112';
      const prepTime = calc.haasPrepTime.toFixed(2).replace('.', ',');
      const prodTime = calc.haasProductionTime.toFixed(2).replace('.', ',');
      content += `${article}\t${fopCounter}\t${dc}\t${prepTime}\t${prodTime}\n`;
      fopCounter += 10;
    }

    // Manual threading drilling - DC 252
    if (
      calc.manualThreadingPrepTime > 0 &&
      calc.partRow.hasThreading &&
      calc.partRow.threadingMethod === 'manual'
    ) {
      const dc = '252';
      const prepTime = '0,00';
      const prodTime = calc.manualThreadingPrepTime
        .toFixed(2)
        .replace('.', ',');
      content += `${article}\t${fopCounter}\t${dc}\t${prepTime}\t${prodTime}\n`;
      fopCounter += 10;
    }

    // Manual threading - DC 256
    if (calc.manualThreadingProductionTime > 0) {
      const dc = '256';
      const prepTime = '0,00';
      const prodTime = calc.manualThreadingProductionTime
        .toFixed(2)
        .replace('.', ',');
      content += `${article}\t${fopCounter}\t${dc}\t${prepTime}\t${prodTime}\n`;
      fopCounter += 10;
    }

    // Bending operation - DC 204
    if (calc.bendingPrepTime > 0 || calc.bendingProductionTime > 0) {
      const dc = '204';
      const prepTime = calc.bendingPrepTime.toFixed(2).replace('.', ',');
      const prodTime = calc.bendingProductionTime.toFixed(2).replace('.', ',');
      content += `${article}\t${fopCounter}\t${dc}\t${prepTime}\t${prodTime}\n`;
      fopCounter += 10;
    }

    // Painting operation - DC varies by color and material
    if (calc.paintingCost > 0) {
      // Determine painting DC based on color and material type
      let dc = '601'; // Default
      const colorId = calc.partRow.paintColor;
      const materialType = calc.partRow.materialType;

      if (colorId === 'r180') dc = '635';
      else if (colorId === 'r135') dc = '631';
      else if (colorId === 'r61') dc = '604';
      else if (colorId === 'r05' && materialType === 'steel') dc = '608';
      else if (materialType === 'zinc') dc = '646';

      const prepTime = '0,00';
      const prodTime = calc.paintingCost.toFixed(2).replace('.', ','); // Paint cost in production time column
      content += `${article}\t${fopCounter}\t${dc}\t${prepTime}\t${prodTime}\n`;
    }
  });

  // Create blob
  const blob = new Blob([content], { type: 'text/plain' });

  // Check if File System Access API is supported
  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: `laser_operations_export_${new Date()
          .toISOString()
          .slice(0, 10)}.txt`,
        types: [
          {
            description: 'Text Files',
            accept: { 'text/plain': ['.txt'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(blob);
      await writable.close();
    } catch (err) {
      // User cancelled or error occurred
      console.log('Export cancelled or failed:', err);
    }
  } else {
    // Fallback for browsers that don't support File System Access API
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laser_operations_export_${new Date()
      .toISOString()
      .slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

const LaserBatchImportResults: React.FC<LaserBatchImportResultsProps> = ({
  calculations,
}) => {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            Laser Batch Import Results
          </h3>
        </div>
      </div>

      <div className="p-4">
        {/* Export buttons */}
        <div className="mb-4 flex gap-2 flex-wrap">
          <button
            onClick={() => exportToTxtMaterial(calculations)}
            className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Material Template (.txt)
          </button>
          <button
            onClick={() => exportToTxtOperations(calculations)}
            className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Operations Template (.txt)
          </button>
          <button
            onClick={() => exportToTxtWeightInfo(calculations)}
            className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors text-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Weight & Info (.txt)
          </button>
          <button
            onClick={() => exportToTxtAreaColor(calculations)}
            className="flex items-center gap-2 px-3 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition-colors text-sm"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Area & Color (.txt)
          </button>
        </div>

        {/* Parts table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border border-gray-300">
                  Article
                </th>
                <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 border border-gray-300">
                  Part Name
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-blue-100">
                  Laser Prep
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-green-100">
                  Laser Prod
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-blue-100">
                  R2 Prep
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-green-100">
                  R2 Prod
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-blue-100">
                  Bending Prep
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-green-100">
                  Bending Prod
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-blue-100">
                  HAAS Prep
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-green-100">
                  HAAS Prod
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-blue-100">
                  Manual Thread Prep
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-green-100">
                  Manual Thread Prod
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300 bg-yellow-100">
                  Painting
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300">
                  Weight
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300">
                  Area (m²)
                </th>
                <th className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border border-gray-300">
                  Material Output
                </th>
              </tr>
            </thead>
            <tbody>
              {calculations.map((calc) => (
                <tr key={calc.partRow.id} className="hover:bg-gray-50">
                  <td className="px-3 py-2 text-xs font-mono text-blue-600 border border-gray-300">
                    {calc.partRow.articleNumber}
                  </td>
                  <td className="px-3 py-2 text-xs border border-gray-300">
                    {calc.partRow.partName}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-blue-50">
                    {calc.laserPrepTime.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-green-50">
                    {calc.laserProductionTime.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-blue-50">
                    {calc.r2ProcessingTime > 0 ? '0.30' : '0.00'}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-green-50">
                    {calc.r2ProcessingTime > 0
                      ? Math.max(0, calc.r2ProcessingTime - 0.3).toFixed(2)
                      : '0.00'}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-blue-50">
                    {calc.bendingPrepTime.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-green-50">
                    {calc.bendingProductionTime.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-blue-50">
                    {calc.haasPrepTime.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-green-50">
                    {calc.haasProductionTime.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-blue-50">
                    {calc.manualThreadingPrepTime.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-green-50">
                    {calc.manualThreadingProductionTime.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300 bg-yellow-50">
                    €{calc.paintingCost.toFixed(2)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300">
                    {calc.weight.toFixed(3)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300">
                    {calc.area.toFixed(3)}
                  </td>
                  <td className="px-3 py-2 text-xs text-center border border-gray-300">
                    {calc.materialOutput.toFixed(3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default LaserBatchImportResults;
