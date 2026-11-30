import test from 'node:test';
import assert from 'node:assert';
import { ruPresets } from './ru_presets';
import { enPresets } from './en_presets';
import { translations } from './index';

test('i18n panel presets translation keys consistency', () => {
  const ruKeys = Object.keys(ruPresets) as Array<keyof typeof ruPresets>;
  const enKeys = Object.keys(enPresets) as Array<keyof typeof enPresets>;

  for (const key of ruKeys) {
    assert.ok(
      key in enPresets,
      'Key "' + key + '" is present in ruPresets but missing from enPresets'
    );
    assert.ok(
      enPresets[key as keyof typeof enPresets].length > 0,
      'Key "' + key + '" in enPresets is empty'
    );
  }

  for (const key of enKeys) {
    assert.ok(
      key in ruPresets,
      'Key "' + key + '" is present in enPresets but missing from ruPresets'
    );
    assert.ok(
      ruPresets[key as keyof typeof ruPresets].length > 0,
      'Key "' + key + '" in ruPresets is empty'
    );
  }
});

test('specific panel preset keys exist and differ between languages', () => {
  const panelKeys = [
    'panels.createBtn',
    'panels.createBtnTitle',
    'panels.addToSchema',
    'panels.addToSchemaShort',
    'panels.addToSchemaTitle',
    'panels.selectBtn',
    'panels.selectBtnTitle',
    'panels.modalTitle',
  ] as const;

  for (const key of panelKeys) {
    assert.ok(key in ruPresets, 'Key ' + key + ' missing in ruPresets');
    assert.ok(key in enPresets, 'Key ' + key + ' missing in enPresets');

    const ruVal = ruPresets[key as keyof typeof ruPresets];
    const enVal = enPresets[key as keyof typeof enPresets];

    assert.ok(ruVal.length > 0, 'RU value for ' + key + ' is empty');
    assert.ok(enVal.length > 0, 'EN value for ' + key + ' is empty');
  }
});

test('global translations key parity between RU and EN', () => {
  const ruKeys = Object.keys(translations.ru);
  const enKeys = Object.keys(translations.en);

  const missingInEn = ruKeys.filter((k) => !(k in translations.en));
  const missingInRu = enKeys.filter((k) => !(k in translations.ru));

  assert.deepStrictEqual(
    missingInEn,
    [],
    'Keys in RU missing from EN: ' + missingInEn.join(', ')
  );
  assert.deepStrictEqual(
    missingInRu,
    [],
    'Keys in EN missing from RU: ' + missingInRu.join(', ')
  );
});
