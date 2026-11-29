import ArticleService from '../../services/articles/ArticleService.js';
import authenticate from '../../middleware/authenticate.js';
import { isValidArticleId, isValidString } from '../../services/ValidationsService.js';
import express from 'express';

const router = express.Router();
const articleService = new ArticleService();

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
    if (article_title.length > 255) {
      return res.status(400).json({
        error: 'タイトルは255文字以内で入力してください。',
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
  if (article_title.length > 255) {
    return res.status(400).json({ error: 'タイトルは255文字以内で入力してください。' });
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
