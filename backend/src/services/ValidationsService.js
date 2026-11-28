// 空文字判定
export function isEmpty(value) {
  if (value === null) {
    return true;
  } else if (typeof value !== 'number' && value === '') {
    return true;
  } else if (typeof value === 'undefined' || value === undefined) {
    return true;
  } else if (typeof value === 'number' && isNaN(value)) {
    return true;
  } else if (value !== null && typeof value === 'object' && !Object.keys(value).length) {
    return true;
  } else {
    return false;
  }
}

// 配列判定
export function isTypeArray(value) {
  return Array.isArray(value);
}

/**
 * 空白以外の文字を含む文字列か判定する
 * 入力値自体は変更しない
 * @param {unknown} value 入力値
 * @returns {boolean} 条件を満たす場合はtrue
 */
export function isValidString(value) {
  if (typeof value !== 'string') {
    return false;
  }
  if (isEmpty(value.trim())) {
    return false;
  }
  return true;
}
