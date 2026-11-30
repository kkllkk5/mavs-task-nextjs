import ArticleService from '../../services/articles/ArticleService.js';
import ArticleHistoryService from '../../services/articles/ArticleHistoryService.js';
import { BadRequestException } from '../../error.exceptions.js';
import authenticate from '../../middleware/authenticate.js';
import { isValidArticleId, isValidString, validateArticleHistory } from '../../services/ValidationsService.js';
import express from 'express';

// メモ本体・履歴のタイトル入力上限。
const ARTICLE_TITLE_MAX_LENGTH = 255;

const router = express.Router();
const articleService = new ArticleService();
const articleHistoryService = new ArticleHistoryService();

/**
 * POST /articles/createArticleHistory/:article_id（Bearer JWT必須）
 * JSON: { title, content, edited_at: "2026-11-30T15:30:00+09:00" }
 * 201: 作成した履歴、400: 入力不正、401: 認証失敗、404: 対象なし・他人のメモ、500: DBエラー。
 */
router.post('/createArticleHistory/:article_id', authenticate, async (req, res) => {
  // URLで指定された対象メモIDを検証する。
  const { article_id } = req.params;
  if (!isValidArticleId(article_id)) {
    return res.status(400).json({ error: '有効なメモIDを指定してください。' });
  }

  try {
    // 保存内容を検証し、編集日時をDateに変換する。
    const { title, content, edited_at } = req.body ?? {};
    const editedAt = validateArticleHistory(title, content, edited_at);

    if ([...title].length > ARTICLE_TITLE_MAX_LENGTH) {
      return res.status(400).json({ error: `タイトルは${ARTICLE_TITLE_MAX_LENGTH}文字以内で入力してください。` });
    }

    // 対象なしと他ユーザーのメモは、どちらも404にする。
    const articleId = Number(article_id);
    const article = await articleService.getArticle(req.user.id, articleId);
    if (!article) {
      return res.status(404).json({ error: 'メモが見つかりません。' });
    }

    // 履歴を保存し、作成したレコードを返す。
    const history = await articleHistoryService.createArticleHistory(articleId, title, content, editedAt);
    return res.status(201).json(history);
  } catch (error) {
    // 入力エラーは400、それ以外の処理失敗は500で返す。
    if (error instanceof BadRequestException) {
      return res.status(400).json({ error: error.message });
    }

    console.error('メモ履歴の登録に失敗しました。');
    return res.status(500).json({ error: 'メモ履歴の登録に失敗しました。' });
  }
});

/**
 * GET /articles/getArticleHistoryList/:article_id（Bearer JWT必須）
 * 200: ID降順の履歴配列（履歴なしは[]）、400: ID不正、401: 認証失敗、
 * 404: 対象なし・他人のメモ、500: DBエラー。
 */
router.get('/getArticleHistoryList/:article_id', authenticate, async (req, res) => {
  // URLで指定された対象メモIDを検証する。
  const { article_id } = req.params;
  if (!isValidArticleId(article_id)) {
    return res.status(400).json({ error: '有効なメモIDを指定してください。' });
  }

  try {
    // 所有者を確認してから履歴を取得する。
    const articleId = Number(article_id);
    const article = await articleService.getArticle(req.user.id, articleId);
    if (!article) {
      return res.status(404).json({ error: 'メモが見つかりません。' });
    }

    // 新しく追加された順に返す。履歴がなければ空配列。
    const histories = await articleHistoryService.getArticleHistoryList(articleId);
    return res.status(200).json(histories);
  } catch (error) {
    console.error('メモ履歴の取得に失敗しました。');
    return res.status(500).json({ error: 'メモ履歴の取得に失敗しました。' });
  }
});

/**
 * ログイン中のユーザーのメモ一覧取得
 */
router.get('/getArticleList', authenticate, async (req, res) => {
  try {
    const articles = await articleService.getArticleList(req.user.id);

    return res.status(200).json(articles.map((article) => ({
      id: article.id,
      title: article.title,
      content: article.content,
      author_id: article.author_id,
    })));
  } catch (error) {
    console.error(error);
    return res.status(500).json({});
  }
});

/**
 * メモ新規登録
 */
router.post('/createArticle', authenticate, async (req, res) => {
  try {
    // リクエストパラメーター
    const { article_title, article_content } = req.body ?? {};

    // バリデーションチェック
    if (!isValidString(article_title) || !isValidString(article_content)) {
      return res.status(400).json({
        error: 'タイトルと本文を入力してください。',
      });
    }
    if (article_title.length > ARTICLE_TITLE_MAX_LENGTH) {
      return res.status(400).json({
        error: `タイトルは${ARTICLE_TITLE_MAX_LENGTH}文字以内で入力してください。`,
      });
    }

    const article = await articleService.createArticle(req.user.id, article_title, article_content);

    return res.status(201).json({
      id: article.id,
      title: article.title,
      content: article.content,
      author_id: article.author_id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({});
  }
});

/**
 * POST /articles/updateArticle/:article_id — 指定したメモを更新する。
 * Bearer JWT必須。JSON入力: { article_title, article_content }（新規作成と同じ条件）。
 * 成功は204（本文なし）、入力不正は400、認証失敗は401。
 * 対象なし・他ユーザーのメモは404、DBエラーは500。
 */
router.post('/updateArticle/:article_id', authenticate, async (req, res) => {
  const { article_id } = req.params;
  if (!isValidArticleId(article_id)) {
    return res.status(400).json({ error: '有効なメモIDを指定してください。' });
  }

  const { article_title, article_content } = req.body ?? {};
  if (!isValidString(article_title) || !isValidString(article_content)) {
    return res.status(400).json({ error: 'タイトルと本文を入力してください。' });
  }
  if (article_title.length > ARTICLE_TITLE_MAX_LENGTH) {
    return res.status(400).json({ error: `タイトルは${ARTICLE_TITLE_MAX_LENGTH}文字以内で入力してください。` });
  }

  try {
    const updatedCount = await articleService.updateArticle(
      req.user.id, Number(article_id), article_title, article_content,
    );
    if (updatedCount === 0) {
      return res.status(404).json({ error: 'メモが見つかりません。' });
    }

    return res.status(204).send();
  } catch (error) {
    console.error(error);
    return res.status(500).json({});
  }
});

/**
 * DELETE /articles/deleteArticle/:article_id — 指定したメモを削除する。
 * Bearer JWT必須。成功は204（本文なし）、ID不正は400、認証失敗は401。
 * 対象なし・他ユーザーのメモは404、DBエラーは500。
 */
router.delete('/deleteArticle/:article_id', authenticate, async (req, res) => {
  const { article_id } = req.params;
  if (!isValidArticleId(article_id)) {
    return res.status(400).json({ error: '有効なメモIDを指定してください。' });
  }

  try {
    const deletedCount = await articleService.deleteArticle(req.user.id, Number(article_id));
    if (deletedCount === 0) {
      return res.status(404).json({ error: 'メモが見つかりません。' });
    }

    return res.status(204).send();
  } catch (error) {
    console.error(error);
    return res.status(500).json({});
  }
});

export default router;
