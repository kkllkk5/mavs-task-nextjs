import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isValidArticleId, isValidString } from '../src/services/ValidationsService.js';

test('必須文字列では未指定・null・文字列以外を拒否する', () => {
  for (const value of [undefined, null, 123, true, {}, [], ['本文']]) {
    assert.equal(isValidString(value), false);
  }
});

test('空文字や空白・改行だけの入力を拒否する', () => {
  for (const value of ['', '   ', '\t\r\n', '　']) {
    assert.equal(isValidString(value), false);
  }
});

test('文字数の制限は設けない', () => {
  assert.equal(isValidString('あ'.repeat(256)), true);
});

test('本文の改行・字下げを許可する', () => {
  const content = `  本文\n\t${'あ'.repeat(256)}\n`;
  assert.equal(isValidString(content), true);
});

test('SERIALの自動採番範囲の境界値を受け付ける', () => {
  assert.equal(isValidArticleId('1'), true);
  assert.equal(isValidArticleId('2147483647'), true);
  assert.equal(isValidArticleId('0'), false);
  assert.equal(isValidArticleId('2147483648'), false);
});

test('整数文字列以外や負数を拒否する', () => {
  for (const value of [undefined, null, 1, {}, ['1'], '', ' ', ' 1 ', '-1', '1.5', '1e2', '0x10', 'abc']) {
    assert.equal(isValidArticleId(value), false);
  }
});
