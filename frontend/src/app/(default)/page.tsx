"use client";

import { useLoginData } from "@/app/hooks/useLoginData";
import { useRouter } from "next/navigation";
import { useArticleList } from "@/app/hooks/useArticleList";
import styles from "./page.module.css";

function ArticleList({ token }: { token: string }) {
	const { articles, isLoading, error } = useArticleList(token);

	if (isLoading) return <p role="status">メモを読み込み中です。</p>;
	if (error) return <p role="alert">{error}</p>;
	if (articles.length === 0) return <p>メモはまだありません。</p>;

	return (
		<ul className={styles.list}>
			{articles.map((article) => (
				<li key={article.id} className={styles.memo}>
					<article>
						<h3>{article.title}</h3>
						<p className={styles.content}>{article.content}</p>
					</article>
				</li>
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
					{/* トークン変更時に一覧を作り直し、前のユーザーの表示状態を引き継がない。 */}
					<ArticleList key={loginData.token} token={loginData.token} />
				</section>
			)}
		</main>
	);
}
