import ArticleService from '../../services/articles/ArticleService.js';
import authenticate from '../../middleware/authenticate.js';
import { isValidString } from '../../services/ValidationsService.js';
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

export default router;
