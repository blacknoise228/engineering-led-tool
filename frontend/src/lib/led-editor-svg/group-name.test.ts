import test from 'node:test';
import assert from 'node:assert';
import { getIncrementedGroupName } from './group-name';

test('increments trailing number without space', () => {
  const existing = new Set(['screen1']);
  assert.strictEqual(getIncrementedGroupName('Screen1', existing), 'Screen2');
});

test('increments trailing number with space', () => {
  const existing = new Set(['screen 1']);
  assert.strictEqual(getIncrementedGroupName('Screen 1', existing), 'Screen 2');
});

test('skips already taken numbers (case-insensitive)', () => {
  const existing = new Set(['screen 1', 'screen 2', 'SCREEN 3']);
  assert.strictEqual(getIncrementedGroupName('Screen 1', existing), 'Screen 4');
});

test('preserves zero-padding when incrementing', () => {
  const existing = new Set(['led_01']);
  assert.strictEqual(getIncrementedGroupName('LED_01', existing), 'LED_02');

  const existingCarry = new Set(['led_09']);
  assert.strictEqual(getIncrementedGroupName('LED_09', existingCarry), 'LED_10');
});

test('appends 2 when name has no trailing number and skips existing', () => {
  const existing = new Set(['main']);
  assert.strictEqual(getIncrementedGroupName('Main', existing), 'Main 2');

  const existing2 = new Set(['main', 'main 2']);
  assert.strictEqual(getIncrementedGroupName('Main', existing2), 'Main 3');
});

test('handles trailing whitespace and numeric-only names', () => {
  assert.strictEqual(getIncrementedGroupName('Screen 1   ', new Set(['screen 1'])), 'Screen 2');
  assert.strictEqual(getIncrementedGroupName('1', new Set(['1'])), '2');
});
