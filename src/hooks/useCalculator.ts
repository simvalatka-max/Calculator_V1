import { useState, useCallback, useMemo, useEffect } from 'react';
import {
  Material,
  ProcessType,
  GeometryInput,
  CalculationResult,
  NestingParameters,
  BendingParameters,
  PaintingParameters,
  WeldingParameters,
  PaintColor,
  ProfileParameters,
  HoleSpec,
  OperationCenter,
} from '../types/calculator';
import { materials, processTypes } from '../data/materials';
import paintColors from '../data/paintColors';
import { FlatBarMaterial } from '../data/materials/flatBarMaterials';
import { SheetMaterial } from '../data/materials/sheetMaterials';

/**
 * computeProfileSection(shape, dims)
 * Returns { area_mm2, perimeter_mm } for common canonical profile shapes.
 */
function computeProfileSection(shape: string, dims: any) {
  const s = dims || {};
  switch ((shape || '').toString()) {
    case 'bespoke': {
      // For bespoke, use manually entered values
      const area = Number(s.area_mm2 || 0);
      const perimeter = Number(s.perimeter_mm || 0);
      return { area_mm2: area, perimeter_mm: perimeter };
    }
    case 'round-tube':
    case 'round_tube':
    case 'round-bar':
    case 'roundBar': {
      const d = Number(s.diameter_mm || s.diameter || 0);
      const area = (Math.PI * (d * d)) / 4.0;
      const perimeter = Math.PI * d;
      return { area_mm2: area, perimeter_mm: perimeter };
    }
    case 'round-tube-hollow':
    case 'round_tube_hollow': {
      const outerD = Number(s.diameter_mm || s.diameter || 0);
      const wall = Number(s.wall_mm || s.wall || 0);
      const innerD = Math.max(0, outerD - 2 * wall);
      const area = (Math.PI * (outerD * outerD - innerD * innerD)) / 4.0;
      const perimeter = Math.PI * outerD;
      return { area_mm2: area, perimeter_mm: perimeter };
    }
    case 'square-tube':
    case 'squareBar':
    case 'square-tube-hollow': {
      const w = Number(s.width_mm || s.width || 0);
      const h = Number(s.height_mm || s.height || w);
      const wall = Number(s.wall_mm || s.wall || 0);
      const outerArea = w * h;
      const innerW = Math.max(0, w - 2 * wall);
      const innerH = Math.max(0, h - 2 * wall);
      const innerArea = innerW * innerH;
      const area = outerArea - innerArea;
      const perimeter = 2 * (w + h);
      return { area_mm2: area, perimeter_mm: perimeter };
    }
    case 'l-profile':
    case 'l':
    case 'l-profile-hollow': {
      const a = Number(s.a_mm || s.a || 0);
      const b = Number(s.b_mm || s.b || 0);
      const t = Number(s.thickness_mm || s.t || 0);
      const area = Math.max(0, a * t + b * t - t * t);
      const perimeter = Math.max(0, a + b + (a - t) + (b - t));
      return { area_mm2: area, perimeter_mm: perimeter };
    }
    case 'flat':
    case 'flat-bar':
    default: {
      const w = Number(s.width_mm || s.width || 0);
      const t = Number(s.thickness_mm || s.t || 0);
      const area = w * t;
      const perimeter = 2 * (w + t);
      return { area_mm2: area, perimeter_mm: perimeter };
    }
  }
}

/**
 * computePerforationHoles - Calculate additional holes from perforation
 */
function computePerforationHoles(dimensions: any): number {
  if (!dimensions?.perforationEnabled) return 0;

  const perfArea = dimensions.perforationArea || {};
  const perfDistance = dimensions.perforationDistance || {};
  const toolPunchAmount = dimensions.perforationToolPunchAmount || 1;

  const areaWidth = dimensions.perforationUseSheetDimensions
    ? Number(dimensions.width || 0)
    : perfArea.width_mm || 0;
  const areaHeight = dimensions.perforationUseSheetDimensions
    ? Number(dimensions.length || 0)
    : perfArea.height_mm || 0;

  const widthDistance = perfDistance.width_distance_mm || 0;
  const heightDistance = perfDistance.height_distance_mm || 0;

  if (widthDistance === 0 || heightDistance === 0 || toolPunchAmount === 0)
    return 0;

  const totalPerforationHoles =
    (areaWidth / widthDistance) * (areaHeight / heightDistance);
  const actualPunches = totalPerforationHoles / toolPunchAmount;

  return Math.max(0, Math.ceil(actualPunches));
}

/**
 * Calculate threading time based on hole diameter and method
 * Returns ONLY the process time (without prep time)
 */
function calculateThreadingProcessTime(
  holesCount: number,
  diameter: number,
  method: 'manual' | 'haas',
  thickness?: number
): number {
  if (holesCount === 0) return 0;

  // Base time per thread varies by method and diameter (NO prep time included)
  let timePerThread = 0.5; // default fallback

  if (method === 'manual') {
    // Manual threading (up to M12) - time increases with diameter
    if (diameter <= 6) timePerThread = 0.3;
    else if (diameter <= 8) timePerThread = 0.4;
    else if (diameter <= 10) timePerThread = 0.6;
    else if (diameter <= 12) timePerThread = 0.8;
    else timePerThread = 1.0; // over M12 but manual selected
  } else if (method === 'haas') {
    // HAAS threading (above M12) - more efficient for larger holes
    if (diameter <= 12)
      timePerThread = 0.5; // smaller than recommended but HAAS selected
    else if (diameter <= 16) timePerThread = 0.6;
    else if (diameter <= 20) timePerThread = 0.8;
    else if (diameter <= 25) timePerThread = 1.0;
    else timePerThread = 1.2; // very large holes
  }

  // Material thickness factor - thicker material takes longer
  const thicknessFactor =
    thickness && thickness > 10 ? 1 + (thickness - 10) * 0.02 : 1;

  // Return ONLY process time (no prep time)
  const processTime = holesCount * timePerThread * thicknessFactor;

  return Math.max(0, processTime);
}

type DimensionsShape = {
  length: number | string;
  width: number | string;
  thickness: number | string;
  materialLength: number | string;
  materialWidth: number | string;
  holes: number | string;
  holesSmall?: number | string;
  holesLarge?: number | string;
  complexity?: 'basic' | 'moderate';
  perforationEnabled?: boolean;
  perforationUseSheetDimensions?: boolean;
  perforationArea?: {
    width_mm?: number;
    height_mm?: number;
  };
  perforationHole?: {
    width_mm?: number;
    height_mm?: number;
  };
  perforationDistance?: {
    width_distance_mm?: number;
    height_distance_mm?: number;
  };
  perforationToolPunchAmount?: number;
};

