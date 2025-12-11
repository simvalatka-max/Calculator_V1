// src/data/shapes.ts
import { Shape } from '../types/calculator';

/**
 * Canonical shape list used by UI dropdowns and selectors.
 * - id: stable key used across the app
 * - name: human-readable label (Lithuanian)
 * - label: added for components that expect `label` instead of `name`
 * - icon: optional lucide icon name (used when available)
 *
 * Components read `label` or `name` (fallback to id).
 */
const SHAPES: Array<Shape & { label?: string }> = [
  { id: 'flat-bar', name: 'Juosta', label: 'Juosta', icon: 'Minus' },
  {
    id: 'square-tube',
    name: 'Kv. vamzdis',
    label: 'Kv. vamzdis',
    icon: 'Square',
  },
  {
    id: 'rectangle-tube',
    name: 'Stačiakampis vamzdis',
    label: 'Stačiakampis vamzdis',
    icon: 'RectangleHorizontal',
  },
  {
    id: 'round-tube',
    name: 'Ap. vamzdis',
    label: 'Ap. vamzdis',
    icon: 'Circle',
  },
  {
    id: 'square-bar',
    name: 'Kv. strypas',
    label: 'Kv. strypas',
    icon: 'Square',
  },
  {
    id: 'round-bar',
    name: 'Ap. strypas',
    label: 'Ap. strypas',
    icon: 'Circle',
  },
  {
    id: 'l-profile',
    name: 'Kampuotis',
    label: 'Kampuotis',
    icon: 'CornerDownRight',
  },
  {
    id: 'bespoke',
    name: 'Bespoke',
    label: 'Bespoke',
    icon: 'Pencil',
  },
];

export default SHAPES;
export { SHAPES };
