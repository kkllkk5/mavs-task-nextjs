import db from '../../models/index.js';

// クラス
class ArticleService {

  /**
   * 記事新規登録
   * @param user_id
   * @param article_title
   * @param article_content
   * @return 作成した記事
   */
  async createArticle(user_id, article_title, article_content) {
    return await db.Articles.create({
      author_id: user_id,
      title: article_title,
      content: article_content,
    });
  }

  /**
   * 指定したメモを更新する
   * @param user_id 認証済みユーザーのDB上のID
   * @param article_id 更新するメモのID
   * @param article_title タイトル
   * @param article_content 本文
   * @return 更新件数（存在しない、または他ユーザーのメモの場合は0）
   */
  async updateArticle(user_id, article_id, article_title, article_content) {
    const [updatedCount] = await db.Articles.update({
      title: article_title,
      content: article_content,
    }, {
      where: {
        id: article_id,
        author_id: user_id,
      },
    });

    return updatedCount;
  }

  /**
   * 記事一覧取得
   * @param user_id 認証済みユーザーのDB上のID
   * @return ユーザーが作成した記事の一覧（該当なしの場合は空配列）
   */
  async getArticleList(user_id) {
    return await db.Articles.findAll({
      where: {
        author_id: user_id,
      },
      order: [
        ['created_at', 'DESC'],
        ['id', 'DESC'],
      ],
    });
  }
  /**
   * 指定したメモを削除する
   * @param user_id 認証済みユーザーのDB上のID
   * @param article_id 削除するメモのID
   * @return 削除件数（存在しない、または他ユーザーのメモの場合は0）
   */
  async deleteArticle(user_id, article_id) {
    return await db.Articles.destroy({
      where: {
        id: article_id,
        author_id: user_id,
      },
    });
  }

  /**
   * 記事情報取得
   * @param user_id
   * @param article_id メモID
   * @return 所有するメモ。存在しない、または他ユーザーのメモの場合はnull。
   */
  async getArticle(user_id, article_id) {
    return await db.Articles.findOne({
      where: { id: article_id, author_id: user_id },
    });
  }
}

export default ArticleService;
