import test from 'node:test';
import assert from 'node:assert';
import type { Panel } from './types';
import { mirrorPanels } from './mirror';

function makePanel(id: string, x: number, y: number, w = 100, h = 100, label = ''): Panel {
  return {
    id,
    row: 0,
    col: 0,
    x,
    y,
    w,
    h,
    r: 0,
    label,
    presetId: 'p1',
    presetName: 'P2.6 500x500',
    pitch_mm: 2.6,
    special: false,
    resW: 192,
    resH: 192,
  };
}

test('mirrorPanels horizontal flips L-shape and preserves bounding box and text metadata', () => {
  // Asymmetric L-shape:
  // A at (100, 100), B at (200, 100), C at (100, 200)
  // Unselected D at (500, 500)
  const panels = [
    makePanel('a', 100, 100, 100, 100, 'S1-1-1'),
    makePanel('b', 200, 100, 100, 100, 'S1-1-2'),
    makePanel('c', 100, 200, 100, 100, 'S1-1-3'),
    makePanel('d', 500, 500, 100, 100, 'S1-2-1'),
  ];

  const { panels: res, changed } = mirrorPanels(panels, new Set(['a', 'b', 'c']), 'horizontal');

  assert.strictEqual(changed, true);
  assert.strictEqual(res[0].x, 200); // a moved to right
  assert.strictEqual(res[0].y, 100);
  assert.strictEqual(res[1].x, 100); // b moved to left
  assert.strictEqual(res[1].y, 100);
  assert.strictEqual(res[2].x, 200); // c moved to bottom-right
  assert.strictEqual(res[2].y, 200);
  // Unselected panel untouched
  assert.strictEqual(res[3].x, 500);
  assert.strictEqual(res[3].y, 500);
  // Labels and preset names preserved verbatim
  assert.strictEqual(res[0].label, 'S1-1-1');
  assert.strictEqual(res[0].presetName, 'P2.6 500x500');
  assert.strictEqual(res[0].w, 100);
  assert.strictEqual(res[0].h, 100);
});

test('mirrorPanels vertical flips mixed-size panels around collective bounding box', () => {
  // Top panel: y=100, h=100 (100..200)
  // Bottom panel: y=200, h=200 (200..400)
  // Collective Y bounds: [100, 400]
  const panels = [
    makePanel('top', 50, 100, 100, 100, 'S1-1-1'),
    makePanel('bot', 50, 200, 100, 200, 'S1-1-2'),
  ];

  const { panels: res, changed } = mirrorPanels(panels, new Set(['top', 'bot']), 'vertical');

  assert.strictEqual(changed, true);
  // top (100..200) -> 100 + 400 - 200 = 300 (300..400)
  assert.strictEqual(res[0].y, 300);
  assert.strictEqual(res[0].x, 50);
  // bot (200..400) -> 100 + 400 - 400 = 100 (100..300)
  assert.strictEqual(res[1].y, 100);
  assert.strictEqual(res[1].x, 50);
});

test('mirrorPanels twice is an involution (returns original coordinates)', () => {
  const panels = [
    makePanel('a', 120, 80, 100, 100, 'S1-1-1'),
    makePanel('b', 220, 80, 50, 100, 'S1-1-2'),
    makePanel('c', 120, 180, 100, 200, 'S1-1-3'),
  ];
  const sel = new Set(['a', 'b', 'c']);

  const h1 = mirrorPanels(panels, sel, 'horizontal');
  const h2 = mirrorPanels(h1.panels, sel, 'horizontal');
  assert.deepStrictEqual(h2.panels, panels);

  const v1 = mirrorPanels(panels, sel, 'vertical');
  const v2 = mirrorPanels(v1.panels, sel, 'vertical');
  assert.deepStrictEqual(v2.panels, panels);
});

test('mirrorPanels with single panel or empty selection returns changed=false', () => {
  const panels = [makePanel('a', 100, 100, 100, 100)];

  const emptyRes = mirrorPanels(panels, new Set(), 'horizontal');
  assert.strictEqual(emptyRes.changed, false);
  assert.strictEqual(emptyRes.panels, panels);

  const singleH = mirrorPanels(panels, new Set(['a']), 'horizontal');
  assert.strictEqual(singleH.changed, false);
  assert.strictEqual(singleH.panels, panels);

  const singleV = mirrorPanels(panels, new Set(['a']), 'vertical');
  assert.strictEqual(singleV.changed, false);
  assert.strictEqual(singleV.panels, panels);
});
