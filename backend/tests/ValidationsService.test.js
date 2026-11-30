import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BadRequestException } from '../src/error.exceptions.js';
import { isValidArticleId, isValidString, validateUserName, validateEmail, validatePassword } from '../src/services/ValidationsService.js';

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

test('ユーザー名は未指定・文字列以外なら型のエラーを投げる', () => {
  for (const value of [undefined, null, 123, true, {}, [], ['名前']]) {
    assert.throws(() => validateUserName(value), { constructor: BadRequestException, message: 'ユーザー名は文字列で入力してください。' });
  }
});

test('ユーザー名が空文字・空白のみなら必須入力のエラーを投げる', () => {
  for (const value of ['', '   ', '\t\r\n', '　']) {
    assert.throws(() => validateUserName(value), { constructor: BadRequestException, message: 'ユーザー名を入力してください。' });
  }
});

test('ユーザー名は1文字以上255文字以内を許可し、256文字を拒否する', () => {
  assert.doesNotThrow(() => validateUserName('あ'));
  assert.doesNotThrow(() => validateUserName('あ'.repeat(255)));
  assert.throws(() => validateUserName('あ'.repeat(256)), { constructor: BadRequestException, message: 'ユーザー名は255文字以内で入力してください。' });
});

test('ユーザー名の前後の空白も文字数に含める', () => {
  assert.doesNotThrow(() => validateUserName(' Alice Smith '));
  assert.doesNotThrow(() => validateUserName(` ${'a'.repeat(254)}`));
  assert.throws(() => validateUserName(` ${'a'.repeat(255)}`), { constructor: BadRequestException, message: 'ユーザー名は255文字以内で入力してください。' });
});

test('サロゲートペアを使うユーザー名もコードポイント単位で数える', () => {
  assert.doesNotThrow(() => validateUserName('𠮷'.repeat(255)));
  assert.throws(() => validateUserName('𠮷'.repeat(256)), { constructor: BadRequestException, message: 'ユーザー名は255文字以内で入力してください。' });
});

test('ユーザー名に日本語、英数字、指定した記号とスペースを許可する', () => {
  for (const value of ['あア亜', 'Alice123', 'Ａｌｉｃｅ１２３', 'ﾃｽﾄ', 'user_name-1', 'ユーザー', '佐々木', 'アリス・スミス', 'Alice Smith', 'Alice　Smith']) {
    assert.doesNotThrow(() => validateUserName(value), value);
  }
});

test('ユーザー名の絵文字、許可していない記号、制御文字を拒否する', () => {
  for (const value of ['😀', '名前😀', '名前❤️', '名前1️⃣', 'user@name', 'user.name', 'user/name', '名前\n', '名\r前', '名\t前', '名\u0000前', '名\u200B前']) {
    assert.throws(() => validateUserName(value), { constructor: BadRequestException, message: 'ユーザー名には、ひらがな・カタカナ・漢字・英数字・半角／全角スペース・記号（_ - ー 々 ・）を使用できます。' }, value);
  }
});

test('メールアドレスは未指定・文字列以外なら型のエラーを投げる', () => {
  for (const value of [undefined, null, 123, true, {}, [], ['user@example.com']]) {
    assert.throws(() => validateEmail(value), { constructor: BadRequestException, message: 'メールアドレスは文字列で入力してください。' });
  }
});

test('メールアドレスが空文字・空白のみなら必須入力のエラーを投げる', () => {
  for (const value of ['', ' ', '\t\r\n', '　']) {
    assert.throws(() => validateEmail(value), { constructor: BadRequestException, message: 'メールアドレスを入力してください。' });
  }
});

test('一般的なメール形式、サブドメイン、プラス記号を許可する', () => {
  for (const value of ['user@example.com', 'first.last+tag@sub.example.com', 'user_name@example.co.jp', 'User@EXAMPLE.COM']) {
    assert.doesNotThrow(() => validateEmail(value), value);
  }
});

test('メールアドレスは254文字を許可し、255文字で長さのエラーを投げる', () => {
  const prefix = `${'a'.repeat(64)}@${'b'.repeat(63)}.${'c'.repeat(63)}.`;
  assert.doesNotThrow(() => validateEmail(prefix + 'd'.repeat(61)));
  assert.throws(() => validateEmail(prefix + 'd'.repeat(62)), { constructor: BadRequestException, message: 'メールアドレスは254文字以内で入力してください。' });
});

test('不正なメール形式や正規化前の余分な空白を拒否する', () => {
  for (const value of ['user', '@example.com', 'user@', 'user@@example.com', 'user@example', 'user..name@example.com', '.user@example.com', 'user@-example.com', 'user name@example.com', 'user@example.com\n', ' user@example.com ', `${'a'.repeat(65)}@example.com`]) {
    assert.throws(() => validateEmail(value), { constructor: BadRequestException, message: '有効なメールアドレスを入力してください。' }, value);
  }
});

test('パスワードは未指定・文字列以外なら型のエラーを投げる', () => {
  for (const value of [undefined, null, 123, true, {}, [], ['password']]) {
    assert.throws(() => validatePassword(value), { constructor: BadRequestException, message: 'パスワードは文字列で入力してください。' });
  }
});

test('パスワードが空文字・空白のみなら必須入力のエラーを投げる', () => {
  for (const value of ['', ' '.repeat(8), '\t\r\n', '　'.repeat(8)]) {
    assert.throws(() => validatePassword(value), { constructor: BadRequestException, message: 'パスワードを入力してください。' });
  }
});

test('パスワードは8〜128文字を許可し、範囲外を拒否する', () => {
  for (const length of [8, 128]) {
    assert.doesNotThrow(() => validatePassword('a'.repeat(length)));
  }
  for (const length of [7, 129]) {
    assert.throws(() => validatePassword('a'.repeat(length)), { constructor: BadRequestException, message: 'パスワードは8〜128文字で入力してください。' });
  }
});

test('パスワードに半角英数字・記号を許可し、文字種の組み合わせは強制しない', () => {
  for (const value of ['abcdefgh', 'ABCDEFGH', '12345678', '!@#$%^&*']) {
    assert.doesNotThrow(() => validatePassword(value));
  }
  const printableAscii = Array.from({ length: 94 }, (_, index) => String.fromCharCode(0x21 + index)).join('');
  assert.doesNotThrow(() => validatePassword(printableAscii));
});

test('パスワードの空白・日本語・全角文字・絵文字・制御文字を拒否する', () => {
  for (const value of [' abcdefg', 'abcdefg ', 'abc defg', 'abcdefg　', 'あ'.repeat(8), 'ＡＢＣＤ１２３４', '😀'.repeat(8), 'abcdefgh\n', 'abcdefgh\r', 'abcdefgh\t', 'abcdefgh\u0000', 'abcdefgh\u007F']) {
    assert.throws(() => validatePassword(value), { constructor: BadRequestException, message: 'パスワードには空白を除く半角英数字・記号のみ使用できます。' });
  }
});
