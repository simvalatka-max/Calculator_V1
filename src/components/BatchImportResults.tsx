import React from 'react';
import { FileSpreadsheet } from 'lucide-react';

interface PartRow {
  id: string;
  partName: string;
  articleNumber: string;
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

interface PartCalculation {
  partRow: PartRow;
  punchingPrepTime: number;
  punchingProductionTime: number;
  bendingPrepTime: number;
  bendingProductionTime: number;
  weldingPrepTime: number;
  weldingProductionTime: number;
  paintingCost: number;
  totalPrepTime: number;
  totalProductionTime: number;
  weight: number;
  area: number;
  materialOutput: number;
}

interface BatchImportResultsProps {
  calculations: PartCalculation[];
}

const exportToTxtMaterial = async (calculations: PartCalculation[]) => {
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
        suggestedName: `material_export_${new Date()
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
    a.download = `material_export_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

const exportToTxtWeightInfo = async (calculations: PartCalculation[]) => {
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
        suggestedName: `weight_info_export_${new Date()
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
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

const exportToTxtAreaColor = async (calculations: PartCalculation[]) => {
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
        suggestedName: `area_color_export_${new Date()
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
    a.download = `area_color_export_${new Date()
      .toISOString()
      .slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

const exportToTxtOperations = async (calculations: PartCalculation[]) => {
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

    // Punching operation - DC 209
    if (calc.punchingPrepTime > 0 || calc.punchingProductionTime > 0) {
      const dc = '209';
      const prepTime = calc.punchingPrepTime.toFixed(2).replace('.', ',');
      const prodTime = calc.punchingProductionTime.toFixed(2).replace('.', ',');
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

    // Welding operation - DC 207
    if (calc.weldingPrepTime > 0 || calc.weldingProductionTime > 0) {
      const dc = '207';
      const prepTime = calc.weldingPrepTime.toFixed(2).replace('.', ',');
      const prodTime = calc.weldingProductionTime.toFixed(2).replace('.', ',');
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
      else if (colorId === 'r05' && materialType === 'stainless') dc = '608';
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
        suggestedName: `operations_export_${new Date()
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
    a.download = `operations_export_${new Date()
      .toISOString()
      .slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

export const BatchImportResults: React.FC<BatchImportResultsProps> = ({
  calculations,
}) => {
  const totalPrepTime = calculations.reduce(
    (sum, calc) => sum + calc.totalPrepTime,
    0
  );
  const totalProductionTime = calculations.reduce(
    (sum, calc) => sum + calc.totalProductionTime,
    0
  );
  const totalPaintingCost = calculations.reduce(
    (sum, calc) => sum + calc.paintingCost,
    0
  );
  const totalWeight = calculations.reduce((sum, calc) => sum + calc.weight, 0);
  const totalArea = calculations.reduce((sum, calc) => sum + calc.area, 0);
  const totalMaterialOutput = calculations.reduce(
    (sum, calc) => sum + calc.materialOutput,
    0
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-900">
              Batch Import Results
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => exportToTxtMaterial(calculations)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors text-sm"
            >
              Export Material Template (.txt)
            </button>
            <button
              onClick={() => exportToTxtOperations(calculations)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors text-sm"
            >
              Export Operations Template (.txt)
            </button>
            <button
              onClick={() => exportToTxtWeightInfo(calculations)}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors text-sm"
            >
              Export Weight & Info (.txt)
            </button>
            <button
              onClick={() => exportToTxtAreaColor(calculations)}
              className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 transition-colors text-sm"
            >
              Export Area & Color (.txt)
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th
                className="px-3 py-2 text-left text-xs font-semibold text-gray-700"
                rowSpan={2}
              >
                #
              </th>
              <th
                className="px-3 py-2 text-left text-xs font-semibold text-gray-700"
                rowSpan={2}
              >
                Article
              </th>
              <th
                className="px-3 py-2 text-left text-xs font-semibold text-gray-700"
                rowSpan={2}
              >
                Part Name
              </th>
              <th
                className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border-x"
                colSpan={2}
              >
                Punching (min)
              </th>
              <th
                className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border-x"
                colSpan={2}
              >
                Bending (min)
              </th>
              <th
                className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border-x"
                colSpan={2}
              >
                Welding (min)
              </th>
              <th
                className="px-3 py-2 text-center text-xs font-semibold text-gray-700 border-x"
                colSpan={2}
              >
                Painting €
              </th>
              <th
                className="px-3 py-2 text-right text-xs font-semibold text-gray-700"
                rowSpan={2}
              >
                Weight kg
              </th>
              <th
                className="px-3 py-2 text-right text-xs font-semibold text-gray-700"
                rowSpan={2}
              >
                Area m²
              </th>
              <th
                className="px-3 py-2 text-right text-xs font-semibold text-gray-700"
                rowSpan={2}
              >
                Material Output
              </th>
            </tr>
            <tr>
              <th className="px-2 py-1 text-right text-xs font-medium text-gray-600 bg-blue-50">
                Prep
              </th>
              <th className="px-2 py-1 text-right text-xs font-medium text-gray-600 bg-green-50 border-r">
                Prod
              </th>
              <th className="px-2 py-1 text-right text-xs font-medium text-gray-600 bg-blue-50">
                Prep
              </th>
              <th className="px-2 py-1 text-right text-xs font-medium text-gray-600 bg-green-50 border-r">
                Prod
              </th>
              <th className="px-2 py-1 text-right text-xs font-medium text-gray-600 bg-blue-50">
                Prep
              </th>
              <th className="px-2 py-1 text-right text-xs font-medium text-gray-600 bg-green-50 border-r">
                Prod
              </th>
              <th className="px-2 py-1 text-right text-xs font-medium text-gray-600 bg-orange-50">
                Col 1
              </th>
              <th className="px-2 py-1 text-right text-xs font-medium text-gray-600 bg-orange-50 border-r">
                Col 2
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {calculations.map((calc, index) => (
              <tr key={calc.partRow.id} className="hover:bg-gray-50">
                <td className="px-3 py-2 text-sm text-gray-600">{index + 1}</td>
                <td className="px-3 py-2 text-sm font-mono text-gray-700">
                  {calc.partRow.articleNumber}
                </td>
                <td className="px-3 py-2 text-sm text-gray-900">
                  {calc.partRow.partName}
                </td>
                <td className="px-2 py-2 text-sm text-right text-gray-900 bg-blue-50">
                  {calc.punchingPrepTime.toFixed(2)}
                </td>
                <td className="px-2 py-2 text-sm text-right text-gray-900 bg-green-50 border-r">
                  {calc.punchingProductionTime.toFixed(2)}
                </td>
                <td className="px-2 py-2 text-sm text-right text-gray-900 bg-blue-50">
                  {calc.bendingPrepTime.toFixed(2)}
                </td>
                <td className="px-2 py-2 text-sm text-right text-gray-900 bg-green-50 border-r">
                  {calc.bendingProductionTime.toFixed(2)}
                </td>
                <td className="px-2 py-2 text-sm text-right text-gray-900 bg-blue-50">
                  {calc.weldingPrepTime.toFixed(2)}
                </td>
                <td className="px-2 py-2 text-sm text-right text-gray-900 bg-green-50 border-r">
                  {calc.weldingProductionTime.toFixed(2)}
                </td>
                <td className="px-2 py-2 text-sm text-right text-gray-900 bg-orange-50">
                  0.00
                </td>
                <td className="px-2 py-2 text-sm text-right text-gray-900 bg-orange-50 border-r">
                  €{calc.paintingCost.toFixed(2)}
                </td>
                <td className="px-3 py-2 text-sm text-right text-gray-900">
                  {calc.weight.toFixed(2)}
                </td>
                <td className="px-3 py-2 text-sm text-right text-gray-900">
                  {calc.area.toFixed(2)}
                </td>
                <td className="px-3 py-2 text-sm text-right text-gray-900 font-medium">
                  {calc.materialOutput.toFixed(3)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