const createDefaultDimensions = (): DimensionsShape => ({
  length: 0,
  width: 0,
  thickness: 1,
  materialLength: 2500,
  materialWidth: 1250,
  holes: 0,
  holesSmall: 0,
  holesLarge: 0,
  complexity: 'basic',
  perforationEnabled: false,
  perforationUseSheetDimensions: true,
  perforationArea: {},
  perforationHole: {},
  perforationDistance: {},
  perforationToolPunchAmount: 1,
});

const createDefaultGeometry = (): GeometryInput => ({
  complexity: 'basic',
  haasEnabled: false,
  haasGrooveLength: 0,
  haasGrooveWidth: 0,
  haasTotalWidth: 0,
  threadingEnabled: false,
  threadedHolesCount: 0,
  threadingMethod: 'manual',
  threadingHoleDiameter: 0,
  nuozulos: false,
});

const createDefaultProfile = (): ProfileParameters => ({
  partLength_mm: 0,
  materialLength_mm: 6000,
  thickness_mm: 10,
  milledArea_mm2: 0,
  milledPerimeter_mm: 0,
  optimizedMaterial: false,
  holes: [
    { id: 'h1', diameter_mm: 0, count: 0, threaded: false },
    { id: 'h2', diameter_mm: 0, count: 0, threaded: false },
    { id: 'h3', diameter_mm: 0, count: 0, threaded: false },
    { id: 'threaded', diameter_mm: 0, count: 0, threaded: true },
  ],
  shape: 'flat-bar',
  shapeDimensions: {},
  selectedMaterial: null,
});

