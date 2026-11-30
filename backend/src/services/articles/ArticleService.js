import db from '../../models/index.js';
import ArticleHistoryService from './ArticleHistoryService.js';

const articleHistoryService = new ArticleHistoryService();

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
    // 履歴保存と本体更新を、同じトランザクションで実行する。
    return await db.sequelize.transaction(transaction => this.#updateArticleWithHistory(
      user_id, article_id, article_title, article_content, transaction,
    ));
  }

  async #updateArticleWithHistory(user_id, article_id, article_title, article_content, transaction) {
    // 所有者を確認して対象メモをロックする。
    const article = await db.Articles.findOne({
      where: { id: article_id, author_id: user_id },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!article) {
      return 0;
    }

    // 内容が変わらない保存では、履歴や更新日時を増やさない。
    if (article.title === article_title && article.content === article_content) {
      return 1;
    }

    // 更新前の版を履歴に保存する。
    await articleHistoryService.createArticleHistory(
      article.id, article.title, article.content, article.updatedAt,
      { transaction },
    );

    // 本体の更新に失敗した場合は、履歴の変更も取り消される。
    await article.update({
      title: article_title,
      content: article_content,
    }, { transaction });

    return 1;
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
