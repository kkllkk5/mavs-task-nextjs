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
   * 記事一覧取得
   * @param user_id
   * @return ランダム値
   */
  getArticleList(user_id) {
    return [{}];
  }
  /**
   * 記事情報取得
   * @param user_id
   * @return ランダム値
   */
  getArticle(user_id, article_id) {
    return {};
  }
}

export default ArticleService;
