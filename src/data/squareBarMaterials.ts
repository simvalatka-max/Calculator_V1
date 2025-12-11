// src/data/squareBarMaterials.ts

export interface SquareBarMaterial {
  code: string;
  description: string;
  side_mm: number;
  alloy: string;
}

export const SQUARE_BAR_MATERIALS: SquareBarMaterial[] = [
  {
    code: 'ME-STR-AL-008',
    description: 'Strypas kvadratinis AL',
    side_mm: 50,
    alloy: 'AW-6082',
  },
  {
    code: 'ME-STR-AL-009',
    description: 'Strypas kv. AL',
    side_mm: 20,
    alloy: 'AW-6082',
  },
  {
    code: 'ME-STR-AL-012',
    description: 'Strypas kv. AL',
    side_mm: 12,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-STR-AL-017',
    description: 'Strypas kv. AL',
    side_mm: 25,
    alloy: 'AW-6082',
  },
];

/**
 * Find square bar materials matching the exact side length
 */
export function findSquareBarMaterials(side_mm: number): SquareBarMaterial[] {
  return SQUARE_BAR_MATERIALS.filter((m) => m.side_mm === side_mm);
}

/**
 * Format material for display in the list
 */
export function formatSquareBarForDisplay(material: SquareBarMaterial): string {
  return `${material.code} - ${material.description} ${material.side_mm}x${material.side_mm} ${material.alloy}`;
}
