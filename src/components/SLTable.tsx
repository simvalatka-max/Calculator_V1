import React, { useState } from 'react';
import { Plus, Trash2, Copy } from 'lucide-react';
import { SLResults } from './SLResults';

interface SLRow {
  id: string;
  article: string;
  name: string;
  usedForProduct: string;
  quantity: number;
}

export const SLTable: React.FC = () => {
  const [projectNumber, setProjectNumber] = useState('');
  const [year, setYear] = useState('');
  const [lastSLArticle, setLastSLArticle] = useState('');

  // Komplektavimas inputs
  const [komplektavimasDC, setKomplektavimasDC] = useState('');
  const [komplektavimasPrepTime, setKomplektavimasPrepTime] = useState('');
  const [komplektavimasProdTime, setKomplektavimasProdTime] = useState('');

  // Surinkimas inputs
  const [surinkimasDC, setSurinkimasDC] = useState('');
  const [surinkimasPrepTime, setSurinkimasPrepTime] = useState('');
  const [surinkimasProdTime, setSurinkimasProdTime] = useState('');

  const [rows, setRows] = useState<SLRow[]>([
    {
      id: '1',
      article: '',
      name: '',
      usedForProduct: '',
      quantity: 0,
    },
  ]);

  const updateRow = (
    id: string,
    field: keyof SLRow,
    value: string | number
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const isRowValid = (row: SLRow) => {
    // All fields are required
    return (
      row.article.trim() !== '' &&
      row.name.trim() !== '' &&
      row.usedForProduct.trim() !== '' &&
      row.quantity > 0
    );
  };

  const hasInvalidRows = () => {
    // Check if any row has data but is invalid
    return rows.some((row) => {
      const hasAnyData =
        row.article.trim() !== '' ||
        row.name.trim() !== '' ||
        row.usedForProduct.trim() !== '' ||
        row.quantity > 0;

      return hasAnyData && !isRowValid(row);
    });
  };

  const addRows = (count: number = 1) => {
    const newRows: SLRow[] = [];
    for (let i = 0; i < count; i++) {
      newRows.push({
        id: Date.now().toString() + i,
        article: '',
        name: '',
        usedForProduct: '',
        quantity: 0,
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
    field: keyof SLRow
  ) => {
    const pastedText = e.clipboardData.getData('text');
    const lines = pastedText.split('\n').filter((line) => line.trim());

    if (lines.length > 1 || pastedText.includes('\t')) {
      e.preventDefault();

      const currentRowIndex = rows.findIndex((r) => r.id === rowId);
      if (currentRowIndex === -1) return;

      const newRows: SLRow[] = [];
      lines.forEach((line, lineIndex) => {
        const cells = line.split('\t');
        const rowIndex = currentRowIndex + lineIndex;

        if (rowIndex < rows.length) {
          // Update existing row
          const updatedRow = { ...rows[rowIndex] };
          if (cells[0] !== undefined) updatedRow.article = cells[0].trim();
          if (cells[1] !== undefined) updatedRow.name = cells[1].trim();
          if (cells[2] !== undefined)
            updatedRow.usedForProduct = cells[2].trim();
          if (cells[3] !== undefined)
            updatedRow.quantity = parseFloat(cells[3]) || 0;

          rows[rowIndex] = updatedRow;
        } else {
          // Create new row
          newRows.push({
            id: Date.now().toString() + lineIndex,
            article: cells[0]?.trim() || '',
            name: cells[1]?.trim() || '',
            usedForProduct: cells[2]?.trim() || '',
            quantity: parseFloat(cells[3]) || 0,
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
        article: '',
        name: '',
        usedForProduct: '',
        quantity: 0,
      },
    ]);
  };

  return (
    <div>
      {/* Project Inputs - Full Width */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm mb-4">
        <div className="px-4 py-3 bg-purple-50">
          <div className="grid grid-cols-3 gap-4 max-w-3xl">
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Project Number
              </label>
              <input
                type="text"
                value={projectNumber}
                onChange={(e) => setProjectNumber(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Project #"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Year
              </label>
              <input
                type="text"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="YYYY"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Last Used SL Article #
              </label>
              <input
                type="text"
                value={lastSLArticle}
                onChange={(e) => setLastSLArticle(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Last #"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Operations Inputs - Full Width */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm mb-4">
        <div className="px-4 py-3 bg-orange-50">
          <div className="grid grid-cols-2 gap-6">
            {/* Komplektavimas */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                Komplektavimas
              </h4>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    DC
                  </label>
                  <input
                    type="text"
                    value={komplektavimasDC}
                    onChange={(e) => setKomplektavimasDC(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="DC"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Prep. time
                  </label>
                  <input
                    type="text"
                    value={komplektavimasPrepTime}
                    onChange={(e) => setKomplektavimasPrepTime(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="min"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Prod. time
                  </label>
                  <input
                    type="text"
                    value={komplektavimasProdTime}
                    onChange={(e) => setKomplektavimasProdTime(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="min"
                  />
                </div>
              </div>
            </div>

            {/* Surinkimas */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                Surinkimas
              </h4>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    DC
                  </label>
                  <input
                    type="text"
                    value={surinkimasDC}
                    onChange={(e) => setSurinkimasDC(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="DC"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Prep. time
                  </label>
                  <input
                    type="text"
                    value={surinkimasPrepTime}
                    onChange={(e) => setSurinkimasPrepTime(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="min"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Prod. time
                  </label>
                  <input
                    type="text"
                    value={surinkimasProdTime}
                    onChange={(e) => setSurinkimasProdTime(e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                    placeholder="min"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Import and Results - Side by Side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Copy className="w-5 h-5 text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-900">
                  SL Import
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
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold text-gray-700 w-6">
                    #
                  </th>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold bg-green-100 text-green-800 border-x border-green-200">
                    Artikulas
                  </th>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold bg-green-100 text-green-800">
                    Pavadinimas
                  </th>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold bg-green-100 text-green-800 border-x border-green-200">
                    Naud. gam.
                  </th>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold bg-green-100 text-green-800 w-20">
                    Kiekis
                  </th>
                  <th className="px-2 py-1.5 text-center text-xs font-semibold text-gray-700 w-12">
                    Act.
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {rows.map((row, index) => {
                  const rowHasData =
                    row.article.trim() !== '' ||
                    row.name.trim() !== '' ||
                    row.usedForProduct.trim() !== '' ||
                    row.quantity > 0;

                  const rowIsInvalid = rowHasData && !isRowValid(row);
                  const rowBgClass = rowIsInvalid
                    ? 'bg-red-500 hover:bg-red-600'
                    : 'hover:bg-gray-50';

                  return (
                    <tr
                      key={row.id}
                      className={rowBgClass}
                      style={{ height: '40px' }}
                    >
                      <td
                        className="px-2 text-xs text-gray-600"
                        style={{ height: '40px' }}
                      >
                        {index + 1}
                      </td>
                      <td
                        className="px-1 bg-green-50 border-x border-green-100"
                        style={{ height: '40px' }}
                      >
                        <input
                          type="text"
                          value={row.article}
                          onChange={(e) =>
                            updateRow(row.id, 'article', e.target.value)
                          }
                          onPaste={(e) => handlePaste(e, row.id, 'article')}
                          className="w-full h-8 px-1.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-transparent bg-white"
                          placeholder="Article"
                        />
                      </td>
                      <td
                        className="px-1 bg-green-50"
                        style={{ height: '40px' }}
                      >
                        <input
                          type="text"
                          value={row.name}
                          onChange={(e) =>
                            updateRow(row.id, 'name', e.target.value)
                          }
                          className="w-full h-8 px-1.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-transparent bg-white"
                          placeholder="Name"
                        />
                      </td>
                      <td
                        className="px-1 bg-green-50 border-x border-green-100"
                        style={{ height: '40px' }}
                      >
                        <input
                          type="text"
                          value={row.usedForProduct}
                          onChange={(e) =>
                            updateRow(row.id, 'usedForProduct', e.target.value)
                          }
                          className="w-full h-8 px-1.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-transparent bg-white"
                          placeholder="Used for"
                        />
                      </td>
                      <td
                        className="px-1 bg-green-50"
                        style={{ height: '40px' }}
                      >
                        <input
                          type="number"
                          value={row.quantity || ''}
                          onChange={(e) =>
                            updateRow(
                              row.id,
                              'quantity',
                              parseFloat(e.target.value) || 0
                            )
                          }
                          className="w-full h-8 px-1.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-transparent bg-white"
                          placeholder="0"
                          step="0.001"
                        />
                      </td>
                      <td
                        className="px-1 text-center"
                        style={{ height: '40px' }}
                      >
                        <button
                          onClick={() => deleteRow(row.id)}
                          className="p-0.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                          title="Delete row"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-2 border-t border-gray-200 bg-gray-50 text-xs text-gray-600">
            <p className="flex items-center gap-1">
              <Copy className="w-3 h-3" />
              Paste from Excel into first cell
            </p>
          </div>
        </div>

        <SLResults
          rows={rows}
          hasInvalidRows={hasInvalidRows()}
          projectNumber={projectNumber}
          year={year}
          lastSLArticle={lastSLArticle}
          komplektavimasDC={komplektavimasDC}
          komplektavimasPrepTime={komplektavimasPrepTime}
          komplektavimasProdTime={komplektavimasProdTime}
          surinkimasDC={surinkimasDC}
          surinkimasPrepTime={surinkimasPrepTime}
          surinkimasProdTime={surinkimasProdTime}
        />
      </div>
    </div>
  );
};
