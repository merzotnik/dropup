import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDescription } from './description.js';

test('paragraphs are kept, empty lines are dropped', () => {
  assert.deepEqual(parseDescription('Перший.\n\n  Другий.  \n'), {
    prose: [{ type: 'text', text: 'Перший.' }, { type: 'text', text: 'Другий.' }],
    specs: [],
  });
});

test('"label: value" lines become a specification table with their heading', () => {
  const { prose, specs } = parseDescription('Опис.\n\nХарактеристики:\n\n• Висота, мм: 1000\n\n• Вага, кг:16\nКолір: сірий');

  assert.deepEqual(prose, [{ type: 'text', text: 'Опис.' }]);
  assert.deepEqual(specs, [{
    title: 'Характеристики',
    rows: [
      { label: 'Висота, мм', value: '1000' },
      { label: 'Вага, кг', value: '16' },
      { label: 'Колір', value: 'сірий' },
    ],
  }]);
});

test('bullets, dashes and short lines become lists; HTML entities are decoded', () => {
  const { prose } = parseDescription('В комплектацію входить:\n&bull; мангал\n- чохол\n\nДовжина 59 см\nВисота 82 см');

  assert.deepEqual(prose, [
    { type: 'heading', text: 'В комплектацію входить' },
    { type: 'list', items: ['мангал', 'чохол', 'Довжина 59 см', 'Висота 82 см'] },
  ]);
});

test('a sentence with a colon stays a sentence', () => {
  const text = 'Усередині сейф розділений на 2 зони: одна для зберігання рушниць, друга обладнана полицями та патронним відділенням.';

  assert.deepEqual(parseDescription(text), { prose: [{ type: 'text', text }], specs: [] });
});

test('no description gives nothing', () => {
  assert.deepEqual(parseDescription(undefined), { prose: [], specs: [] });
});
