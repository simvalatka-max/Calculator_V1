// src/hooks/useCalculator.ts
import { useMemo } from 'react';
import {
  ProfileParameters,
  CalculationResult,
  ProfileCalculation,
  PaintColor,
  ShapeId,
  ShapeDimensions,
  OperationCenter,
} from '../types/calculator';
import paintColors from '../data/paintColors';
import { FlatBarMaterial } from '../data/materials/flatBarMaterials';

/**
 * Constants and business rules
 */
const DENSITY_ALUMINUM_KG_M3 = 2700; // kg / m^3
const KERF_MM = 5; // kerf for saw in mm
const DRILLING_DIVISOR = 106; // drill time divisor
const KOMPLEKTAVIMAS_MINUTES = 1; // minutes per bar (if not optimized)
const DEFAULT_PAINT_COST_PER_M2 = 10.42;

/**
 * Helper: compute cross-sectional area (mm^2) and outer perimeter (mm)
 * Very simple approximations for canonical shapes.
 */
function computeSection(
  shape?: ShapeId | Partial<{ id: ShapeId }>,
  dims?: ShapeDimensions
) {
  const result = {
    area_mm2: 0,
    outerPerimeter_mm: 0,
    notes: [] as string[],
  };

  if (!shape || !('id' in shape ? shape.id : (shape as any))) {
    // try if shape is a simple string
    const s = typeof shape === 'string' ? shape : (shape as any)?.id;
    shape = s as any;
  }

  const id = (typeof shape === 'string' ? shape : (shape as any)?.id) as
    | ShapeId
    | undefined;
  if (!id || !dims) {
    result.notes.push('Missing shape or dims');
    return result;
  }

  switch (id) {
    case 'flat-bar':
    case 'juosta': {
      // flat bar: thickness_mm (t) x width_mm (w)
      const t = dims.thickness_mm ?? dims.thickness ?? dims.wall_mm ?? 0;
      const w = dims.width_mm ?? dims.leg1_mm ?? 0;
      result.area_mm2 = Math.max(0, t * w);
      result.outerPerimeter_mm = 2 * (w + t);
      break;
    }
    case 'square-tube':
    case 'kv_vamzdis': {
      // square tube: outer width and wall thickness -> compute outer area - inner area
      const w = dims.width_mm ?? dims.leg1_mm ?? 0;
      const wall = dims.wall_mm ?? dims.thickness_mm ?? 0;
      const outerA = w * w;
      const inner = Math.max(0, w - 2 * wall);
      const innerA = inner > 0 ? inner * inner : 0;
      result.area_mm2 = Math.max(0, outerA - innerA);
      result.outerPerimeter_mm = 4 * w;
      break;
    }
    case 'round-tube':
    case 'ap_vamzdis': {
      // round tube
      const od = dims.diameter_mm ?? dims.outer_diameter_mm ?? 0;
      const wall = dims.wall_mm ?? 0;
      const idiam = Math.max(0, od - 2 * wall);
      const outerA = (Math.PI * (od * od)) / 4;
      const innerA = idiam > 0 ? (Math.PI * (idiam * idiam)) / 4 : 0;
      result.area_mm2 = Math.max(0, outerA - innerA);
      result.outerPerimeter_mm = Math.PI * od;
      break;
    }
    case 'square-bar':
    case 'kv_strypas': {
      // solid square bar
      const w = dims.width_mm ?? dims.leg1_mm ?? 0;
      result.area_mm2 = w * w;
      result.outerPerimeter_mm = 4 * w;
      break;
    }
    case 'round-bar':
    case 'ap_strypas': {
      const od = dims.diameter_mm ?? dims.outer_diameter_mm ?? 0;
      result.area_mm2 = (Math.PI * (od * od)) / 4;
      result.outerPerimeter_mm = Math.PI * od;
      break;
    }
    case 'l-profile':
    case 'kampuotis': {
      // L-shape: approximate as two legs (leg1 x thickness + leg2 x thickness) minus overlap
      const a = dims.a_mm ?? dims.leg1_mm ?? 0;
      const b = dims.b_mm ?? dims.leg2_mm ?? 0;
      const t = dims.thickness_mm ?? dims.wall_mm ?? 0;
      // area approx:
      result.area_mm2 = a * t + b * t - t * t;
      result.outerPerimeter_mm = 2 * (a + b);
      break;
    }
    default:
      result.notes.push(`Unknown shape ${id}`);
  }

  // clamp
  result.area_mm2 = Math.max(0, result.area_mm2);
  result.outerPerimeter_mm = Math.max(0, result.outerPerimeter_mm);
  return result;
}

