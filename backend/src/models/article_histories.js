import { Model } from 'sequelize';

const createModel = (sequelize, DataTypes) => {
  class ArticleHistories extends Model {}

  ArticleHistories.init({
    id: {
      type: DataTypes.BIGINT,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },
    article_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'articles', key: 'id' },
      onDelete: 'CASCADE',
    },
    title: { type: DataTypes.STRING(255), allowNull: false },
    content: { type: DataTypes.TEXT, allowNull: false },
    edited_at: { type: DataTypes.DATE, allowNull: false },
  }, {
    sequelize,
    modelName: 'article_histories',
    tableName: 'article_histories',
    // 履歴の日時はedited_atを明示的に保存し、created_at・updated_atは使用しない。
    timestamps: false,
    underscored: true,
  });

  return ArticleHistories;
};

export default createModel;
