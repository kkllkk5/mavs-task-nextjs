import { BadRequestException } from '../error.exceptions.js';
import Sequelize from 'sequelize';

// articles.idのSERIAL自動採番範囲に合わせる。
const ARTICLE_ID_MIN = 1;
const ARTICLE_ID_MAX = 2147483647;

// users.nameのVARCHAR(255)に合わせる。
const USER_NAME_MAX_LENGTH = 255;
// SMTPのパス上限256オクテットから囲みの<>を除いた254を採用する。
const EMAIL_MAX_LENGTH = 254;
// 登録時のパスワードの文字数条件（ハッシュ化前）。
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;
// 空白を除く表示可能なASCII文字（半角英数字・記号）のみ許可する。
const PASSWORD_DISALLOWED_CHARACTERS = /[^\x21-\x7E]/;
// 日本語、半角・全角英数字、_、-、ー、々、・、半角・全角スペースを許可する。
const USER_NAME_DISALLOWED_CHARACTERS = /[^\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}A-Za-z0-9Ａ-Ｚａ-ｚ０-９_ー々・ \u3000-]/u;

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

/**
 * ユーザー名を検証し、不正な場合は理由を含む例外を投げる。
 * 絵文字、タブ、改行や許可していない記号は拒否する。
 * 入力値は変更せず、前後の空白も文字数に含める。
 * 文字数はUnicodeコードポイント単位で数える。
 * @param {unknown} value ユーザー名
 * @returns {void}
 * @throws {BadRequestException} ユーザー名が入力条件を満たさない場合
 */
export function validateUserName(value) {
  if (typeof value !== 'string') {
    throw new BadRequestException('ユーザー名は文字列で入力してください。');
  }
  if (!isValidString(value)) {
    throw new BadRequestException('ユーザー名を入力してください。');
  }
  if ([...value].length > USER_NAME_MAX_LENGTH) {
    throw new BadRequestException(`ユーザー名は${USER_NAME_MAX_LENGTH}文字以内で入力してください。`);
  }
  if (USER_NAME_DISALLOWED_CHARACTERS.test(value)) {
    throw new BadRequestException('ユーザー名には、ひらがな・カタカナ・漢字・英数字・半角／全角スペース・記号（_ - ー 々 ・）を使用できます。');
  }
}

/**
 * URLパラメーターのメモIDが有効な整数文字列か判定する。
 */
export function isValidArticleId(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) {
    return false;
  }

  const articleId = Number(value);
  return Number.isInteger(articleId)
    && ARTICLE_ID_MIN <= articleId
    && articleId <= ARTICLE_ID_MAX;
}

/**
 * 正規化済みメールアドレスの型・必須入力・長さ・形式を検証する。
 * 正規化や重複確認、メールの到達性確認は行わない。
 * @param {unknown} value メールアドレス
 * @returns {void}
 * @throws {BadRequestException} メールアドレスが入力条件を満たさない場合
 */
export function validateEmail(value) {
  if (typeof value !== 'string') {
    throw new BadRequestException('メールアドレスは文字列で入力してください。');
  }
  if (!isValidString(value)) {
    throw new BadRequestException('メールアドレスを入力してください。');
  }
  if ([...value].length > EMAIL_MAX_LENGTH) {
    throw new BadRequestException(`メールアドレスは${EMAIL_MAX_LENGTH}文字以内で入力してください。`);
  }
  // 既存のSequelizeが提供するメール形式チェックを利用する。
  if (!Sequelize.Validator.isEmail(value)) {
    throw new BadRequestException('有効なメールアドレスを入力してください。');
  }
}

/**
 * パスワードの型・必須入力・文字数・使用可能文字を検証する。
 * 半角英数字・記号のみ許可し、空白は除去せず拒否する。
 * 文字数はUnicodeコードポイント単位で数える。
 * @param {unknown} value ハッシュ化前のパスワード
 * @returns {void}
 * @throws {BadRequestException} パスワードが入力条件を満たさない場合
 */
export function validatePassword(value) {
  if (typeof value !== 'string') {
    throw new BadRequestException('パスワードは文字列で入力してください。');
  }
  if (!isValidString(value)) {
    throw new BadRequestException('パスワードを入力してください。');
  }
  const length = [...value].length;
  if (length < PASSWORD_MIN_LENGTH || length > PASSWORD_MAX_LENGTH) {
    throw new BadRequestException(`パスワードは${PASSWORD_MIN_LENGTH}〜${PASSWORD_MAX_LENGTH}文字で入力してください。`);
  }
  if (PASSWORD_DISALLOWED_CHARACTERS.test(value)) {
    throw new BadRequestException('パスワードには空白を除く半角英数字・記号のみ使用できます。');
  }
}

/** 履歴の入力を検証し、タイムゾーン付きISO 8601日時をDateに変換する。 */
export function validateArticleHistory(title, content, edited_at) {
  // 内容の必須条件を確認する。文字数の上限はルーターで検証する。
  if (!isValidString(title) || !isValidString(content)) {
    throw new BadRequestException('タイトルと本文を入力してください。');
  }

  // 実在する日時か検証し、タイムゾーン省略による解釈の違いを防ぐ。
  if (typeof edited_at !== 'string'
    || !Sequelize.Validator.isISO8601(edited_at, { strict: true, strictSeparator: true })
    || !/T.*(?:Z|[+-]\d{2}:\d{2})$/.test(edited_at)
    || !Number.isFinite(new Date(edited_at).getTime())) {
    throw new BadRequestException('編集日時はタイムゾーン付きの有効なISO 8601形式で入力してください。');
  }

  return new Date(edited_at);
}
