import db from '../../models/index.js';
import { NotFoundException } from '../../error.exceptions.js';

const ARTICLE_HISTORY_MAX_COUNT = 50;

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
    // 渡されたトランザクションがあれば、その中で追加・削除する。
    if (transaction) {
      return await this.#saveArticleHistory(article_id, title, content, edited_at, transaction);
    }

    // 単独呼び出しでは、ここでトランザクションを開始する。
    return await db.sequelize.transaction(transaction => this.#saveArticleHistory(
      article_id, title, content, edited_at, transaction,
    ));
  }

  // ロック・履歴追加・古い履歴削除を、必ず同じトランザクション内で実行する。
  async #saveArticleHistory(article_id, title, content, edited_at, transaction) {
    // 対象メモをロックし、同じメモへの同時更新を防ぐ。
    // ロックはトランザクション終了まで保持する。
    const article = await db.Articles.findByPk(article_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!article) {
      throw new NotFoundException('メモが見つかりません。');
    }

    // 更新前の内容を保存する。
    const history = await db.ArticleHistories.create({
      article_id,
      title,
      content,
      edited_at,
    }, { transaction });

    await this.#deleteOldHistories(article_id, transaction);

    return history;
  }

  // 対象メモの最新50件を残し、それ以前の履歴を削除する。
  async #deleteOldHistories(article_id, transaction) {
    await db.sequelize.query(`
      DELETE FROM article_histories
      WHERE id IN (
        SELECT id FROM article_histories
        WHERE article_id = :articleId
        ORDER BY id DESC
        OFFSET :maxCount
      )
    `, {
      replacements: { articleId: article_id, maxCount: ARTICLE_HISTORY_MAX_COUNT },
      transaction,
    });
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
