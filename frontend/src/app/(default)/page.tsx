"use client";

import { useLoginData } from "@/app/hooks/useLoginData";
import { useRouter } from "next/navigation";
import { useArticles } from "@/app/hooks/useArticles";
import { useArticleEdit } from "@/app/contexts/articleEdit";
import type { Article } from "@/api/articles";
import styles from "./page.module.css";

type ArticleItemProps = {
	article: Article;
	isDeleting: boolean;
	error: string;
	onDelete: (articleId: number) => Promise<void>;
	onEdit: (article: Article) => void;
};

function ArticleItem({ article, isDeleting, error, onDelete, onEdit }: ArticleItemProps) {
	return (
		<li className={styles.memo}>
			<article>
				<h3>{article.title}</h3>
				<p className={styles.content}>{article.content}</p>
				<button
					type="button"
					className={styles.editButton}
					disabled={isDeleting}
					onClick={() => onEdit(article)}
				>
					編集
				</button>
				<button
					type="button"
					className={styles.deleteButton}
					disabled={isDeleting}
					onClick={() => void onDelete(article.id)}
				>
					{isDeleting ? "削除中…" : "削除"}
				</button>
				{error && <p>{error}</p>}
			</article>
		</li>
	);
}

function ArticleList({ token }: { token: string }) {
	const { articles, isLoading, error, deletions, handleDelete } = useArticles(token);
	const { setSelectedArticle } = useArticleEdit();
	const router = useRouter();

	const handleEdit = (article: Article) => {
		setSelectedArticle(article);
		router.push(`/articles/${article.id}/edit`);
	};

	if (isLoading) return <p role="status">メモを読み込み中です。</p>;
	if (error) return <p role="alert">{error}</p>;
	if (articles.length === 0) return <p>メモはまだありません。</p>;

	return (
		<ul className={styles.list}>
			{articles.map((article) => (
				<ArticleItem
					key={article.id}
					article={article}
					isDeleting={deletions[article.id]?.isDeleting ?? false}
					error={deletions[article.id]?.error ?? ""}
					onDelete={handleDelete}
					onEdit={handleEdit}
				/>
			))}
		</ul>
	);
}

export default function Home() {
	const { loginData } = useLoginData();
	const router = useRouter();

	return (
		<main className={styles.main}>
			<h2>TOP</h2>
			{loginData?.token && (
				<section aria-labelledby="memo-list-heading" className={styles.section}>
					<div className={styles.heading}>
						<h2 id="memo-list-heading">メモ一覧</h2>
						<button type="button" onClick={() => router.push("/articles/new")}>
							+新規作成
						</button>
					</div>
					<p className={styles.note}>作成日時が新しい順に表示しています。</p>
					{/* トークン変更時に一覧を作り直し、前のユーザーの表示状態を引き継がない。 */}
					<ArticleList key={loginData.token} token={loginData.token} />
				</section>
			)}
		</main>
	);
}
