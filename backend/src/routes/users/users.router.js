import UserService from '../../services/users/UserService.js';
import { UniqueConstraintError } from 'sequelize';
import { BadRequestException } from '../../error.exceptions.js';
import express from 'express';

const router = express.Router();
const userService = new UserService();

/**
 * POST /users/createUser — ユーザー新規登録（認証不要）。
 * JSON入力: { name, email, password }。
 * 成功は201、入力不正は400、メールアドレス重複は409、その他のエラーは500。
 */
router.post('/createUser', async (req, res) => {
  try {
    const { name, email, password } = req.body ?? {};
    const user = await userService.createUser(name, email, password);

    return res.status(201).json({ id: user.id, name: user.name, email: user.email });
  } catch (error) {
    if (error instanceof BadRequestException) {
      return res.status(400).json({ error: error.message });
    }
    if (error instanceof UniqueConstraintError) {
      return res.status(409).json({ error: 'このメールアドレスは登録済みです。' });
    }

    // DBエラーには登録情報が含まれ得るため、詳細をログやレスポンスへ出さない。
    console.error('ユーザー登録に失敗しました。');
    return res.status(500).json({ error: 'ユーザー登録に失敗しました。' });
  }
});

export default router;
