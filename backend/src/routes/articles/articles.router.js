import ArticleService from '../../services/articles/ArticleService.js';
import UserService from '../../services/users/UserService.js';
import AuthService from '../../services/auth/AuthService.js';
import { isValidString } from '../../services/ValidationsService.js';
import express from 'express';

const router = express.Router();
const articleService = new ArticleService();
const userService = new UserService();
const authService = new AuthService();

/**
 * メモ新規登録
 */
router.post('/createArticle', async (req, res, next) => {
  let email;
  try {
    const token = authService.extractTokenFromHeader(req.headers.authorization);
    // checkTokenが署名と有効期限を検証し、JWTの内容を返す
    const payload = authService.checkToken(token);
    email = payload.email;
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(401).json({ error: 'Invalid token payload' });
    }
  } catch (error) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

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

    // JWTのメールアドレスから、投稿者のDB上のIDを取得する
    const [user] = await userService.searchUser(undefined, undefined, email);
    if (!user) {
      return res.status(401).json({ error: 'User not found' });
    }

    const article = await articleService.createArticle(user.id, article_title, article_content);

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
