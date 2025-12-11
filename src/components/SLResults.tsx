import React from 'react';
import { FileSpreadsheet } from 'lucide-react';

interface SLRow {
  id: string;
  article: string;
  name: string;
  usedForProduct: string;
  quantity: number;
}

interface SLResultsProps {
  rows: SLRow[];
  hasInvalidRows: boolean;
  projectNumber: string;
  year: string;
  lastSLArticle: string;
  komplektavimasDC: string;
  komplektavimasPrepTime: string;
  komplektavimasProdTime: string;
  surinkimasDC: string;
  surinkimasPrepTime: string;
  surinkimasProdTime: string;
}

export const SLResults: React.FC<SLResultsProps> = ({
  rows,
  hasInvalidRows,
  projectNumber,
  year,
  lastSLArticle,
  komplektavimasDC,
  komplektavimasPrepTime,
  komplektavimasProdTime,
  surinkimasDC,
  surinkimasPrepTime,
  surinkimasProdTime,
}) => {
  // Filter valid rows for display
  const validRows = rows.filter(
    (row) =>
      row.article.trim() ||
      row.name.trim() ||
      row.usedForProduct.trim() ||
      row.quantity > 0
  );

  // Sort by usedForProduct (naudojama gaminiui) to group items by product
  const sortedRows = [...validRows].sort((a, b) =>
    a.usedForProduct.localeCompare(b.usedForProduct)
  );

  // Generate SL articles - one unique SL article per unique "Naudojama gaminiui"
  const startNumber = parseInt(lastSLArticle) || 0;
  const uniqueProducts: string[] = [];
  const productToSLArticle: { [key: string]: string } = {};

  sortedRows.forEach((row) => {
    const product = row.usedForProduct.trim();
    if (product && !uniqueProducts.includes(product)) {
      uniqueProducts.push(product);
      const slNumber = startNumber + uniqueProducts.length;
      productToSLArticle[product] = `SL-${projectNumber}-${year}-${slNumber
        .toString()
        .padStart(4, '0')}`;
    }
  });

  const rowsWithSLArticles = sortedRows.map((row) => ({
    ...row,
    slArticle: productToSLArticle[row.usedForProduct.trim()] || '',
  }));

  // Calculate totals
  const totalQuantity = rowsWithSLArticles.reduce(
    (sum, row) => sum + row.quantity,
    0
  );

  // Export function for SLBOM
  const exportSLBOM = async (
    rows: SLRow[],
    projectNumber: string,
    year: string,
    lastSLArticle: string
  ) => {
    const validRows = rows.filter(
      (row) =>
        row.article.trim() &&
        row.name.trim() &&
        row.usedForProduct.trim() &&
        row.quantity > 0
    );

    const sortedRows = [...validRows].sort((a, b) =>
      a.usedForProduct.localeCompare(b.usedForProduct)
    );

    const startNumber = parseInt(lastSLArticle) || 0;
    const uniqueProducts: string[] = [];
    const productToSLArticle: { [key: string]: string } = {};

    sortedRows.forEach((row) => {
      const product = row.usedForProduct.trim();
      if (product && !uniqueProducts.includes(product)) {
        uniqueProducts.push(product);
        const slNumber = startNumber + uniqueProducts.length;
        productToSLArticle[product] = `SL-${projectNumber}-${year}-${slNumber
          .toString()
          .padStart(4, '0')}`;
      }
    });

    let content = '';
    sortedRows.forEach((row) => {
      const slArticle = productToSLArticle[row.usedForProduct.trim()];
      const name = row.usedForProduct.trim();
      const fop = '10';
      const article = row.article;
      const quantity = row.quantity.toFixed(3).replace('.', ',');

      content += `${slArticle}\t${name}\t${fop}\t${article}\t${quantity}\n`;
    });

    try {
      // Use File System Access API for custom name and location
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: 'SLBOM.txt',
        types: [
          {
            description: 'Text Files',
            accept: { 'text/plain': ['.txt'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
    } catch (err) {
      // Fallback if File System Access API is not supported or user cancels
      if ((err as Error).name !== 'AbortError') {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'SLBOM.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    }
  };

  // Export function for SL_DC
  const exportSLDC = async (
    rows: SLRow[],
    projectNumber: string,
    year: string,
    lastSLArticle: string
  ) => {
    const validRows = rows.filter(
      (row) =>
        row.article.trim() &&
        row.name.trim() &&
        row.usedForProduct.trim() &&
        row.quantity > 0
    );

    const sortedRows = [...validRows].sort((a, b) =>
      a.usedForProduct.localeCompare(b.usedForProduct)
    );

    const startNumber = parseInt(lastSLArticle) || 0;
    const uniqueProducts: string[] = [];
    const productToSLArticle: { [key: string]: string } = {};

    sortedRows.forEach((row) => {
      const product = row.usedForProduct.trim();
      if (product && !uniqueProducts.includes(product)) {
        uniqueProducts.push(product);
        const slNumber = startNumber + uniqueProducts.length;
        productToSLArticle[product] = `SL-${projectNumber}-${year}-${slNumber
          .toString()
          .padStart(4, '0')}`;
      }
    });

    let content = '';

    // Get unique SL articles
    const uniqueSLArticles = [...new Set(Object.values(productToSLArticle))];

    uniqueSLArticles.forEach((slArticle) => {
      // FOP 10 - Komplektavimas
      if (komplektavimasDC.trim()) {
        const dc = komplektavimasDC;
        const prepTime = komplektavimasPrepTime.replace('.', ',');
        const prodTime = komplektavimasProdTime.replace('.', ',');
        content += `${slArticle}\t10\t${dc}\t${prepTime}\t${prodTime}\n`;
      }

      // FOP 20 - Surinkimas
      if (surinkimasDC.trim()) {
        const dc = surinkimasDC;
        const prepTime = surinkimasPrepTime.replace('.', ',');
        const prodTime = surinkimasProdTime.replace('.', ',');
        content += `${slArticle}\t20\t${dc}\t${prepTime}\t${prodTime}\n`;
      }
    });

    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: 'SL_DC.txt',
        types: [
          {
            description: 'Text Files',
            accept: { 'text/plain': ['.txt'] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(content);
      await writable.close();
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'SL_DC.txt';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    }
  };

  if (rowsWithSLArticles.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
      <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-900">SL Results</h3>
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
                    'Cannot export! Fix errors: All fields must be filled.'
                  );
                  return;
                }
                if (
                  !projectNumber.trim() ||
                  !year.trim() ||
                  !lastSLArticle.trim()
                ) {
                  alert(
                    'Cannot export! Please fill in Project Number, Year, and Last SL Article #.'
                  );
                  return;
                }
                exportSLBOM(rows, projectNumber, year, lastSLArticle);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded transition-colors text-sm ${
                hasInvalidRows ||
                !projectNumber.trim() ||
                !year.trim() ||
                !lastSLArticle.trim()
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
              disabled={
                hasInvalidRows ||
                !projectNumber.trim() ||
                !year.trim() ||
                !lastSLArticle.trim()
              }
            >
              Export SLBOM (.txt)
            </button>
            <button
              onClick={() => {
                if (hasInvalidRows) {
                  alert(
                    'Cannot export! Fix errors: All fields must be filled.'
                  );
                  return;
                }
                if (
                  !projectNumber.trim() ||
                  !year.trim() ||
                  !lastSLArticle.trim()
                ) {
                  alert(
                    'Cannot export! Please fill in Project Number, Year, and Last SL Article #.'
                  );
                  return;
                }
                if (!komplektavimasDC.trim() && !surinkimasDC.trim()) {
                  alert(
                    'Cannot export! Please fill in at least one operation (Komplektavimas or Surinkimas) DC value.'
                  );
                  return;
                }
                exportSLDC(rows, projectNumber, year, lastSLArticle);
              }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded transition-colors text-sm ${
                hasInvalidRows ||
                !projectNumber.trim() ||
                !year.trim() ||
                !lastSLArticle.trim() ||
                (!komplektavimasDC.trim() && !surinkimasDC.trim())
                  ? 'bg-gray-400 text-gray-200 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
              disabled={
                hasInvalidRows ||
                !projectNumber.trim() ||
                !year.trim() ||
                !lastSLArticle.trim() ||
                (!komplektavimasDC.trim() && !surinkimasDC.trim())
              }
            >
              Export SL_DC (.txt)
            </button>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-gray-700">
                #
              </th>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-blue-700 bg-blue-50">
                Seq
              </th>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-blue-700 bg-blue-50">
                SL Article
              </th>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-gray-700">
                Artikulas
              </th>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-gray-700">
                Pavadinimas
              </th>
              <th className="px-2 py-1.5 text-left text-xs font-semibold text-gray-700">
                Naud. gam.
              </th>
              <th className="px-2 py-1.5 text-right text-xs font-semibold text-gray-700">
                Kiekis
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {rowsWithSLArticles.map((row, index) => {
              const product = row.usedForProduct.trim();
              const sequenceNumber = uniqueProducts.indexOf(product) + 1;
              return (
                <tr
                  key={row.id}
                  className="hover:bg-gray-50"
                  style={{ height: '40px' }}
                >
                  <td
                    className="px-2 text-xs text-gray-600"
                    style={{ height: '40px' }}
                  >
                    {index + 1}
                  </td>
                  <td
                    className="px-2 text-xs font-semibold text-blue-600 bg-blue-50"
                    style={{ height: '40px' }}
                  >
                    {sequenceNumber}
                  </td>
                  <td
                    className="px-2 text-xs font-mono text-blue-600 font-semibold bg-blue-50"
                    style={{ height: '40px' }}
                  >
                    {row.slArticle}
                  </td>
                  <td
                    className="px-2 text-xs font-mono text-gray-700"
                    style={{ height: '40px' }}
                  >
                    {row.article}
                  </td>
                  <td
                    className="px-2 text-xs text-gray-900"
                    style={{ height: '40px' }}
                  >
                    {row.name}
                  </td>
                  <td
                    className="px-2 text-xs text-gray-700"
                    style={{ height: '40px' }}
                  >
                    {row.usedForProduct}
                  </td>
                  <td
                    className="px-2 text-xs text-right text-gray-900"
                    style={{ height: '40px' }}
                  >
                    {row.quantity.toFixed(3)}
                  </td>
                </tr>
              );
            })}
            <tr className="bg-blue-50 font-semibold" style={{ height: '40px' }}>
              <td
                colSpan={6}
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
