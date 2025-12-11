import React from 'react';
import { FileSpreadsheet } from 'lucide-react';

interface ElementRow {
  id: string;
  elementArticle: string;
  elementName: string;
  classification: string;
  materialArticle: string;
  materialName: string;
  usedForProduct: string;
  quantity: number;
}

interface ElementsResultsProps {
  rows: ElementRow[];
  hasInvalidRows: boolean;
  assemblyLineValue: string;
}

const exportToTxt = async (rows: ElementRow[]) => {
  // Filter out empty rows (rows with no data)
  const validRows = rows.filter(
    (row) =>
      row.elementArticle.trim() ||
      row.elementName.trim() ||
      row.materialArticle.trim() ||
      row.quantity > 0
  );

  if (validRows.length === 0) {
    alert('No data to export. Please add element data first.');
    return;
  }

  let content = '';

  validRows.forEach((row) => {
    const elementArticle = row.elementArticle.trim();
    const elementName = row.elementName.trim();
    const fop = '10'; // default value 10
    const materialArticle = row.materialArticle.trim();
    const quantity = row.quantity.toFixed(3).replace('.', ','); // 3 decimals with comma separator

    // Format: ElementArticle TAB ElementName TAB 10 TAB MaterialArticle TAB Quantity (using tabs)
    content += `${elementArticle}\t${elementName}\t${fop}\t${materialArticle}\t${quantity}\n`;
  });

  // Create blob
  const blob = new Blob([content], { type: 'text/plain' });

  // Check if File System Access API is supported
  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: `elements_bom_${new Date()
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
    a.download = `elements_bom_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

const exportDC = async (rows: ElementRow[], assemblyLine: string) => {
  // Get unique element articles
  const validRows = rows.filter(
    (row) =>
      row.elementArticle.trim() ||
      row.elementName.trim() ||
      row.materialArticle.trim() ||
      row.quantity > 0
  );

  if (validRows.length === 0) {
    alert('No data to export. Please add element data first.');
    return;
  }

  const uniqueElements = Array.from(
    new Set(validRows.map((row) => row.elementArticle.trim()).filter((a) => a))
  );

  if (uniqueElements.length === 0) {
    alert('No unique elements found to export.');
    return;
  }

  let content = '';

  // Add FOP10 rows for each unique element
  uniqueElements.forEach((elementArticle) => {
    const fop = '10';
    const dc = '701'; // default DC for FOP10
    const prepTime = '10'; // default 10 min
    const prodTime = '120'; // default 120 min
    const fTime = '3'; // default 3 for FOP10

    content += `${elementArticle}\t${fop}\t${dc}\t${prepTime}\t${prodTime}\t${fTime}\n`;
  });

  // Add FOP20 rows for each unique element
  uniqueElements.forEach((elementArticle) => {
    const fop = '20';
    const dc = assemblyLine; // user input for FOP20
    const prepTime = '10'; // default 10 min
    const prodTime = '120'; // default 120 min
    const fTime = '2'; // default 2 for FOP20

    content += `${elementArticle}\t${fop}\t${dc}\t${prepTime}\t${prodTime}\t${fTime}\n`;
  });

  // Create blob
  const blob = new Blob([content], { type: 'text/plain' });

  // Check if File System Access API is supported
  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: `elements_dc_${new Date()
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
    a.download = `elements_dc_${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
};

export const ElementsResults: React.FC<ElementsResultsProps> = ({
  rows,
  hasInvalidRows,
  assemblyLineValue,
}) => {
  // Filter valid rows for display
  const validRows = rows.filter(
    (row) =>
      row.elementArticle.trim() ||
      row.elementName.trim() ||
      row.materialArticle.trim() ||
      row.quantity > 0
  );

  // Group rows by element article and assign sequence numbers
  const elementArticles = Array.from(
    new Set(validRows.map((row) => row.elementArticle.trim()).filter((a) => a))
  );
  const getElementSequence = (elementArticle: string) => {
    const index = elementArticles.indexOf(elementArticle.trim());
    return index >= 0 ? index + 1 : null;
  };

  // Sort validRows by element sequence
  const sortedRows = [...validRows].sort((a, b) => {
    const seqA = getElementSequence(a.elementArticle) || 0;
    const seqB = getElementSequence(b.elementArticle) || 0;
    return seqA - seqB;
  });

  // Calculate totals
  const totalQuantity = sortedRows.reduce((sum, row) => sum + row.quantity, 0);

  if (sortedRows.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-900">BOM Results</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if (confirm('Clear all results?')) {
                  window.location.reload();
                }
              }}
              className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
            >
              Clear
            </button>
            <button
              onClick={() => {
                if (hasInvalidRows) {
                  alert(
                    'Cannot export! Fix errors: All required fields must be filled and "Naudojama gaminiui" must be empty.'
                  );
                  return;
                }
                exportToTxt(rows);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded transition-colors text-sm ${
                hasInvalidRows
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
              disabled={hasInvalidRows}
            >
              Export BOM (.txt)
            </button>
            <button
              onClick={() => {
                if (hasInvalidRows) {
                  alert(
                    'Cannot export! Fix errors: All required fields must be filled and "Naudojama gaminiui" must be empty.'
                  );
                  return;
                }
                if (!assemblyLineValue.trim()) {
                  alert(
                    'Cannot export DC! Please fill in the Surinkimo linija value.'
                  );
                  return;
                }
                exportDC(rows, assemblyLineValue);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded transition-colors text-sm ${
                hasInvalidRows || !assemblyLineValue.trim()
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
              disabled={hasInvalidRows || !assemblyLineValue.trim()}
            >
              Export DC (.txt)
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-gray-700">
                Seq
              </th>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-gray-700">
                #
              </th>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-gray-700">
                El. art.
              </th>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-gray-700">
                El. pav.
              </th>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-gray-700">
                Žal. art.
              </th>
              <th className="px-2 py-1.5 text-right text-xs font-semibold text-gray-700">
                Kiekis
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {sortedRows.map((row, index) => (
              <tr
                key={row.id}
                className="hover:bg-gray-50"
                style={{ height: '40px' }}
              >
                <td
                  className="px-2 text-xs text-blue-600 font-semibold"
                  style={{ height: '40px' }}
                >
                  {getElementSequence(row.elementArticle) || '-'}
                </td>
                <td
                  className="px-2 text-xs text-gray-600"
                  style={{ height: '40px' }}
                >
                  {index + 1}
                </td>
                <td
                  className="px-2 text-xs font-mono text-gray-700"
                  style={{ height: '40px' }}
                >
                  {row.elementArticle}
                </td>
                <td
                  className="px-2 text-xs text-gray-900"
                  style={{ height: '40px' }}
                >
                  {row.elementName}
                </td>
                <td
                  className="px-2 text-xs text-gray-700"
                  style={{ height: '40px' }}
                >
                  {row.materialArticle}
                </td>
                <td
                  className="px-2 text-xs text-right text-gray-900"
                  style={{ height: '40px' }}
                >
                  {row.quantity.toFixed(3)}
                </td>
              </tr>
            ))}
            <tr className="bg-blue-50 font-semibold" style={{ height: '40px' }}>
              <td
                colSpan={5}
                className="px-2 text-xs text-right text-gray-700"
                style={{ height: '40px' }}
              >
                Total:
              </td>
              <td
                className="px-2 text-xs text-right text-gray-900"
                style={{ height: '40px' }}
              >
                {totalQuantity.toFixed(3)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
