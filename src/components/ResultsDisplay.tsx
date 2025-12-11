import React from 'react';
import { CalculationResult } from '../types/calculator';
import {
  Weight,
  Zap,
  Settings,
  PieChart,
  CornerDownRight,
  Paintbrush,
  Wrench,
} from 'lucide-react';

interface ResultsDisplayProps {
  calculation: CalculationResult;
}

export const ResultsDisplay: React.FC<ResultsDisplayProps> = ({
  calculation,
}) => {
  const formatTime = (minutes = 0): string =>
    `${(Number(minutes) || 0).toFixed(2)} min`;
  const formatWeight = (kg = 0): string => `${(Number(kg) || 0).toFixed(3)} kg`;
  const formatMeters = (m = 0): string => `${Number(m || 0).toFixed(3)} m`;
  const formatUnits = (u = 0): string => `${Number(u || 0).toFixed(3)} units`;

  const processId = (calculation?.process as any)?.id ?? '';
  const toolSelection = Number(
    (calculation as any)?.breakdown?.toolSelectionTime ?? 0
  );
  const laserDefaultPrep = 0.15;
  const mainPrep =
    processId === 'ensis-laser'
      ? laserDefaultPrep + toolSelection
      : Number((calculation as any)?.breakdown?.preparationTimeComponent ?? 0) +
        toolSelection;

  const estimated = Number(calculation.estimatedTime ?? 0);
  // For laser, finalTimeMinutes is pure production time (no prep included)
  // For other processes, estimatedTime includes everything, so subtract prep
  const mainProduction =
    processId === 'ensis-laser' ? estimated : Math.max(0, estimated - mainPrep);

  const haasTime = Number(calculation.haasTime ?? 0);

  // R2 values: total r2ProcessingTime includes prep (0.3) + production.
  const r2Time = Number((calculation as any).r2ProcessingTime ?? 0);
  const r2Production = r2Time > 0 ? Math.max(0, r2Time - 0.3) : 0;

  // Threading values - PURE process time only (prep shown separately)
  const threadingTime = Number(calculation.threadingTime ?? 0);
  const threadingDC = calculation.threadingDC ?? null;

  // Get nuožulos status from geometry
  const nuozulos = !!(calculation?.geometry as any)?.nuozulos;
  const nuozulosTime = processId === 'ensis-laser' && nuozulos ? 2 : 0; // 2 minutes for nuožulos

  // Check for HAAS combination scenario
  const hasHaasGrooves = haasTime > 0;
  const hasHaasThreading = threadingTime > 0 && threadingDC === 112;
  const shouldCombineHaas = hasHaasGrooves && hasHaasThreading;
  const hasStandaloneNuozulos = nuozulos && !hasHaasGrooves; // nuožulos without HAAS grooving

  // Determine material type for threading sequencing
  const isSteelMaterial =
    (calculation as any)?.materialType === 'steel' ||
    processId === 'ensis-laser'; // laser typically steel

  // Painting metadata lists
  const paintColorsList = (calculation as any)?.paintColors ?? [];

  // For AC/profile flows, prefer unified calculation fields (hook now provides them)
  // Use calculation-level unified painting fields first (profile preferred inside hook)
  const effectivePaintingCost = Number(calculation?.paintingCost ?? 0);
  const effectivePaintingArea = Number(calculation?.paintingArea_m2 ?? 0);
  const effectivePaintingPerimeter = Number(
    calculation?.paintingPerimeter_m ?? 0
  );
  const effectivePaintingSides =
    calculation?.paintingSides ??
    calculation?.paintingParameters?.sides ??
    'one';
  const effectivePaintingColorId =
    calculation?.paintingColorId ??
    calculation?.paintingParameters?.selectedColorId ??
    null;

  const effectivePaintColor =
    paintColorsList.find((c: any) => c.id === effectivePaintingColorId) ?? null;

  // Try to read painting operation center from operationCenters (preferred)
  const paintingOp = (calculation.operationCenters || []).find(
    (op: any) => String(op.operation || '').toLowerCase() === 'painting'
  );
  const paintingDC = paintingOp?.center ?? null;

  // Fallback mapping (for safety) - prefer chosen color then default
  const fallbackPaintingDC = (() => {
    const c = effectivePaintColor;
    if (!c) return null;
    if (c.id === 'r180') return 635;
    if (c.id === 'r135') return 631;
    if (c.id === 'r61') return 604;
    if (c.id === 'r05') return 608;
    return 601;
  })();

  const paintingCenterToShow = paintingDC ?? fallbackPaintingDC;

  // AC/profile breakdown (if present)
  const acIsSelected = processId === 'ac-profile';
  const profile = (calculation as any)?.profile as any;
  const acHasProfile = acIsSelected && profile;

  // Helper to render an AC operation card based on operation name and center
  const renderAcOperation = (op: any, idx: number) => {
    const name = (op.operation || '').toString();
    const key = `${name}-${op.center ?? idx}-${idx}`;
    const opLower = name.toLowerCase();

    // Skip painting ops here (we present a single summary below)
    if (
      opLower.includes('paint') ||
      opLower.includes('daž') ||
      opLower.includes('dažymas')
    ) {
      return null;
    }

    // Drilling operation (Gręžimas) - DC 252
    if (opLower.includes('gręž') || opLower.includes('grez')) {
      const drillingTime = op.timeMin || 0;
      return (
        <div
          key={key}
          className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium mb-1">Gręžimas</h3>
              <div className="flex items-center space-x-4 text-sm opacity-90">
                <span>Prep: {formatTime(0.3)}</span>
                <span>Gamyba: {formatTime(drillingTime)}</span>
                <span>DC: {op.center ?? 252}</span>
              </div>
            </div>
            <div className="bg-white/20 p-3 rounded-full">
              <Wrench className="w-6 h-6" />
            </div>
          </div>
        </div>
      );
    }

    // Threading operations
    if (opLower.includes('srieg') || opLower.includes('thread')) {
      const isHaasThreading = opLower.includes('haas');
      const dc = isHaasThreading ? 112 : 256;
      const threadingName = isHaasThreading
        ? 'Sriegiavimas (HAAS)'
        : 'Sriegiavimas';

      return (
        <div
          key={key}
          className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg p-4 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium mb-1">{threadingName}</h3>
              <div className="flex items-center space-x-4 text-sm opacity-90">
                <span>Prep: {formatTime(0.3)}</span>
                <span>Gamyba: {formatTime(op.timeMin || threadingTime)}</span>
                <span>DC: {dc}</span>
              </div>
            </div>
            <div className="bg-white/20 p-3 rounded-full">
              <Wrench className="w-6 h-6" />
            </div>
          </div>
        </div>
      );
    }

    // Komplektavimas / Assembly to AC
    if (opLower.includes('komplekt')) {
      const prepMinutes =
        profile?.komplektavimasPrep_minutes ?? profile?.setupMinutes ?? 0.3;
      const processMinutes = profile?.komplektavimasProcess_minutes ?? 0;

      return (
        <div
          key={key}
          className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg p-4 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium mb-1">Komplektavimas į AC</h3>
              <div className="flex items-center space-x-4 text-sm opacity-90">
                <span>Prep: {formatTime(prepMinutes)}</span>
                <span>Gamyba: {formatTime(processMinutes)}</span>
                <span>DC: {op.center ?? 705}</span>
              </div>
            </div>
            <div className="bg-white/20 p-3 rounded-full">
              <Settings className="w-6 h-6" />
            </div>
          </div>
        </div>
      );
    }

    // Saw
    if (
      opLower.includes('saw') ||
      opLower.includes('pjov') ||
      opLower.includes('cut')
    ) {
      return (
        <div
          key={key}
          className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium mb-1">Saw</h3>
              <div className="flex items-center space-x-4 text-sm opacity-90">
                <span>
                  Prep: {formatTime(profile?.sawPrep_minutes ?? 1.33)}
                </span>
                <span>
                  Process: {formatTime(profile?.sawProcess_minutes ?? 0.5)}
                </span>
                <span>DC: {op.center ?? 108}</span>
              </div>
            </div>
            <div className="bg-white/20 p-3 rounded-full">
              <Settings className="w-6 h-6" />
            </div>
          </div>
        </div>
      );
    }

    // Milling
    if (
      opLower.includes('mill') ||
      opLower.includes('frez') ||
      opLower.includes('milling')
    ) {
      // use op.center (which the hook sets to 111 when profile painting is active)
      const millDC = op.center ?? 106;
      return (
        <div
          key={key}
          className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg p-4 text-white"
        >
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <h3 className="text-sm font-medium mb-1">Milling</h3>

              <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 text-sm opacity-90">
                <div className="flex items-center space-x-4">
                  <span>Prep: {formatTime(profile?.setupMinutes ?? 0.3)}</span>
                  <span>
                    Process: {formatTime(profile?.processingMinutes ?? 0)}
                  </span>
                  <span>DC: {millDC}</span>
                </div>
                {/* intentionally minimal: show only Prep, Process and DC */}
              </div>
            </div>

            <div className="bg-white/20 p-3 rounded-full">
              <Zap className="w-6 h-6" />
            </div>
          </div>
        </div>
      );
    }

    // Generic fallback card for unknown operations
    return (
      <div key={key} className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium mb-1">{name || 'Operation'}</h3>
            <div className="flex items-center space-x-4 text-sm opacity-90">
              <span>Prep: {formatTime(profile?.setupMinutes ?? 0.3)}</span>
              <span>
                Process: {formatTime(profile?.processingMinutes ?? 0)}
              </span>
              <span>DC: {op.center ?? '-'}</span>
            </div>
          </div>
          <div className="bg-white/20 p-3 rounded-full">
            <Settings className="w-6 h-6" />
          </div>
        </div>
      </div>
    );
  };

  // Single painting summary card used for both AC and non-AC flows.
  const PaintingSummary: React.FC = () => {
    if (!effectivePaintingColorId) return null;
    return (
      <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white">
        <div className="flex items-start gap-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium mb-2">Dažymas</h3>

            <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-6 text-sm opacity-90">
              <div className="flex flex-col">
                <span className="text-xs">
                  Kaina:{' '}
                  <strong>€{(effectivePaintingCost ?? 0).toFixed(2)}</strong>
                </span>
                <span className="text-xs">
                  Plotas:{' '}
                  <strong>
                    {((calculation as any).areaM2 > 0
                      ? (calculation as any).areaM2
                      : (calculation.geometryDetails?.baseArea ?? 0) / 1000000
                    ).toFixed(3)}{' '}
                    m²
                  </strong>
                </span>
              </div>

              <div className="flex items-center gap-3 mt-2 sm:mt-0">
                <div className="flex flex-col text-xs break-words whitespace-normal">
                  <span className="break-words whitespace-normal">
                    Kodas:{' '}
                    <strong className="break-words whitespace-normal">
                      {effectivePaintColor?.colorCode ??
                        effectivePaintColor?.name ??
                        '-'}
                    </strong>
                  </span>
                  {effectivePaintColor?.erpCode && (
                    <span className="break-words whitespace-normal">
                      ERP: <strong>{effectivePaintColor.erpCode}</strong>
                    </span>
                  )}
                  {effectivePaintColor?.name && (
                    <span className="break-words whitespace-normal">
                      {effectivePaintColor.name}
                    </span>
                  )}
                  <span>
                    DC: <strong>{paintingCenterToShow ?? '-'}</strong>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex-shrink-0">
            <div className="bg-white/20 p-3 rounded-full">
              <Paintbrush className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* AC-specific UI (operations + profile summary) */}
      {acHasProfile ? (
        <div className="space-y-3">
          {/* Render AC operations in canonical order: prefer calculation.operationCenters (hook-merged order),
              but filter out any Painting op so it doesn't duplicate the main PaintingSummary */}
          {(
            (Array.isArray(calculation?.operationCenters)
              ? calculation.operationCenters
              : Array.isArray(profile?.operationCenters)
              ? profile.operationCenters
              : []) as any[]
          )
            .filter(
              (op) =>
                !String(op.operation || '')
                  .toLowerCase()
                  .includes('paint')
            )
            .map((op: any, idx: number) => renderAcOperation(op, idx))}

          {/* Single Painting summary shown here (hook provides unified painting fields) */}
          <PaintingSummary />

          {/* Profile material summary — moved below painting (per request) */}
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 rounded-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold mb-1">Profile summary</h4>
                <div className="text-xs opacity-90">
                  Material output per profile
                </div>
              </div>

              <div className="flex items-center space-x-6">
                <div className="text-center">
                  <div className="text-xs opacity-90">Meters / profile</div>
                  <div className="font-bold text-lg">
                    {formatMeters(profile?.materialOutputMeters ?? 0)}
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-xs opacity-90">Units (fraction)</div>
                  <div className="font-bold text-lg">
                    {formatUnits(profile?.materialOutputUnits ?? 0)}
                  </div>
                </div>

                <div className="text-center">
                  <div className="text-xs opacity-90">Parts / bar</div>
                  <div className="font-bold text-lg">
                    {profile?.partsPerBar ?? 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Non-AC process UI (existing blocks preserved) */
        <div className="space-y-3">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-medium mb-1">
                  {processId === 'ensis-laser' ? 'Lazeris' : 'Štampas'}
                </h3>
                <div className="flex items-center space-x-4 text-sm opacity-90">
                  <span>Prep: {formatTime(mainPrep)}</span>
                  <span>Gamyba: {formatTime(mainProduction)}</span>
                  <span>DC: {processId === 'ensis-laser' ? '205' : '209'}</span>
                </div>
              </div>
              <div className="bg-white/20 p-3 rounded-full">
                {processId === 'ensis-laser' ? (
                  <Zap className="w-6 h-6" />
                ) : (
                  <Settings className="w-6 h-6" />
                )}
              </div>
            </div>
          </div>

          {/* R2 processing (laser + steel) */}
          {r2Time > 0 && (
            <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium mb-1">R2 apdirbimas</h3>
                  <div className="flex items-center space-x-4 text-sm opacity-90">
                    <span>Prep: {formatTime(0.3)}</span>
                    <span>Gamyba: {formatTime(r2Production)}</span>
                    <span>DC: 208</span>
                  </div>
                </div>
                <div className="bg-white/20 p-3 rounded-full">
                  <Settings className="w-6 h-6" />
                </div>
              </div>
            </div>
          )}

          {/* Drilling (Gręžimas) - DC 252 (only for manual threading with thickness > 12mm) */}
          {(() => {
            const drillingOp = (calculation.operationCenters || []).find(
              (op: any) =>
                String(op.operation || '')
                  .toLowerCase()
                  .includes('gręž') ||
                String(op.operation || '')
                  .toLowerCase()
                  .includes('grez')
            );
            const drillingTime =
              drillingOp?.timeMin || (calculation as any)?.drillingTime || 0;
            return drillingTime > 0 ? (
              <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium mb-1">Gręžimas</h3>
                    <div className="flex items-center space-x-4 text-sm opacity-90">
                      <span>Prep: {formatTime(0.3)}</span>
                      <span>Gamyba: {formatTime(drillingTime)}</span>
                      <span>DC: 252</span>
                    </div>
                  </div>
                  <div className="bg-white/20 p-3 rounded-full">
                    <Wrench className="w-6 h-6" />
                  </div>
                </div>
              </div>
            ) : null;
          })()}

          {/* Combined HAAS block (when both grooves and threading use HAAS) */}
          {shouldCombineHaas ? (
            <div className="bg-gradient-to-r from-sky-500 to-sky-600 rounded-lg p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium mb-1">HAAS</h3>
                  <div className="flex items-center space-x-4 text-sm opacity-90">
                    <span>Prep: {formatTime(0.3)}</span>
                    <span>Gamyba: {formatTime(haasTime + threadingTime)}</span>
                    <span>DC: 112</span>
                  </div>
                </div>
                <div className="bg-white/20 p-3 rounded-full">
                  <Zap className="w-6 h-6" />
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Individual Threading block (when not HAAS or when HAAS but no grooves) */}
              {threadingTime > 0 && !hasHaasThreading && (
                <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium mb-1">Sriegiavimas</h3>
                      <div className="flex items-center space-x-4 text-sm opacity-90">
                        <span>Prep: {formatTime(0.3)}</span>
                        <span>Gamyba: {formatTime(threadingTime)}</span>
                        <span>DC: {threadingDC}</span>
                      </div>
                    </div>
                    <div className="bg-white/20 p-3 rounded-full">
                      <Wrench className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              )}

              {/* Individual HAAS Threading block (when HAAS threading but no grooves) */}
              {threadingTime > 0 && hasHaasThreading && !hasHaasGrooves && (
                <div className="bg-gradient-to-r from-sky-500 to-sky-600 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium mb-1">
                        Sriegiavimas (HAAS)
                      </h3>
                      <div className="flex items-center space-x-4 text-sm opacity-90">
                        <span>Prep: {formatTime(0.3)}</span>
                        <span>Gamyba: {formatTime(threadingTime)}</span>
                        <span>DC: 112</span>
                      </div>
                    </div>
                    <div className="bg-white/20 p-3 rounded-full">
                      <Zap className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              )}

              {/* Individual HAAS block (grooves only, when threading is not HAAS) */}
              {haasTime > 0 && !hasHaasThreading && (
                <div className="bg-gradient-to-r from-sky-500 to-sky-600 rounded-lg p-4 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium mb-1">HAAS</h3>
                      <div className="flex items-center space-x-4 text-sm opacity-90">
                        <span>Prep: {formatTime(0.3)}</span>
                        <span>Gamyba: {formatTime(haasTime)}</span>
                        <span>DC: 112</span>
                      </div>
                    </div>
                    <div className="bg-white/20 p-3 rounded-full">
                      <Zap className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Standalone Nuožulos block (when nuožulos is selected but no HAAS grooving) */}
          {hasStandaloneNuozulos && (
            <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium mb-1">Nuožulos</h3>
                  <div className="flex items-center space-x-4 text-sm opacity-90">
                    <span>Prep: {formatTime(0.3)}</span>
                    <span>Gamyba: {formatTime(nuozulosTime)}</span>
                    <span>DC: 112</span>
                  </div>
                </div>
                <div className="bg-white/20 p-3 rounded-full">
                  <Settings className="w-6 h-6" />
                </div>
              </div>
            </div>
          )}

          {/* Lenkimas */}
          {calculation.bendingTime > 0 && (
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium mb-1">Lenkimas</h3>
                  <div className="flex items-center space-x-4 text-sm opacity-90">
                    <span>Prep: {formatTime(2)}</span>
                    <span>Gamyba: {formatTime(calculation.bendingTime)}</span>
                    <span>DC: 204</span>
                  </div>
                </div>
                <div className="bg-white/20 p-3 rounded-full">
                  <CornerDownRight className="w-6 h-6" />
                </div>
              </div>
            </div>
          )}

          {/* Welding */}
          {calculation.weldingTime > 0 && (
            <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium mb-1">
                    Kontaktinis suvirinimas
                  </h3>
                  <div className="flex items-center space-x-4 text-sm opacity-90">
                    <span>Prep: {formatTime(0.3)}</span>
                    <span>
                      Gamyba:{' '}
                      {formatTime(
                        (calculation.weldingParameters?.numberOfPins ?? 0) * 0.5
                      )}
                    </span>
                    <span>DC: 207</span>
                  </div>
                </div>
                <div className="bg-white/20 p-3 rounded-full">
                  <Zap className="w-6 h-6" />
                </div>
              </div>
            </div>
          )}

          {/* Single painting summary for non-AC flows (will render only if a color is chosen) */}
          <PaintingSummary />

          {/* Material Usage & Weight - only show when there are valid calculations */}
          {(calculation.geometryDetails?.totalPartsOnSheet ?? 0) > 0 && (
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <h4 className="text-sm font-semibold text-gray-800 mb-3 flex items-center">
                <PieChart className="w-4 h-4 mr-2 text-orange-600" />
                Žaliavos išeiga
              </h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                  <span className="text-xs text-gray-700">
                    Detalės ant lapo
                  </span>
                  <span className="text-xs font-semibold text-gray-800">
                    {calculation.geometryDetails?.totalPartsOnSheet ?? 0}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                  <span className="text-xs text-gray-700">
                    Išeiga per vienetą
                  </span>
                  <span className="text-xs font-semibold text-gray-800">
                    {(
                      calculation.geometryDetails?.materialUsage
                        ?.usagePerPart ?? 0
                    ).toFixed(3)}
                  </span>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white rounded-lg border border-gray-200 p-3">
            <div className="flex items-center space-x-2 mb-2">
              <Weight className="w-4 h-4 text-gray-600" />
              <h4 className="text-xs font-semibold text-gray-800">Svoris</h4>
            </div>
            <p className="text-lg font-bold text-gray-900">
              {formatWeight(calculation.weight ?? 0)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResultsDisplay;
