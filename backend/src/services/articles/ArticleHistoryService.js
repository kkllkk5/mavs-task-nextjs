import db from '../../models/index.js';

// 呼び出し側で対象メモの所有者を確認する。履歴保存とメモ更新には同じtransactionを渡す。
class ArticleHistoryService {
  /**
   * 更新前のメモ内容を履歴に追加する。
   * @param {number} article_id 対象メモのID
   * @param {string} title 更新前のタイトル
   * @param {string} content 更新前の本文
   * @param {Date} edited_at 更新前の版のupdated_at
   * @param {{transaction?: import('sequelize').Transaction}} options
   * @returns {Promise<import('sequelize').Model>} 追加した履歴
   */
  async createArticleHistory(article_id, title, content, edited_at, { transaction } = {}) {
    return await db.ArticleHistories.create({
      article_id,
      title,
      content,
      edited_at,
    }, { transaction });
  }

  /**
   * メモIDに紐付く履歴を新しく追加された順に取得する。
   * @param {number} article_id 対象メモのID
   * @param {{transaction?: import('sequelize').Transaction}} options
   * @returns {Promise<import('sequelize').Model[]>} 履歴一覧。該当なしは空配列。
   */
  async getArticleHistoryList(article_id, { transaction } = {}) {
    return await db.ArticleHistories.findAll({
      where: { article_id },
      order: [['id', 'DESC']],
      transaction,
    });
  }
}

export default ArticleHistoryService;