export const useCalculator = () => {
  const [selectedMaterial, setSelectedMaterial] = useState<Material>(
    materials[0]
  );
  const [selectedProcess, setSelectedProcess] = useState<ProcessType>(
    processTypes[0]
  );

  // initialize per-process maps
  const initialDimensionsByProcess = processTypes.reduce<
    Record<string, DimensionsShape>
  >((acc, p) => {
    acc[p.id] = createDefaultDimensions();
    return acc;
  }, {});

  const initialBendingByProcess = processTypes.reduce<
    Record<string, BendingParameters>
  >((acc, p) => {
    acc[p.id] = { numberOfBendings: 0 };
    return acc;
  }, {});

  const initialWeldingByProcess = processTypes.reduce<
    Record<string, WeldingParameters>
  >((acc, p) => {
    acc[p.id] = { numberOfPins: 0 };
    return acc;
  }, {});

  const initialGeometryByProcess = processTypes.reduce<
    Record<string, GeometryInput>
  >((acc, p) => {
    acc[p.id] = createDefaultGeometry();
    return acc;
  }, {});

  const initialProfileByProcess = processTypes.reduce<
    Record<string, ProfileParameters>
  >((acc, p) => {
    acc[p.id] = createDefaultProfile();
    return acc;
  }, {});

  const initialSheetMaterialByProcess = processTypes.reduce<
    Record<string, SheetMaterial | null>
  >((acc, p) => {
    acc[p.id] = null;
    return acc;
  }, {});

  const [dimensionsByProcess, setDimensionsByProcess] = useState(
    initialDimensionsByProcess
  );
  const [selectedSheetMaterialByProcess, setSelectedSheetMaterialByProcess] =
    useState(initialSheetMaterialByProcess);
  const [bendingByProcess, setBendingByProcess] = useState(
    initialBendingByProcess
  );
  const [weldingByProcess, setWeldingByProcess] = useState(
    initialWeldingByProcess
  );
  const [geometryByProcess, setGeometryByProcess] = useState(
    initialGeometryByProcess
  );
  const [profileByProcess, setProfileByProcess] = useState(
    initialProfileByProcess
  );

  const [paintingParameters, setPaintingParameters] =
    useState<PaintingParameters>({
      selectedColorId: null,
      sides: 'one',
      dc: null,
    });

  const [nestingParameters, setNestingParameters] = useState<NestingParameters>(
    {
      sheetWidth: 1250,
      sheetLength: 2500,
      retractionX: 0,
      retractionY: 0,
      distanceBetweenPartsX: 0,
      distanceBetweenPartsY: 0,
    }
  );

  // Auto-switch from zinc to aluminum when switching to laser
  useEffect(() => {
    if (
      selectedProcess.id === 'ensis-laser' &&
      selectedMaterial.id === 'zinc'
    ) {
      const aluminumMaterial = materials.find((m) => m.id === 'aluminum');
      if (aluminumMaterial) {
        setSelectedMaterial(aluminumMaterial);
      }
    }
  }, [selectedProcess.id, selectedMaterial.id]);

  // --- Material selection with sheet material clearing ---
  const handleSetSelectedMaterial = useCallback(
    (material: Material) => {
      setSelectedMaterial(material);
      // Clear sheet material selection when material type changes (aluminum <-> steel)
      setSelectedSheetMaterialByProcess((prev) => ({
        ...prev,
        [selectedProcess.id]: null,
      }));
    },
    [selectedProcess.id]
  );

  // --- Geometry / HAAS helpers ---
  const setHaasEnabled = useCallback(
    (enabled: boolean) => {
      setGeometryByProcess((prev) => ({
        ...prev,
        [selectedProcess.id]: {
          ...prev[selectedProcess.id],
          haasEnabled: enabled,
        },
      }));
    },
    [selectedProcess.id]
  );

  const updateGeometryField = useCallback(
    (key: keyof GeometryInput, value: any) => {
      setGeometryByProcess((prev) => {
        const newGeometry = { ...prev[selectedProcess.id], [key]: value };

        // Auto-fill AC dimensions when HAAS threading is enabled
        if (
          key === 'threadingMethod' &&
          value === 'haas' &&
          newGeometry.threadingEnabled
        ) {
          const dimensions = dimensionsByProcess[selectedProcess.id];
          if (dimensions) {
            setProfileByProcess((prevProfile) => ({
              ...prevProfile,
              [selectedProcess.id]: {
                ...prevProfile[selectedProcess.id],
                partLength_mm: Number(dimensions.length) || 0,
                // Use width for part cross-section dimension
                shapeDimensions: {
                  width_mm: Number(dimensions.width) || 0,
                  thickness_mm: Number(dimensions.thickness) || 1,
                },
              },
            }));
          }
        }

        return {
          ...prev,
          [selectedProcess.id]: newGeometry,
        };
      });
    },
    [selectedProcess.id, dimensionsByProcess]
  );

  const updateGeometry = useCallback(
    (newGeometry: GeometryInput) => {
      setGeometryByProcess((prev) => ({
        ...prev,
        [selectedProcess.id]: newGeometry,
      }));
    },
    [selectedProcess.id]
  );

  // --- Dimension updates (per-process) ---
  const updateDimension = useCallback(
    (key: keyof DimensionsShape, value: number | string | boolean | object) => {
      setDimensionsByProcess((prev) => {
        const current = prev[selectedProcess.id] ?? createDefaultDimensions();
        let newVal: any = value;

        if (typeof value === 'number') {
          newVal = Math.max(0, value);
        } else if (typeof value === 'boolean' || typeof value === 'object') {
          newVal = value;
        }

        const newDimensions = { ...current, [key]: newVal };

        if (key === 'length' || key === 'width') {
          newDimensions.materialLength = 0;
          newDimensions.materialWidth = 0;
        }

        return { ...prev, [selectedProcess.id]: newDimensions };
      });

      // Clear sheet material selection when thickness changes
      if (key === 'thickness') {
        setSelectedSheetMaterialByProcess((prev) => ({
          ...prev,
          [selectedProcess.id]: null,
        }));
      }

      // Reset painting parameters when dimensions change (length, width, or thickness)
      if (key === 'length' || key === 'width' || key === 'thickness') {
        setPaintingParameters({
          selectedColorId: null,
          sides: 'one',
          dc: null,
        });
      }

      if (key === 'materialLength') {
        setNestingParameters((prev) => ({
          ...prev,
          sheetLength: typeof value === 'number' ? value : Number(value) || 0,
        }));
      }
      if (key === 'materialWidth') {
        setNestingParameters((prev) => ({
          ...prev,
          sheetWidth: typeof value === 'number' ? value : Number(value) || 0,
        }));
      }
    },
    [selectedProcess.id]
  );

  const updateBendingParameter = useCallback(
    (key: keyof BendingParameters, value: number) => {
      setBendingByProcess((prev) => {
        const current = prev[selectedProcess.id] ?? { numberOfBendings: 0 };
        return {
          ...prev,
          [selectedProcess.id]: { ...current, [key]: Math.max(0, value) },
        };
      });
    },
    [selectedProcess.id]
  );

  const updateWeldingParameter = useCallback(
    (key: keyof WeldingParameters, value: number) => {
      setWeldingByProcess((prev) => {
        const current = prev[selectedProcess.id] ?? { numberOfPins: 0 };
        return {
          ...prev,
          [selectedProcess.id]: { ...current, [key]: Math.max(0, value) },
        };
      });
    },
    [selectedProcess.id]
  );

  const updatePaintingParameter = useCallback(
    (key: keyof PaintingParameters, value: any) => {
      setPaintingParameters((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const updateNestingParameter = useCallback(
    (key: keyof NestingParameters, value: number) => {
      setNestingParameters((prev) => ({ ...prev, [key]: Math.max(0, value) }));
    },
    []
  );

  // --- Profile helpers (per-process) ---
  const updateProfileField = useCallback(
    (key: keyof ProfileParameters | string, value: any) => {
      setProfileByProcess((prev) => {
        const cur = prev[selectedProcess.id] ?? createDefaultProfile();

        // Clear material selection when shape dimensions change for flat-bar
        if (
          (key === 'shapeDimensions' || key.startsWith('shapeDimensions.')) &&
          cur.shape === 'flat-bar'
        ) {
          return {
            ...prev,
            [selectedProcess.id]: {
              ...cur,
              [key as any]: value,
              selectedMaterial: null, // Clear material selection
            },
          };
        }

        return {
          ...prev,
          [selectedProcess.id]: { ...cur, [key as any]: value },
        };
      });
    },
    [selectedProcess.id]
  );

  const updateHole = useCallback(
    (index: number, hole: HoleSpec) => {
      setProfileByProcess((prev) => {
        const cur = prev[selectedProcess.id] ?? createDefaultProfile();
        const holes = [...(cur.holes ?? [])];
        if (index < 0 || index >= holes.length) return prev;
        holes[index] = hole;
        return { ...prev, [selectedProcess.id]: { ...cur, holes } };
      });
    },
    [selectedProcess.id]
  );

  const addHole = useCallback(() => {
    setProfileByProcess((prev) => {
      const cur = prev[selectedProcess.id] ?? createDefaultProfile();
      const holes = [...(cur.holes ?? [])];
      const newHole: HoleSpec = {
        id: `h${Date.now()}`,
        diameter_mm: 0,
        count: 0,
        threaded: false,
      };
      const threadedIndex = holes.findIndex(
        (h) => !!h.threaded || h.id === 'threaded'
      );
      if (threadedIndex === -1) holes.push(newHole);
      else holes.splice(threadedIndex, 0, newHole);
      return { ...prev, [selectedProcess.id]: { ...cur, holes } };
    });
  }, [selectedProcess.id]);

  const removeHole = useCallback(
    (index: number) => {
      setProfileByProcess((prev) => {
        const cur = prev[selectedProcess.id] ?? createDefaultProfile();
        const holes = [...(cur.holes ?? [])];
        if (index < 0 || index >= holes.length) return prev;
        const target = holes[index];
        if (target.id === 'threaded') {
          holes[index] = { ...target, count: 0 };
        } else {
          holes.splice(index, 1);
        }
        return { ...prev, [selectedProcess.id]: { ...cur, holes } };
      });
    },
    [selectedProcess.id]
  );

  const setThreadedCount = useCallback(
    (count: number) => {
      setProfileByProcess((prev) => {
        const cur = prev[selectedProcess.id] ?? createDefaultProfile();
        const holes = [...(cur.holes ?? [])];
        const ti = holes.findIndex((h) => !!h.threaded || h.id === 'threaded');
        if (ti === -1) {
          holes.push({
            id: 'threaded',
            diameter_mm: 0,
            count: Math.max(0, count),
            threaded: true,
          });
        } else {
          holes[ti] = {
            ...holes[ti],
            count: Math.max(0, count),
            threaded: true,
          };
        }
        return { ...prev, [selectedProcess.id]: { ...cur, holes } };
      });
    },
    [selectedProcess.id]
  );

  const clearCurrentProcess = useCallback(() => {
    // Reset dimensions
    setDimensionsByProcess((prev) => ({
      ...prev,
      [selectedProcess.id]: createDefaultDimensions(),
    }));

    // Reset bending
    setBendingByProcess((prev) => ({
      ...prev,
      [selectedProcess.id]: { numberOfBendings: 0 },
    }));

    // Reset welding
    setWeldingByProcess((prev) => ({
      ...prev,
      [selectedProcess.id]: { numberOfPins: 0 },
    }));

    // Reset geometry (HAAS, threading, etc.)
    setGeometryByProcess((prev) => ({
      ...prev,
      [selectedProcess.id]: createDefaultGeometry(),
    }));

    // Reset profile
    setProfileByProcess((prev) => ({
      ...prev,
      [selectedProcess.id]: createDefaultProfile(),
    }));

    // Reset sheet material
    setSelectedSheetMaterialByProcess((prev) => ({
      ...prev,
      [selectedProcess.id]: null,
    }));

    // Reset painting parameters (global)
    setPaintingParameters({
      selectedColorId: null,
      sides: 'one',
      dc: null,
    });

    // Reset nesting to defaults
    setNestingParameters({
      sheetWidth: 1250,
      sheetLength: 2500,
      retractionX: 0,
      retractionY: 0,
      distanceBetweenPartsX: 0,
      distanceBetweenPartsY: 0,
    });
  }, [selectedProcess.id]);

  const setSelectedSheetMaterial = useCallback(
    (material: SheetMaterial | null) => {
      setSelectedSheetMaterialByProcess((prev) => ({
        ...prev,
        [selectedProcess.id]: material,
      }));

      // Auto-update material dimensions when sheet is selected
      if (material) {
        setDimensionsByProcess((prev) => {
          const current = prev[selectedProcess.id] ?? createDefaultDimensions();
          return {
            ...prev,
            [selectedProcess.id]: {
              ...current,
              materialWidth: material.width_mm,
              materialLength: material.height_mm,
            },
          };
        });

        // Also update nesting parameters
        setNestingParameters((prev) => ({
          ...prev,
          sheetWidth: material.width_mm,
          sheetLength: material.height_mm,
        }));
      }
    },
    [selectedProcess.id]
  );

  // expose current values
  const dimensions =
    dimensionsByProcess[selectedProcess.id] ?? createDefaultDimensions();
  const bendingParameters = bendingByProcess[selectedProcess.id] ?? {
    numberOfBendings: 0,
  };
  const weldingParameters = weldingByProcess[selectedProcess.id] ?? {
    numberOfPins: 0,
  };
  const geometry =
    geometryByProcess[selectedProcess.id] ?? createDefaultGeometry();
  const profileParameters =
    profileByProcess[selectedProcess.id] ?? createDefaultProfile();
  const selectedSheetMaterial =
    selectedSheetMaterialByProcess[selectedProcess.id] ?? null;

  // calculation core
  const calculation = useMemo((): CalculationResult => {
    const toNumber = (v: any) => {
      if (v == null) return 0;
      if (typeof v === 'number') return v;
      const parsed = parseFloat(String(v).replace(',', '.'));
      return Number.isFinite(parsed) ? parsed : 0;
    };

    const length = toNumber(dimensions.length);
    const width = toNumber(dimensions.width);
    const thickness = Math.max(1, toNumber(dimensions.thickness));
    const materialLength = toNumber(dimensions.materialLength);
    const materialWidth = toNumber(dimensions.materialWidth);
    const holes = toNumber(dimensions.holes);
    const holesSmall = toNumber(dimensions.holesSmall);
    const holesLarge = toNumber(dimensions.holesLarge);
    const complexity = dimensions.complexity ?? 'basic';

    const numberOfBendings = toNumber(bendingParameters.numberOfBendings);
    const numberOfPins = toNumber(weldingParameters.numberOfPins);

    const { selectedColorId, sides } = paintingParameters;
    const {
      sheetWidth,
      sheetLength,
      retractionX,
      retractionY,
      distanceBetweenPartsX,
      distanceBetweenPartsY,
    } = nestingParameters;

    const selectedPaintColorGlobal =
      paintColors.find((c) => c.id === selectedColorId) ?? null;
    const costPerM2Global = selectedPaintColorGlobal?.costPerM2 ?? 0;

    const complexityFactor = complexity === 'moderate' ? 1.3 : 1.0;

    let finalTimeMinutes = 0;
    let P4 = 0,
      Q4 = 0,
      Y4 = 0;
    let AB4 = 0,
      AC4 = 0;
    let r2ProcessingTime = 0;

    if (selectedProcess.id === 'ensis-laser') {
      const getThicknessFactor = (t: number, materialId: string) => {
        const code = materialId === 'steel' ? 'PL' : 'AL';
        if (code === 'PL') {
          if (t === 3) return 0.5;
          if (t === 4) return 0.58;
          if (t === 5) return 0.69;
          if (t === 6) return 0.82;
          if (t === 8) return 0.94;
          if (t === 10) return 1.35;
          if (t === 12) return 1.42;
          if (t === 15) return 1.67;
          if (t === 20) return 2.03;
        } else {
          if (t === 4) return 0.62;
          if (t === 5) return 0.76;
          if (t === 6) return 1.5;
          if (t === 8) return 1.68;
          if (t === 10) return 2.38;
          if (t === 12) return 2.4;
        }
        return 0;
      };

      const thicknessFactor = getThicknessFactor(
        thickness,
        selectedMaterial.id
      );
      const perimeter = (width + length) * 2;
      const smallHoleTime = holesSmall * 30;
      const largeHoleTime = holesLarge * 50;
      finalTimeMinutes =
        (((perimeter + smallHoleTime + largeHoleTime) * thicknessFactor) /
          1000) *
        1.05;

      // Apply 0.8 multiplier for stainless steel
      if (selectedMaterial.id === 'stainless') {
        finalTimeMinutes = finalTimeMinutes * 0.8;
      }

      if (
        selectedMaterial.id === 'steel' ||
        selectedMaterial.id === 'stainless'
      ) {
        const partAreaM2 = (length * width) / 1000000;
        const productionTime = Math.max(2, partAreaM2 * 15);
        r2ProcessingTime = 0.3 + productionTime;
      }

      // Nesting calculation - no retractions
      const hasValidDimensions = width > 0 && length > 0;

      if (hasValidDimensions) {
        const calcP4 =
          Math.floor(sheetWidth / Math.max(1, width)) *
          Math.floor(sheetLength / Math.max(1, length));

        const calcQ4 =
          Math.floor(sheetWidth / Math.max(1, length)) *
          Math.floor(sheetLength / Math.max(1, width));

        P4 = calcP4;
        Q4 = calcQ4;
        Y4 = Math.max(P4, Q4);
      } else {
        P4 = 0;
        Q4 = 0;
        Y4 = 0;
      }
      AB4 = 0;
      AC4 = 0;
    } else {
      // punching branch with perforation support
      // Nesting calculation - no retractions
      const hasValidDimensions = width > 0 && length > 0;

      if (hasValidDimensions) {
        const calcP4 =
          Math.floor(sheetWidth / Math.max(1, width)) *
          Math.floor(sheetLength / Math.max(1, length));

        const calcQ4 =
          Math.floor(sheetWidth / Math.max(1, length)) *
          Math.floor(sheetLength / Math.max(1, width));

        P4 = calcP4;
        Q4 = calcQ4;
        Y4 = Math.max(P4, Q4);
      } else {
        P4 = 0;
        Q4 = 0;
        Y4 = 0;
      }

      const R4 = 50;
      const T4 = 140;

      const regularHoles = holes;
      const perforationHoles = computePerforationHoles(dimensions);
      const totalHoles = regularHoles + perforationHoles;

      const S4 = ((width + length) * 2) / R4 + totalHoles;

      AB4 = 0.5 / (Y4 || 1);
      AC4 = (Y4 < 2 ? 30 : 60) / 60 / (Y4 || 1);

      const productionTimeMinutes =
        (S4 / T4 + AB4 + AC4) *
        1.25 *
        complexityFactor *
        (selectedMaterial.machinabilityFactor ?? 1);
      finalTimeMinutes = Math.ceil(productionTimeMinutes * 60) / 60;

      // Apply 0.8 multiplier for stainless steel
      if (selectedMaterial.id === 'stainless') {
        finalTimeMinutes = finalTimeMinutes * 0.8;
      }
    }

    // area, volume, weight (global dimension-based)
    const baseArea = length * width; // mm^2
    const volumeCm3 = (baseArea * thickness) / 1000; // cm^3
    const volumeM3 = volumeCm3 / 1000000;
    const weight = volumeM3 * (selectedMaterial.density ?? 0);

    const sheetArea = sheetLength * sheetWidth; // mm^2
    const L4 = Y4 > 0 ? sheetArea / Y4 : 0; // Area consumed per part (mm²)
    const M4 = Y4 > 0 ? 1 / Y4 : 0; // Fraction of sheet per part
    const areaM2 = L4 / 1000000; // Convert to m²

    const usagePerPart = M4; // Material usage per part (fraction of sheet)

    // bending
    const getBendingMultiplier = (len: number) => {
      if (len <= 1000) return 0.15;
      if (len <= 2000) return 0.21;
      if (len <= 3000) return 0.3;
      if (len <= 4000) return 0.4;
      return 0.4;
    };
    const bendingMultiplier = getBendingMultiplier(length);
    const bendingTime = Number(numberOfBendings || 0) * bendingMultiplier;

    // painting (global default)
    let paintingCostGlobal = 0;
    let paintingAreaM2Global = 0;
    if (selectedColorId) {
      // Use actual part area for painting calculation
      const partAreaM2 = baseArea / 1000000;
      const paintingMultiplier = sides === 'both' ? 2 : 1;
      paintingAreaM2Global = partAreaM2 * paintingMultiplier;

      console.log('PAINTING DEBUG:', {
        baseArea,
        partAreaM2,
        sides,
        paintingMultiplier,
        paintingAreaM2Global,
        costPerM2Global,
        calculatedCost: paintingAreaM2Global * costPerM2Global,
        areaM2_L4: areaM2,
        length,
        width,
      });

      if (selectedPaintColorGlobal?.costPerKg)
        paintingCostGlobal = weight * (selectedPaintColorGlobal.costPerKg ?? 0);
      else paintingCostGlobal = paintingAreaM2Global * costPerM2Global;
      if (!Number.isFinite(paintingCostGlobal) || paintingCostGlobal < 0)
        paintingCostGlobal = 0;
    } else {
      paintingCostGlobal = 0;
      paintingAreaM2Global = 0;
    }

    // welding
    const weldingTime = numberOfPins * 0.5 + (numberOfPins > 0 ? 0.3 : 0);

    // HAAS (Grioveliai) - process time only
    const haasEnabled = !!geometry.haasEnabled;
    const grooveLength_mm = Number(geometry.haasGrooveLength ?? 0);
    const singleGrooveWidth_mm = Number(geometry.haasGrooveWidth ?? 0);
    const totalGrooveWidth_mm = Number(geometry.haasTotalWidth ?? 0);
    const nuozulos = !!geometry.nuozulos;

    let haasGrooveProcessTime = 0;
    if (
      haasEnabled &&
      grooveLength_mm > 0 &&
      singleGrooveWidth_mm > 0 &&
      totalGrooveWidth_mm > 0
    ) {
      const estimatedNumberOfGrooves =
        totalGrooveWidth_mm / singleGrooveWidth_mm;
      const totalGrooveLengthMeters =
        (grooveLength_mm * estimatedNumberOfGrooves) / 1000;
      haasGrooveProcessTime = totalGrooveLengthMeters * 2; // 2 minutes per meter (process time only)

      if (!Number.isFinite(haasGrooveProcessTime) || haasGrooveProcessTime < 0)
        haasGrooveProcessTime = 0;
    }

    // Add nuožulos time when grioveliai enabled (even if no groove dimensions entered)
    if (haasEnabled && nuozulos && selectedProcess.id === 'ensis-laser') {
      haasGrooveProcessTime += 2; // +2 minutes for nuožulos
    }

    // Threading (Sriegiavimas) - process time only
    const threadingEnabled = !!geometry.threadingEnabled;
    const threadedHolesCount = Number(geometry.threadedHolesCount ?? 0);
    const threadingMethod = geometry.threadingMethod ?? 'manual';
    const threadingHoleDiameter = Number(geometry.threadingHoleDiameter ?? 8); // default 8mm

    let threadingProcessTime = 0;
    let threadingDC = 112; // Default to HAAS DC
    let drillingTime = 0; // Drilling time for manual threading (DC 252)
    if (threadingEnabled && threadedHolesCount > 0) {
      threadingProcessTime = calculateThreadingProcessTime(
        threadedHolesCount,
        threadingHoleDiameter,
        threadingMethod,
        thickness
      );

      // DC assignment logic:
      // - Manual threading (DC 256): Only when method is 'manual' AND thickness > 12mm
      // - HAAS threading (DC 112): When method is 'haas' OR thickness <= 12mm
      if (threadingMethod === 'manual' && thickness > 12) {
        threadingDC = 256; // Manual threading only for thick material (> 12mm)
        drillingTime = threadedHolesCount * 1.0; // 1 minute per hole for drilling
      } else {
        threadingDC = 112; // HAAS for all other cases
      }
    }

    // Calculate combined HAAS time if both groove and threading use HAAS
    let combinedHaasTime = 0;
    let shouldCombineHaas = false;

    // Calculate standalone nuožulos time (when nuožulos enabled without grioveliai)
    let standaloneNuozulosTime = 0;
    if (nuozulos && !haasEnabled && selectedProcess.id === 'ensis-laser') {
      standaloneNuozulosTime = 2; // 2 minutes for standalone nuožulos
    }

    if (haasEnabled && threadingEnabled && threadingMethod === 'haas') {
      // Both HAAS operations - combine them
      combinedHaasTime = haasGrooveProcessTime + threadingProcessTime;
      shouldCombineHaas = true;
    } else if (haasEnabled) {
      // Only HAAS grooving (may include nuožulos)
      combinedHaasTime = haasGrooveProcessTime;
    } else if (threadingEnabled && threadingMethod === 'haas') {
      // Only HAAS threading - check if nuožulos needs to be added
      if (nuozulos) {
        // Nuožulos + HAAS threading both go to DC 112
        combinedHaasTime = threadingProcessTime + 2; // +2 for nuožulos
      } else {
        combinedHaasTime = threadingProcessTime;
      }
    } else if (standaloneNuozulosTime > 0) {
      // Only standalone nuožulos (no grioveliai, no HAAS threading)
      combinedHaasTime = standaloneNuozulosTime;
    }

    // PROFILE (AC) calculation
    const profile = (() => {
      try {
        const p = (profileParameters ?? createDefaultProfile()) as any;
        const holesArr = p.holes ?? [];
        const selectedMaterial = p.selectedMaterial as FlatBarMaterial | null;

        const threadedHolesCount = holesArr.reduce(
          (sum: number, h: HoleSpec) =>
            sum + (h.threaded ? Number(h.count || 0) : 0),
          0
        );

        const diameterProductSumAll = (holesArr as HoleSpec[])
          .filter((h) => !h.threaded)
          .reduce(
            (s, h) => s + Number(h.diameter_mm || 0) * Number(h.count || 0),
            0
          );

        const drillingSpeed = 106;
        const threadProcessTime = 0.5;
        const setupMinutes = 0.3;

        const thickness_mm_actual = Number(p.thickness_mm ?? 10);
        const thickness_for_time = Math.max(10, thickness_mm_actual);

        const milledArea_mm2 = Number(p.milledArea_mm2 || 0);
        const milledPerimeter_mm = Number(p.milledPerimeter_mm || 0);
        const materialLength_mm = Math.max(0, Number(p.materialLength_mm || 0));
        const partLength_mm = Math.max(0, Number(p.partLength_mm || 0));

        const drillingTime_minutes =
          drillingSpeed > 0
            ? (diameterProductSumAll * thickness_for_time) / drillingSpeed
            : 0;

        // Enhanced threading time calculation for AC profiles (process time only)
        let threadingTime_minutes = 0;
        if (threadedHolesCount > 0) {
          // For AC profiles, use the threaded hole diameter from the holes array
          const threadedHole = holesArr.find((h: HoleSpec) => h.threaded);
          const acThreadDiameter = threadedHole?.diameter_mm || 8;

          // Use the same enhanced calculation for AC profiles (process time only)
          threadingTime_minutes = calculateThreadingProcessTime(
            threadedHolesCount,
            acThreadDiameter,
            threadingMethod,
            thickness_mm_actual
          );
        }

        const millingPasses = Math.max(1, Math.ceil(thickness_for_time / 4));
        const millingStep_mm = 7;
        const millingPath_mm =
          milledArea_mm2 > 0 ? milledArea_mm2 / millingStep_mm : 0;
        const millingAreaTime =
          millingPath_mm > 0 ? (millingPath_mm / 1000) * millingPasses : 0;
        const millingPerimeterTime =
          milledPerimeter_mm > 0
            ? (milledPerimeter_mm / 1000) * millingPasses
            : 0;
        const millingTime_minutes = Math.max(
          0,
          millingAreaTime + millingPerimeterTime
        );

        const processingMinutes =
          drillingTime_minutes + threadingTime_minutes + millingTime_minutes;

        const sawPrep_minutes = 1.33;
        const sawProcess_minutes = 0.5;
        const kerf_mm = 5;

        let partsPerBar = 0;
        if (partLength_mm > 0 && materialLength_mm > 0) {
          partsPerBar = Math.floor(
            materialLength_mm / (partLength_mm + kerf_mm)
          );
        }

        let perM = 0;
        if (partsPerBar > 0) {
          perM = materialLength_mm / partsPerBar / 1000;
        }

        let perUnit = 0;
        if (partsPerBar > 0) {
          perUnit = 1 / partsPerBar;
        }

        const isOptimized = !!p.optimizedMaterial;
        const millingFirst = partLength_mm <= 600;

        const DC_KOMPLEKT = 705;
        const DC_SAW = 108;
        const DC_MILL_DEFAULT = 106;
        const DC_MILL_PAINTING = 111;

        const profilePainting: PaintingParameters =
          (p.paintingParameters as PaintingParameters) ?? (null as any);

        const effectivePaintColorId =
          profilePainting?.selectedColorId ??
          paintingParameters.selectedColorId ??
          null;
        const effectiveSides =
          profilePainting?.sides ?? paintingParameters.sides ?? 'one';
        const effectivePaintColor =
          paintColors.find((c) => c.id === effectivePaintColorId) ?? null;
        const effectiveCostPerM2 = effectivePaintColor?.costPerM2 ?? 0;

        const rawShapeDims = p.shapeDimensions ?? {};
        const mergedShapeDims = {
          ...rawShapeDims,
          thickness_mm:
            rawShapeDims.thickness_mm ?? rawShapeDims.t ?? p.thickness_mm ?? 0,
          wall_mm:
            rawShapeDims.wall_mm ?? rawShapeDims.w ?? p.thickness_mm ?? 0,
        };

        const section = computeProfileSection(
          p.shape ?? 'flat-bar',
          mergedShapeDims
        );
        const sectionArea_mm2 = section.area_mm2 || 0;
        const sectionPerimeter_mm = section.perimeter_mm || 0;

        const paintingMultiplier = effectiveSides === 'both' ? 2 : 1;
        const paintingPerimeter_m = sectionPerimeter_mm / 1000;
        const paintingAreaM2Profile =
          paintingPerimeter_m * (partLength_mm / 1000) * paintingMultiplier;

        let profilePaintingCost = 0;
        const paintingSelectedForProfile = !!effectivePaintColorId;
        if (paintingSelectedForProfile) {
          if (effectivePaintColor?.costPerKg) {
            const area_m2 = sectionArea_mm2 / 1_000_000;
            const density = selectedMaterial.density ?? 0;
            const weight_per_meter_kg = area_m2 * density;
            const weight_one_part_kg =
              weight_per_meter_kg * (partLength_mm / 1000);
            profilePaintingCost =
              weight_one_part_kg * (effectivePaintColor.costPerKg ?? 0);
          } else {
            profilePaintingCost =
              paintingAreaM2Profile * (effectiveCostPerM2 ?? 0);
          }
          if (!Number.isFinite(profilePaintingCost) || profilePaintingCost < 0)
            profilePaintingCost = 0;
        }

        const millingCenter = paintingSelectedForProfile
          ? DC_MILL_PAINTING
          : DC_MILL_DEFAULT;

        // Determine milling DC based on width (for flat-bar)
        const shape = p.shape ?? 'flat-bar';
        const shapeDims = p.shapeDimensions ?? {};
        const width_mm = Number(shapeDims.width_mm ?? 0);

        // If width > 220mm, use DC 104 instead of DC 106
        let actualMillingCenter = millingCenter;
        if (shape === 'flat-bar' && width_mm > 220) {
          actualMillingCenter = paintingSelectedForProfile ? 111 : 104;
        }

        const opCenters: OperationCenter[] = [];
        if (!isOptimized) {
          opCenters.push({ operation: 'Komplektavimas', center: DC_KOMPLEKT });
        }

        if (millingFirst) {
          opCenters.push({ operation: 'Milling', center: actualMillingCenter });
          opCenters.push({ operation: 'Saw', center: DC_SAW });
        } else {
          opCenters.push({ operation: 'Saw', center: DC_SAW });
          opCenters.push({ operation: 'Milling', center: actualMillingCenter });
        }

        // Add threading operation for AC profiles if enabled
        if (threadingEnabled && threadedHolesCount > 0) {
          if (threadingMethod === 'manual') {
            // Manual threading (thickness > 12mm) - add drilling first
            if (thickness_mm_actual > 12) {
              opCenters.push({ operation: 'Gręžimas', center: 252 });
            }
            opCenters.push({ operation: 'Sriegiavimas', center: 256 });
          } else if (threadingMethod === 'haas') {
            opCenters.push({ operation: 'Sriegiavimas (HAAS)', center: 112 });
          }
        }

        if (paintingSelectedForProfile) {
          let paintingCenterId =
            profilePainting?.dc ??
            effectivePaintColor?.dc ??
            (effectivePaintColor?.id === 'r180'
              ? 635
              : effectivePaintColor?.id === 'r135'
              ? 631
              : effectivePaintColor?.id === 'r61'
              ? 604
              : effectivePaintColor?.id === 'r05'
              ? 608
              : 601);
          opCenters.push({ operation: 'Painting', center: paintingCenterId });
        }

        return {
          sawPrep_minutes,
          sawProcess_minutes,
          drillingTime_minutes,
          threadingTime_minutes,
          millingTime_minutes,
          processingMinutes,
          setupMinutes,
          threadedHolesCount,
          holeDetails: holesArr,
          operationCenters: opCenters,
          partsPerBar,
          materialOutputMeters: perM,
          materialOutputUnits: perUnit,
          partLength_mm,
          materialLength_mm,
          thickness_mm: thickness_mm_actual,
          milledArea_mm2,
          milledPerimeter_mm,
          komplektavimasPrep_minutes: !isOptimized ? 1 : 0,
          komplektavimasProcess_minutes: !isOptimized ? 1 : 0,
          paintingParameters: profilePainting ?? undefined,
          paintingCost: profilePaintingCost,
          paintingArea_m2: paintingAreaM2Profile,
          paintingPerimeter_m: paintingPerimeter_m,
          paintingSides: effectiveSides,
          paintingColorId: effectivePaintColorId,
          shape: p.shape ?? 'flat-bar',
          shapeDimensions: rawShapeDims ?? {},
          selectedMaterial,
          materialInfo: selectedMaterial
            ? {
                code: selectedMaterial.code,
                description: selectedMaterial.description,
                alloy: selectedMaterial.alloy,
              }
            : null,
        };
      } catch (err) {
        return {
          sawPrep_minutes: 1.33,
          sawProcess_minutes: 0.5,
          drillingTime_minutes: 0,
          threadingTime_minutes: 0,
          millingTime_minutes: 0,
          processingMinutes: 0,
          setupMinutes: 0,
          threadedHolesCount: 0,
          holeDetails: [],
          operationCenters: [
            { operation: 'Saw', center: 108 },
            { operation: 'Milling', center: 106 },
          ],
          partsPerBar: 0,
          materialOutputMeters: 0,
          materialOutputUnits: 0,
          partLength_mm: 0,
          materialLength_mm: 0,
          thickness_mm: 0,
          milledArea_mm2: 0,
          milledPerimeter_mm: 0,
          komplektavimasPrep_minutes: 0,
          komplektavimasProcess_minutes: 0,
          shape: 'flat-bar',
          shapeDimensions: {},
          paintingCost: 0,
          paintingArea_m2: 0,
          paintingPerimeter_m: 0,
          paintingSides: 'one',
          paintingColorId: null,
          selectedMaterial: null,
          materialInfo: null,
        };
      }
    })();

    // unified painting fields: profile preferred (hook-level)
    const profilePaintingCost = (profile as any)?.paintingCost ?? undefined;
    const profilePaintingArea = (profile as any)?.paintingArea_m2 ?? undefined;
    const profilePaintingPerimeter =
      (profile as any)?.paintingPerimeter_m ?? undefined;
    const profilePaintingSides = (profile as any)?.paintingSides ?? undefined;
    const profilePaintingColorId =
      (profile as any)?.paintingColorId ?? undefined;

    // Only use profile painting for AC profile process
    const finalPaintingCost =
      selectedProcess.id === 'ac-profile' &&
      profilePaintingCost !== undefined &&
      profilePaintingCost > 0
        ? profilePaintingCost
        : paintingCostGlobal;

    const finalPaintingArea_m2 =
      selectedProcess.id === 'ac-profile' &&
      profilePaintingArea !== undefined &&
      profilePaintingArea > 0
        ? profilePaintingArea
        : paintingAreaM2Global;

    console.log('FINAL PAINTING:', {
      selectedProcess: selectedProcess.id,
      profilePaintingCost,
      paintingCostGlobal,
      finalPaintingCost,
      profilePaintingArea,
      paintingAreaM2Global,
      finalPaintingArea_m2,
    });

    const finalPaintingPerimeter_m =
      profilePaintingPerimeter !== undefined && profilePaintingPerimeter > 0
        ? profilePaintingPerimeter
        : baseArea > 0
        ? (2 * (length + width)) / 1000
        : 0;

    const finalPaintingSides =
      profilePaintingSides !== undefined
        ? profilePaintingSides
        : paintingParameters.sides;

    const finalPaintingColorId =
      profilePaintingColorId !== undefined
        ? profilePaintingColorId
        : paintingParameters.selectedColorId;

    // Build operation centers for laser/punching
    const operationCenters: OperationCenter[] = [];

    if (finalTimeMinutes > 0 && selectedProcess.id !== 'ac-profile') {
      operationCenters.push({
        operation:
          selectedProcess.id === 'ensis-laser' ? 'Laser Cutting' : 'Punching',
        center: selectedProcess.id === 'ensis-laser' ? 205 : 209,
      });
    }

    if (r2ProcessingTime > 0)
      operationCenters.push({ operation: 'R2 apdirbimas', center: 208 });

    // Combined HAAS operations or individual operations
    if (shouldCombineHaas && combinedHaasTime > 0) {
      // Combined HAAS operation (grooves + threading)
      operationCenters.push({
        operation: 'HAAS (Grioveliai + Sriegiavimas)',
        center: 112,
      });
    } else {
      // Individual operations
      if (
        threadingEnabled &&
        threadedHolesCount > 0 &&
        threadingMethod === 'manual'
      ) {
        // Manual threading (thickness > 12mm) - add drilling first
        if (thickness > 12) {
          operationCenters.push({
            operation: 'Gręžimas',
            center: 252,
            timeMin: drillingTime,
          });
        }
        operationCenters.push({ operation: 'Sriegiavimas', center: 256 });
      }

      if (haasEnabled && haasGrooveProcessTime > 0) {
        // HAAS grooving only
        operationCenters.push({ operation: 'Grioveliai (HAAS)', center: 112 });
      }

      if (
        threadingEnabled &&
        threadedHolesCount > 0 &&
        threadingMethod === 'haas' &&
        !haasEnabled
      ) {
        // HAAS threading only (no grooves)
        operationCenters.push({
          operation: 'Sriegiavimas (HAAS)',
          center: 112,
        });
      }
    }

    if (bendingTime > 0)
      operationCenters.push({ operation: 'Bending', center: 204 });
    if (weldingTime > 0)
      operationCenters.push({ operation: 'Welding Pins', center: 207 });

    if (
      selectedProcess.id !== 'ac-profile' &&
      (paintingParameters.selectedColorId ?? null) &&
      paintingCostGlobal > 0
    ) {
      let paintingCenterId = 601;
      const globalColor = paintColors.find(
        (c) => c.id === paintingParameters.selectedColorId
      );
      if (globalColor?.id === 'r180') paintingCenterId = 635;
      else if (globalColor?.id === 'r135') paintingCenterId = 631;
      else if (globalColor?.id === 'r61') paintingCenterId = 604;
      else if (globalColor?.id === 'r05' && selectedMaterial.id === 'steel')
        paintingCenterId = 608;
      else if (selectedMaterial.id === 'zinc') paintingCenterId = 646;
      operationCenters.push({
        operation: 'Painting',
        center: paintingCenterId,
      });
    }

    // merge profile ops + dedupe etc.
    if (
      Array.isArray((profile as any).operationCenters) &&
      (profile as any).operationCenters.length > 0
    ) {
      const profileOpsNormalized = (profile as any).operationCenters.map(
        (o: any) => ({
          operation: o.operation,
          center: o.center,
        })
      );

      const merged = [...profileOpsNormalized, ...operationCenters];

      const seen = new Set<string>();
      let deduped: OperationCenter[] = [];
      for (const op of merged) {
        const key = String(op.operation || '').trim();
        if (!seen.has(key)) {
          seen.add(key);
          deduped.push(op);
        }
      }

      return {
        material: selectedMaterial,
        process: selectedProcess,
        geometry: { ...geometry },
        dimensions,
        bendingParameters,
        weldingParameters: { numberOfPins },
        paintingParameters,
        nestingParameters,
        volume: volumeCm3,
        weight,
        estimatedTime: finalTimeMinutes,
        bendingTime,
        weldingTime,
        r2ProcessingTime,
        paintingCost: finalPaintingCost,
        paintColors,
        operationCenters: deduped,
        haasTime: combinedHaasTime,
        threadingTime: threadingProcessTime,
        threadingDC,
        drillingTime,
        profile,
        breakdown: {
          baseTimeComponent:
            selectedProcess.id === 'ensis-laser'
              ? 0
              : 140 /
                (((width + length) * 2) / 50 +
                  (holes + computePerforationHoles(dimensions))),
          preparationTimeComponent: AB4,
          toolSelectionTime: AC4,
          totalSheetTime: finalTimeMinutes,
          timePerPart: finalTimeMinutes,
        },
        geometryDetails: {
          baseArea,
          totalHoles:
            selectedProcess.id === 'ensis-laser'
              ? holesSmall + holesLarge
              : holes + computePerforationHoles(dimensions),
          complexityFactor,
          totalPartsOnSheetX: Number.isFinite(P4) ? P4 : 0,
          totalPartsOnSheetY: Number.isFinite(Q4) ? Q4 : 0,
          totalPartsOnSheet: Number.isFinite(Y4) ? Y4 : 0,
          materialUsage: { sheetArea, totalPartArea: baseArea, usagePerPart },
        },
        paintingArea_m2: finalPaintingArea_m2,
        paintingPerimeter_m: finalPaintingPerimeter_m,
        paintingSides: finalPaintingSides,
        paintingColorId: finalPaintingColorId,
      } as CalculationResult;
    }

    return {
      material: selectedMaterial,
      process: selectedProcess,
      geometry: { ...geometry },
      dimensions,
      bendingParameters,
      weldingParameters: { numberOfPins },
      paintingParameters,
      nestingParameters,
      volume: volumeCm3,
      weight,
      estimatedTime: finalTimeMinutes,
      bendingTime,
      weldingTime,
      r2ProcessingTime,
      paintingCost: finalPaintingCost,
      paintColors,
      operationCenters,
      haasTime: combinedHaasTime,
      threadingTime: threadingProcessTime,
      threadingDC,
      drillingTime,
      profile,
      breakdown: {
        baseTimeComponent:
          selectedProcess.id === 'ensis-laser'
            ? 0
            : 140 /
              (((width + length) * 2) / 50 +
                (holes + computePerforationHoles(dimensions))),
        preparationTimeComponent: AB4,
        toolSelectionTime: AC4,
        totalSheetTime: finalTimeMinutes,
        timePerPart: finalTimeMinutes,
      },
      geometryDetails: {
        baseArea,
        totalHoles:
          selectedProcess.id === 'ensis-laser'
            ? holesSmall + holesLarge
            : holes + computePerforationHoles(dimensions),
        complexityFactor,
        totalPartsOnSheetX: Number.isFinite(P4) ? P4 : 0,
        totalPartsOnSheetY: Number.isFinite(Q4) ? Q4 : 0,
        totalPartsOnSheet: Number.isFinite(Y4) ? Y4 : 0,
        materialUsage: { sheetArea, totalPartArea: baseArea, usagePerPart },
      },
      areaM2,
      paintingArea_m2: finalPaintingArea_m2,
      paintingPerimeter_m: finalPaintingPerimeter_m,
      paintingSides: finalPaintingSides,
      paintingColorId: finalPaintingColorId,
    } as CalculationResult;
  }, [
    selectedMaterial,
    selectedProcess,
    dimensions,
    bendingParameters,
    weldingParameters,
    geometry,
    paintingParameters,
    nestingParameters,
    profileByProcess,
  ]);

  return {
    materials,
    processTypes,
    selectedMaterial,
    selectedProcess,
    dimensions,
    geometry,
    bendingParameters,
    weldingParameters,
    paintingParameters,
    paintColors,
    nestingParameters,
    profileParameters,
    selectedSheetMaterial,
    calculation,
    setSelectedMaterial: handleSetSelectedMaterial,
    setSelectedProcess,
    updateDimension,
    updateGeometry,
    updateBendingParameter,
    updatePaintingParameter,
    updateWeldingParameter,
    updateNestingParameter,
    setHaasEnabled,
    updateGeometryField,
    updateProfileField,
    updateHole,
    addHole,
    removeHole,
    setThreadedCount,
    setSelectedSheetMaterial,
    clearCurrentProcess,
  };
};

export default useCalculator;
