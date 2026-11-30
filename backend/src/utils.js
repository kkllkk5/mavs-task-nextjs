/**
 * エンドポイント名取得
 * @param {*} name
 * @returns
 */
export function baseName(name) {
  let base = name.substring(name.lastIndexOf('/') + 1);
  if (base.lastIndexOf('.') !== -1) {
    base = base.substring(0, base.lastIndexOf('.'));
  }

  return base;
}

/**
 * 大小文字の違いによる重複登録やログイン時の不一致を防ぐため、
 * メールアドレスの前後の空白を除去し、全体を小文字にする。
 * 形式の検証は行わない。文字列であることは呼び出し側で確認する。
 * @param {string} email メールアドレス
 * @returns {string} 正規化したメールアドレス
 */
export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}
