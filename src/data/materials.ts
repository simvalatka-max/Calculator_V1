import { Material, ProcessType } from '../types/calculator';

export const materials: Material[] = [
  {
    id: 'aluminum',
    name: 'Aliuminis',
    density: 2700,
    machinabilityFactor: 1.0,
    cuttingSpeedFactor: 1.0,
    color: 'from-gray-300 to-gray-500',
  },
  {
    id: 'zinc',
    name: 'Cinkas',
    density: 6600,
    machinabilityFactor: 1.2,
    cuttingSpeedFactor: 1.1,
    color: 'from-yellow-400 to-yellow-600',
  },
  {
    id: 'steel',
    name: 'Plienas',
    density: 7850,
    machinabilityFactor: 1.5,
    cuttingSpeedFactor: 0.8,
    color: 'from-gray-600 to-gray-800',
  },
  {
    id: 'stainless',
    name: 'Nerūdijantis plienas',
    density: 8000,
    machinabilityFactor: 1.5, // Same as steel
    cuttingSpeedFactor: 0.8, // Same as steel, then x0.8 multiplier applied in calculations
    color: 'from-slate-400 to-slate-600',
  },
];

export const processTypes: ProcessType[] = [
  {
    id: 'amada-punching',
    name: 'Štampas',
    description:
      'CNC turret punching machine for precise hole punching and forming',
    baseTimePerUnit: 0.05, // minutes per punch/operation
    icon: 'Target',
    dc: 209,
  },
  {
    id: 'ensis-laser',
    name: 'Lazeris',
    description: 'High-precision fiber laser cutting system',
    baseTimePerUnit: 0.12, // minutes per cm of cut length
    icon: 'Zap',
    dc: 205,
  },

  // AC / Profiles (new)
  {
    id: 'ac-profile',
    name: 'AC / Profiliai',
    description: 'AC profile milling and hole processing',
    baseTimePerUnit: 0.1, // placeholder value, will be refined when we add calculations
    icon: 'Settings',
    dc: 250,
  },
];
