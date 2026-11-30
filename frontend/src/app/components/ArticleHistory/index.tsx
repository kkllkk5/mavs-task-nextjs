"use client";

import { useId, useState } from "react";
import type { ArticleHistory as History } from "@/api/articles";
import { useArticleHistories } from "@/app/hooks/useArticleHistories";
import styles from "./articleHistory.module.css";

type ArticleHistoryProps = {
	articleId: number;
	token: string;
};

// 履歴1件のタイトル・日時・本文を表示する。
function HistoryItem({ history }: { history: History }) {
	const editedAt = new Date(history.edited_at).toLocaleString("ja-JP");

	return (
		<li>
			<details className={styles.history}>
				<summary>
					{history.title}（<time dateTime={history.edited_at}>{editedAt}</time>）
				</summary>
				<p className={styles.content}>{history.content}</p>
			</details>
		</li>
	);
}

// 取得状態に応じて、読み込み・エラー・空表示・一覧を切り替える。
function HistoryList({ articleId, token }: ArticleHistoryProps) {
	const state = useArticleHistories(articleId, token);

	if (state.status === "loading") {
		return <p role="status">編集履歴を読み込み中です。</p>;
	}

	if (state.status === "error") {
		return <p role="alert" className={styles.error}>{state.message}</p>;
	}

	if (state.histories.length === 0) {
		return <p>編集履歴はまだありません。</p>;
	}

	return (
		<ul className={styles.list}>
			{state.histories.map(history => <HistoryItem key={history.id} history={history} />)}
		</ul>
	);
}

export default function ArticleHistory({ articleId, token }: ArticleHistoryProps) {
	const [isOpen, setIsOpen] = useState(false);
	const panelId = useId();

	return (
		<section className={styles.section}>
			<button
				type="button"
				className={styles.button}
				aria-expanded={isOpen}
				aria-controls={panelId}
				onClick={() => setIsOpen(previous => !previous)}
			>
				{isOpen ? "編集履歴を閉じる" : "編集履歴"}
			</button>
			<div id={panelId} hidden={!isOpen}>
				<h3 className={styles.heading}>編集履歴</h3>
				{/* 開いている間だけ一覧を表示し、開き直したときは最新の履歴を取得する。 */}
				{isOpen && <HistoryList key={`${articleId}:${token}`} articleId={articleId} token={token} />}
			</div>
		</section>
	);
}
