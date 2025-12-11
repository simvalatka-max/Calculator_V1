// src/data/roundBarMaterials.ts

export interface RoundBarMaterial {
  code: string;
  description: string;
  diameter_mm: number;
  alloy: string;
}

export const ROUND_BAR_MATERIALS: RoundBarMaterial[] = [
  {
    code: 'ME-STR-AL-001',
    description: 'Strypas AL',
    diameter_mm: 8,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-STR-AL-002',
    description: 'Strypas AL',
    diameter_mm: 10,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-STR-AL-005',
    description: 'Strypas AL',
    diameter_mm: 12,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-STR-AL-007',
    description: 'Strypas AL',
    diameter_mm: 22,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-STR-AL-010',
    description: 'Strypas AL',
    diameter_mm: 8,
    alloy: 'AW-6082',
  },
  {
    code: 'ME-STR-AL-011',
    description: 'Strypas AL',
    diameter_mm: 35,
    alloy: 'AW-6082',
  },
  {
    code: 'ME-STR-AL-013',
    description: 'Strypas AL',
    diameter_mm: 20,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-STR-AL-014',
    description: 'Strypas AL',
    diameter_mm: 18,
    alloy: 'AW-6082',
  },
  {
    code: 'ME-STR-AL-015',
    description: 'Strypas AL',
    diameter_mm: 30,
    alloy: 'AW-6082',
  },
  {
    code: 'ME-STR-AL-016',
    description: 'Strypas AL',
    diameter_mm: 20,
    alloy: 'AW-6082',
  },
];

/**
 * Find round bar materials matching the exact diameter
 */
export function findRoundBarMaterials(diameter_mm: number): RoundBarMaterial[] {
  return ROUND_BAR_MATERIALS.filter((m) => m.diameter_mm === diameter_mm);
}

/**
 * Format material for display in the list
 */
export function formatRoundBarForDisplay(material: RoundBarMaterial): string {
  return `${material.code} - ${material.description} ${material.diameter_mm}mm ${material.alloy}`;
}
