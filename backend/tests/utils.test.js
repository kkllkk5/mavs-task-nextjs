import assert from 'node:assert/strict';
import { test } from 'node:test';
import { normalizeEmail } from '../src/utils.js';

test('メールアドレスの前後の空白を除去し、全体を小文字にする', () => {
  assert.equal(normalizeEmail(' \tUser.Name@EXAMPLE.COM\r\n'), 'user.name@example.com');
});

test('途中の空白を勝手に除去しない', () => {
  assert.equal(normalizeEmail(' User Name@EXAMPLE.COM '), 'user name@example.com');
});

test('引用符や@を保持し、引用符内の文字も小文字にする', () => {
  assert.equal(normalizeEmail(' "User@Name"@EXAMPLE.COM '), '"user@name"@example.com');
});

test('正規化済みのアドレスを再度正規化しても変わらない', () => {
  const normalized = normalizeEmail(' User@EXAMPLE.COM ');
  assert.equal(normalizeEmail(normalized), normalized);
});

test('形式の検証は行わず、@がない場合も空白除去と小文字化を行う', () => {
  assert.equal(normalizeEmail(' InvalidAddress '), 'invalidaddress');
  assert.equal(normalizeEmail('   '), '');
});
