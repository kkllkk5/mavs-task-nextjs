import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateArticleHistory } from '../src/services/ValidationsService.js';
import { BadRequestException } from '../src/error.exceptions.js';

test('履歴は日時のタイムゾーンを反映し、本文の改行を許可する', () => {
  const date = validateArticleHistory('title', 'body\ntext', '2026-11-30T15:30:00+09:00');
  assert.equal(date.toISOString(), '2026-11-30T06:30:00.000Z');
});

test('履歴の必須文字列を検証する', () => {
  for (const value of [undefined, null, 123, {}, [], '', '　']) {
    assert.throws(() => validateArticleHistory(value, 'body', '2026-11-30T00:00:00Z'), BadRequestException);
    assert.throws(() => validateArticleHistory('title', value, '2026-11-30T00:00:00Z'), BadRequestException);
  }
});

test('存在しない日付・時刻やタイムゾーンのない編集日時を拒否する', () => {
  for (const value of [undefined, null, 123, {}, [], '', 'invalid', '2026-02-30T00:00:00Z', '2026-11-30', '2026-11-30T12:00:00', '2026-11-30T25:00:00Z']) {
    assert.throws(() => validateArticleHistory('title', 'body', value), BadRequestException);
  }
});
