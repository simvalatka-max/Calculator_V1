import React, { useState } from 'react';
import { Plus, Trash2, Copy } from 'lucide-react';
import { ElementsResults } from './ElementsResults';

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

export const ElementsTable: React.FC = () => {
  const [assemblyLine, setAssemblyLine] = useState('');
  const [rows, setRows] = useState<ElementRow[]>([
    {
      id: '1',
      elementArticle: '',
      elementName: '',
      classification: '',
      materialArticle: '',
      materialName: '',
      usedForProduct: '',
      quantity: 0,
    },
  ]);

  const updateRow = (
    id: string,
    field: keyof ElementRow,
    value: string | number
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const isRowValid = (row: ElementRow) => {
    // Check if all required fields are filled
    const hasRequiredFields =
      row.elementArticle.trim() !== '' &&
      row.elementName.trim() !== '' &&
      row.materialArticle.trim() !== '' &&
      row.quantity > 0;

    // Check if "used for product" is empty (it must be)
    const usedForProductEmpty = row.usedForProduct.trim() === '';

    return hasRequiredFields && usedForProductEmpty;
  };

  const hasInvalidRows = () => {
    // Check if any row has data but is invalid
    return rows.some((row) => {
      const hasAnyData =
        row.elementArticle.trim() !== '' ||
        row.elementName.trim() !== '' ||
        row.materialArticle.trim() !== '' ||
        row.quantity > 0 ||
        row.usedForProduct.trim() !== '';

      return hasAnyData && !isRowValid(row);
    });
  };

  const addRows = (count: number = 1) => {
    const newRows: ElementRow[] = [];
    for (let i = 0; i < count; i++) {
      newRows.push({
        id: Date.now().toString() + i,
        elementArticle: '',
        elementName: '',
        classification: '',
        materialArticle: '',
        materialName: '',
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
    field: keyof ElementRow
  ) => {
    const pastedText = e.clipboardData.getData('text');
    const lines = pastedText.split('\n').filter((line) => line.trim());

    if (lines.length > 1 || pastedText.includes('\t')) {
      e.preventDefault();

      const currentRowIndex = rows.findIndex((r) => r.id === rowId);
      if (currentRowIndex === -1) return;

      const newRows: ElementRow[] = [];
      lines.forEach((line, lineIndex) => {
        const cells = line.split('\t');
        const rowIndex = currentRowIndex + lineIndex;

        if (rowIndex < rows.length) {
          // Update existing row
          const updatedRow = { ...rows[rowIndex] };
          if (cells[0] !== undefined)
            updatedRow.elementArticle = cells[0].trim();
          if (cells[1] !== undefined) updatedRow.elementName = cells[1].trim();
          if (cells[2] !== undefined)
            updatedRow.classification = cells[2].trim();
          if (cells[3] !== undefined)
            updatedRow.materialArticle = cells[3].trim();
          if (cells[4] !== undefined) updatedRow.materialName = cells[4].trim();
          if (cells[5] !== undefined)
            updatedRow.usedForProduct = cells[5].trim();
          if (cells[6] !== undefined)
            updatedRow.quantity = parseFloat(cells[6]) || 0;

          rows[rowIndex] = updatedRow;
        } else {
          // Create new row
          newRows.push({
            id: Date.now().toString() + lineIndex,
            elementArticle: cells[0]?.trim() || '',
            elementName: cells[1]?.trim() || '',
            classification: cells[2]?.trim() || '',
            materialArticle: cells[3]?.trim() || '',
            materialName: cells[4]?.trim() || '',
            usedForProduct: cells[5]?.trim() || '',
            quantity: parseFloat(cells[6]) || 0,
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
        elementArticle: '',
        elementName: '',
        classification: '',
        materialArticle: '',
        materialName: '',
        usedForProduct: '',
        quantity: 0,
      },
    ]);
  };

  return (
    <div>
      {/* Assembly Line Input - Full Width */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm mb-4">
        <div className="px-4 py-3 bg-blue-50">
          <div className="max-w-md">
            <div>
              <label className="flex items-center gap-2 text-xs font-semibold text-gray-700 mb-1">
                Surinkimo linija
                <span className="group relative">
                  <svg
                    className="w-4 h-4 text-gray-500 cursor-help"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <div className="invisible group-hover:visible absolute left-0 top-6 w-32 p-2 bg-gray-800 text-white text-xs rounded shadow-lg z-10">
                    <div>0771 - 402</div>
                    <div>0799 - 404</div>
                  </div>
                </span>
              </label>
              <input
                type="text"
                value={assemblyLine}
                onChange={(e) => setAssemblyLine(e.target.value)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter assembly line value"
              />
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
                  Element BOM Import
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
                    El. art.
                  </th>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold bg-green-100 text-green-800">
                    El. pav.
                  </th>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold bg-red-100 text-red-800 border-x border-red-200">
                    Klas.
                  </th>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold bg-green-100 text-green-800">
                    Žal. art.
                  </th>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold bg-red-100 text-red-800 border-x border-red-200">
                    Žal. pav.
                  </th>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold bg-red-100 text-red-800">
                    Naud. gam.
                  </th>
                  <th className="px-2 py-1.5 text-left text-xs font-semibold bg-green-100 text-green-800 border-x border-green-200 w-20">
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
                    row.elementArticle.trim() !== '' ||
                    row.elementName.trim() !== '' ||
                    row.materialArticle.trim() !== '' ||
                    row.quantity > 0 ||
                    row.usedForProduct.trim() !== '';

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
                          value={row.elementArticle}
                          onChange={(e) =>
                            updateRow(row.id, 'elementArticle', e.target.value)
                          }
                          onPaste={(e) =>
                            handlePaste(e, row.id, 'elementArticle')
                          }
                          className="w-full h-8 px-1.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-transparent bg-white"
                          placeholder="El. art."
                        />
                      </td>
                      <td
                        className="px-1 bg-green-50"
                        style={{ height: '40px' }}
                      >
                        <input
                          type="text"
                          value={row.elementName}
                          onChange={(e) =>
                            updateRow(row.id, 'elementName', e.target.value)
                          }
                          className="w-full h-8 px-1.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-transparent bg-white"
                          placeholder="El. name"
                        />
                      </td>
                      <td
                        className="px-1 bg-red-50 border-x border-red-100"
                        style={{ height: '40px' }}
                      >
                        <input
                          type="text"
                          value={row.classification}
                          onChange={(e) =>
                            updateRow(row.id, 'classification', e.target.value)
                          }
                          className="w-full h-8 px-1.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-red-500 focus:border-transparent bg-white"
                          placeholder="Class."
                        />
                      </td>
                      <td
                        className="px-1 bg-green-50"
                        style={{ height: '40px' }}
                      >
                        <input
                          type="text"
                          value={row.materialArticle}
                          onChange={(e) =>
                            updateRow(row.id, 'materialArticle', e.target.value)
                          }
                          className="w-full h-8 px-1.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-green-500 focus:border-transparent bg-white"
                          placeholder="Mat. art."
                        />
                      </td>
                      <td
                        className="px-1 bg-red-50 border-x border-red-100"
                        style={{ height: '40px' }}
                      >
                        <input
                          type="text"
                          value={row.materialName}
                          onChange={(e) =>
                            updateRow(row.id, 'materialName', e.target.value)
                          }
                          className="w-full h-8 px-1.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-red-500 focus:border-transparent bg-white"
                          placeholder="Mat. name"
                        />
                      </td>
                      <td className="px-1 bg-red-50" style={{ height: '40px' }}>
                        <input
                          type="text"
                          value={row.usedForProduct}
                          onChange={(e) =>
                            updateRow(row.id, 'usedForProduct', e.target.value)
                          }
                          className="w-full h-8 px-1.5 py-1 text-xs border border-gray-300 rounded focus:ring-1 focus:ring-red-500 focus:border-transparent bg-white"
                          placeholder="Used for"
                        />
                      </td>
                      <td
                        className="px-1 bg-green-50 border-x border-green-100"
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

        <ElementsResults
          rows={rows}
          hasInvalidRows={hasInvalidRows()}
          assemblyLineValue={assemblyLine}
        />
      </div>
    </div>
  );
};