/**
 * Get paint color metadata by id
 */
function findPaintColorById(id?: string | null): PaintColor | undefined {
  if (!id) return undefined;
  return paintColors.find((p) => p.id === id);
}

/**
 * Get material information for display and calculations
 */
function getMaterialInfo(selectedMaterial?: FlatBarMaterial | null): {
  code: string;
  description: string;
  alloy: string;
} {
  if (!selectedMaterial) {
    return {
      code: 'N/A',
      description: 'No material selected',
      alloy: 'N/A',
    };
  }

  return {
    code: selectedMaterial.code,
    description: selectedMaterial.description,
    alloy: selectedMaterial.alloy,
  };
}

/**
 * Core hook-like function: computes calculation from profile parameters.
 * This is a pure function wrapped in useMemo for caching in a component.
 */
export function useCalculator(
  profileParams?: ProfileParameters,
  partsCount = 1
): CalculationResult {
  return useMemo(() => {
    const out: CalculationResult = { profile: {}, warnings: [] };
    if (!profileParams) {
      out.warnings!.push('No profile parameters');
      return out;
    }

    const pp = profileParams;
    const dims = pp.shapeDimensions ?? {};
    const shape = (pp.shape &&
      (typeof pp.shape === 'string'
        ? pp.shape
        : (pp.shape as any).id)) as any as ShapeId | undefined;
    const selectedMaterial = (pp as any).selectedMaterial as
      | FlatBarMaterial
      | undefined;

    // geometry
    const sec = computeSection(shape, dims);
    const area_mm2 = sec.area_mm2 ?? 0;
    const outerPerimeter_mm = sec.outerPerimeter_mm ?? 0;

    // Material info for results
    const materialInfo = getMaterialInfo(selectedMaterial);

    // mass calculation - could be enhanced with material-specific density
    // For now, using aluminum density for all materials
    const weightKgPerMeter = area_mm2 * 1e-6 * DENSITY_ALUMINUM_KG_M3;
    const partLength_m = (pp.partLength_mm ?? 0) / 1000;
    const weightKgPerPart = weightKgPerMeter * partLength_m;
    const totalWeightKg = weightKgPerPart * partsCount;

    // material optimization (kerf math)
    const matLen = Math.max(0, pp.materialLength_mm ?? 0);
    const partLen = Math.max(1, pp.partLength_mm ?? 0); // avoid div by zero
    const partsPerBar =
      Math.floor((matLen + KERF_MM) / (partLen + KERF_MM)) || 0;
    const materialOutputMeters = (partsPerBar * partLen) / 1000; // meters produced per bar
    const materialOutputUnits = partsPerBar;

    // painting area: lateral surface area (per part) = outerPerimeter_m * length_m
    const outerPerimeter_m = outerPerimeter_mm / 1000;
    const paintingAreaPerPart_m2 = outerPerimeter_m * Math.max(0, partLength_m);

    // painting cost selection: prefer costPerM2; if costPerKg present and we have weight, use that optionally
    const selectedPaint = findPaintColorById(pp.paintColorId ?? null);
    let paintingCostPerPart = 0;
    if (pp.paintingActive) {
      if (selectedPaint?.costPerM2 != null) {
        paintingCostPerPart =
          paintingAreaPerPart_m2 *
          (selectedPaint.costPerM2 ?? DEFAULT_PAINT_COST_PER_M2);
      } else if (selectedPaint?.costPerKg != null) {
        paintingCostPerPart =
          (weightKgPerPart || 0) * (selectedPaint.costPerKg ?? 0);
      } else {
        paintingCostPerPart =
          paintingAreaPerPart_m2 * DEFAULT_PAINT_COST_PER_M2;
      }
    }

    // thickness_for_time rule: allow <10 in UI but clamp for time
    const thickness_input = pp.thickness_mm ?? dims.thickness_mm ?? 0;
    const thickness_for_time = Math.max(10, thickness_input);

    // Milling passes and time estimation
    const millingPasses = Math.ceil(thickness_for_time / 4);
    // Simple time heuristics (minutes): milling base + passes
    const millingTimeMin = millingPasses * 2; // 2 minutes per pass as a heuristic

    // Drilling time example (if holesCount present)
    const holes = pp.holesCount ?? 0;
    const drillingTimeMin =
      holes > 0 ? holes * (thickness_for_time / DRILLING_DIVISOR) : 0;

    // Saw time per bar (simple heuristic)
    const sawTimeMin = 0.5 * (partsPerBar > 0 ? partsPerBar : 1); // 0.5 min per cut

    // Komplektavimas
    const komplektavimasTime = pp.optimizedMaterial
      ? 0
      : KOMPLEKTAVIMAS_MINUTES;

    // Operation centers assembly
    const operationCenters: OperationCenter[] = [];

    // Saw center (DC maybe 200 as placeholder)
    operationCenters.push({
      id: 'saw',
      name: 'Saw',
      dc: 200,
      timeMin: sawTimeMin,
      order: 10,
      material: materialInfo,
    });

    // Milling center: if profile painting active then override DC to 111 (per rule)
    const millingDC = pp.paintingActive ? 111 : 300;
    operationCenters.push({
      id: 'mill',
      name: 'Milling',
      dc: millingDC,
      timeMin: millingTimeMin,
      order: 20,
      material: materialInfo,
    });

    // Drilling center (if any)
    if (drillingTimeMin > 0) {
      operationCenters.push({
        id: 'drill',
        name: 'Drilling',
        dc: 400,
        timeMin: drillingTimeMin,
        order: 30,
        material: materialInfo,
      });
    }

    // Painting center (if active)
    if (pp.paintingActive) {
      const paintingDC = selectedPaint?.dc ?? pp.paintDC ?? 500;
      operationCenters.push({
        id: 'paint',
        name: 'Painting',
        dc: paintingDC,
        timeMin: Math.max(0.1, paintingAreaPerPart_m2 * 2), // heuristic 2 min per m^2
        order: 40,
        material: materialInfo,
      });
    }

    // Komplektavimas
    if (!pp.optimizedMaterial) {
      operationCenters.push({
        id: 'komp',
        name: 'Komplektavimas',
        dc: 600,
        timeMin: komplektavimasTime,
        order: 99,
        material: materialInfo,
      });
    }

    // Aggregate painting cost (per part) times parts count (or per bar depending on UI)
    const paintingCostTotal = paintingCostPerPart * partsCount;

    const profileCalc: ProfileCalculation = {
      area_mm2,
      outerPerimeter_mm,
      weightKgPerMeter,
      weightKgPerPart,
      totalWeightKg,
      paintingArea_m2: paintingAreaPerPart_m2,
      paintingCost: paintingCostPerPart,
      partsPerBar,
      materialOutputMeters,
      materialOutputUnits,
      operationCenters,
      notes: sec.notes,
      profileParams: pp,
      selectedMaterial: selectedMaterial || null,
      materialInfo,
    };

    out.profile = profileCalc;
    out.weightKg = totalWeightKg;
    out.paintingCost = paintingCostTotal;

    // Add material validation warnings
    if (
      shape === 'flat-bar' &&
      dims.width_mm &&
      dims.thickness_mm &&
      !selectedMaterial
    ) {
      out.warnings!.push(
        'Material not selected for flat bar with specified dimensions'
      );
    }

    return out;
  }, [profileParams, partsCount]);
}

export default useCalculator;
