// src/data/squareTubeMaterials.ts

export interface SquareTubeMaterial {
  code: string;
  description: string;
  side_mm: number;
  wall_mm: number;
  alloy: string;
}

export const SQUARE_TUBE_MATERIALS: SquareTubeMaterial[] = [
  {
    code: 'ME-VAM-AL-001',
    description: 'Vamzdis Kv. AL',
    side_mm: 10,
    wall_mm: 1,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-007',
    description: 'Vamzdis Kv. AL',
    side_mm: 20,
    wall_mm: 2,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-007-R192',
    description: 'Vam.Kv.AL RAL 9022 GLOSS 30%, QC1',
    side_mm: 20,
    wall_mm: 2,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-008',
    description: 'Vamzdis Kv. AL',
    side_mm: 25,
    wall_mm: 1.5,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-009',
    description: 'Vamzdis Kv. AL',
    side_mm: 30,
    wall_mm: 2,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-009-R192',
    description: 'Vam.Kv.AL RAL9022 gl30% QC1',
    side_mm: 30,
    wall_mm: 2,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-010',
    description: 'Vamzdis Kv. AL',
    side_mm: 30,
    wall_mm: 3,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-011',
    description: 'Vamzdis Kv. AL',
    side_mm: 45,
    wall_mm: 2,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-013',
    description: 'Vamzdis Kv. AL',
    side_mm: 50,
    wall_mm: 3,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-014',
    description: 'Vamzdis Kv. AL',
    side_mm: 50,
    wall_mm: 5,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-016',
    description: 'Vamzdis Kv. AL',
    side_mm: 80,
    wall_mm: 3,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-017',
    description: 'Vamzdis Kv. AL',
    side_mm: 90,
    wall_mm: 4,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-018',
    description: 'Vamzdis Kv. AL',
    side_mm: 100,
    wall_mm: 5,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-031',
    description: 'Vamzdis Kv. AL',
    side_mm: 50,
    wall_mm: 3,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-037',
    description: 'Vamzdis Kv. AL',
    side_mm: 50,
    wall_mm: 4,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-039',
    description: 'Vamzdis Kv. AL',
    side_mm: 50,
    wall_mm: 2,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-108',
    description: 'Vamzdis Kv.. AL',
    side_mm: 80,
    wall_mm: 5,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-133',
    description: 'Vamzdis Kv. AL',
    side_mm: 40,
    wall_mm: 3,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-137',
    description: 'Vamzdis Kv. AL',
    side_mm: 50,
    wall_mm: 4,
    alloy: 'AW-6082',
  },
  {
    code: 'ME-VAM-AL-141',
    description: 'Vamzdis Kv. AL',
    side_mm: 70,
    wall_mm: 4,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-146',
    description: 'Vamzdis Kv. AL',
    side_mm: 40,
    wall_mm: 4,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-155',
    description: 'Vamzdis Kv. AL',
    side_mm: 40,
    wall_mm: 2,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-164',
    description: 'Vamzdis Kv. AL',
    side_mm: 25,
    wall_mm: 2,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-169',
    description: 'Vamzdis Kv.Al',
    side_mm: 35,
    wall_mm: 2,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-177',
    description: 'Vamzdis Kv. AL',
    side_mm: 60,
    wall_mm: 4,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-191',
    description: 'Vamzdis Kv.AL L-4500',
    side_mm: 40,
    wall_mm: 4,
    alloy: 'AW6060',
  },
  {
    code: 'ME-VAM-AL-192',
    description: 'Vamzdis Kv.AL L-4400',
    side_mm: 40,
    wall_mm: 4,
    alloy: 'AW6060',
  },
  {
    code: 'ME-VAM-AL-193',
    description: 'Vamzdis Kv.AL L-5500',
    side_mm: 40,
    wall_mm: 4,
    alloy: 'AW6060',
  },
  {
    code: 'ME-VAM-AL-194',
    description: 'Vamzdis Kv.AL L-3400',
    side_mm: 40,
    wall_mm: 4,
    alloy: 'AW6060',
  },
  {
    code: 'ME-VAM-AL-195',
    description: 'Vamzdis Kv.AL L-4000',
    side_mm: 40,
    wall_mm: 2,
    alloy: 'AW6060',
  },
  {
    code: 'ME-VAM-AL-200',
    description: 'Vam.Kv.Al L-4580mm',
    side_mm: 50,
    wall_mm: 3,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-204',
    description: 'Vamzdis Kv.AL L-7m',
    side_mm: 100,
    wall_mm: 4,
    alloy: 'AW6082',
  },
  {
    code: 'ME-VAM-AL-205',
    description: 'Vamzdis Kv. AL',
    side_mm: 50,
    wall_mm: 3,
    alloy: 'AW-6082',
  },
  {
    code: 'ME-VAM-AL-212',
    description: 'Vamzdis Kv. AL L-7m',
    side_mm: 45,
    wall_mm: 2,
    alloy: 'AW6060',
  },
  {
    code: 'ME-VAM-AL-214',
    description: 'Vamzdis Kv. AL',
    side_mm: 100,
    wall_mm: 4,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-216',
    description: 'Vamzdis Kv. AL',
    side_mm: 100,
    wall_mm: 4,
    alloy: 'AW6082',
  },
  {
    code: 'ME-VAM-AL-218',
    description: 'Vamzdis Kv. AL',
    side_mm: 18,
    wall_mm: 1,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-234',
    description: 'Vamzdis Kv.. AL L-2500',
    side_mm: 80,
    wall_mm: 5,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-D-008',
    description: 'Vamzdis Kv AL R7005',
    side_mm: 50,
    wall_mm: 4,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D-010',
    description: 'Vam. Kv. AL RAL7016 Gloss30',
    side_mm: 20,
    wall_mm: 2,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D-020',
    description: 'Vamzdis Kv AL RAL7016gl30',
    side_mm: 25,
    wall_mm: 1.5,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D-022',
    description: 'Vamzdis Kv. AL 029/70588 DB',
    side_mm: 50,
    wall_mm: 3,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D-023',
    description: 'Vamzdis Kv.AL Anod.C0',
    side_mm: 20,
    wall_mm: 2,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D-024',
    description: 'Vam.Kv.AL E6/C35',
    side_mm: 30,
    wall_mm: 3,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-D-025',
    description: 'Vam.Kv.AL E6/C35',
    side_mm: 25,
    wall_mm: 3,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-D-039',
    description: 'Vamzdis Kv.Al R8012',
    side_mm: 30,
    wall_mm: 2,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-D-040',
    description: 'Vamzdis Kv.Al R8008',
    side_mm: 30,
    wall_mm: 2,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-D-045',
    description: 'MET.LINE07 MAT Vamzdis Kv.AL',
    side_mm: 25,
    wall_mm: 2,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D-047',
    description: 'Vamzdis Kv. AL Anodas',
    side_mm: 20,
    wall_mm: 2,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D-049',
    description: 'Vam.Kv.Al R9007',
    side_mm: 50,
    wall_mm: 3,
    alloy: 'AW-6060',
  },
  {
    code: 'ME-VAM-AL-D-108',
    description: 'Vamzdis Kv.. AL (RAL7024)',
    side_mm: 80,
    wall_mm: 5,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D-109',
    description: 'Vamzdis Kv.. AL (RAL7043)',
    side_mm: 80,
    wall_mm: 5,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D-146',
    description: 'Vamzdis Kv. AL RAL7024',
    side_mm: 40,
    wall_mm: 4,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D1-013',
    description: 'Vamzdis Kv. AL (RAL7024)',
    side_mm: 50,
    wall_mm: 3,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D1-014',
    description: 'Vamzdis Kv. AL (RAL7043)',
    side_mm: 50,
    wall_mm: 3,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D1-108',
    description: 'Vamzdis Kv.. AL (RAL8019)',
    side_mm: 80,
    wall_mm: 5,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D1-109',
    description: 'Vamzdis Kv. AL RAL7016',
    side_mm: 50,
    wall_mm: 3,
    alloy: '',
  },
  {
    code: 'ME-VAM-AL-D2-013',
    description: 'Vamzdis Kv. AL (RAL8019)',
    side_mm: 50,
    wall_mm: 3,
    alloy: '',
  },
];

/**
 * Find square tube materials matching the exact dimensions
 */
export function findSquareTubeMaterials(
  side_mm: number,
  wall_mm: number
): SquareTubeMaterial[] {
  return SQUARE_TUBE_MATERIALS.filter(
    (m) => m.side_mm === side_mm && m.wall_mm === wall_mm
  );
}

/**
 * Format material for display in the list
 */
export function formatSquareTubeForDisplay(
  material: SquareTubeMaterial
): string {
  return `${material.code} - ${material.description} ${material.side_mm}x${material.side_mm}x${material.wall_mm} ${material.alloy}`;
}
