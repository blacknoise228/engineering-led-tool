import type { Panel } from './types';
import { boundsOfPanels } from './utils';

export type MirrorAxis = 'horizontal' | 'vertical';

function roundCoord(value: number): number {
  return Math.round(value * 1e6) / 1e6;
}

/**
 * Mirrors selected panels across the center of their collective bounding box
 * along the given axis ('horizontal' = left/right, 'vertical' = top/bottom).
 *
 * Only panel coordinates (x or y) are transformed; panel dimensions, ids,
 * labels, preset names, and text orientation remain untouched so text on panels
 * is never mirrored.
 */
export function mirrorPanels(
  panels: Panel[],
  selectedIds: Set<string>,
  axis: MirrorAxis
): { panels: Panel[]; changed: boolean } {
  if (selectedIds.size === 0) {
    return { panels, changed: false };
  }

  const selected = panels.filter((p) => selectedIds.has(p.id));
  if (selected.length === 0) {
    return { panels, changed: false };
  }

  const { minX, maxX, minY, maxY } = boundsOfPanels(selected);
  let changed = false;

  const nextPanels = panels.map((p) => {
    if (!selectedIds.has(p.id)) return p;

    if (axis === 'horizontal') {
      const nextX = roundCoord(minX + maxX - (p.x + p.w));
      if (Math.abs(nextX - p.x) > 1e-9) {
        changed = true;
        return { ...p, x: nextX };
      }
      return p;
    } else {
      const nextY = roundCoord(minY + maxY - (p.y + p.h));
      if (Math.abs(nextY - p.y) > 1e-9) {
        changed = true;
        return { ...p, y: nextY };
      }
      return p;
    }
  });

  return { panels: changed ? nextPanels : panels, changed };
}
