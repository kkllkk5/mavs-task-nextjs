"use client";

import Link from "next/link";
import { useState } from "react";
import ArticleForm, { type ArticleFormValues } from "@/app/components/ArticleForm";
import { useLoginData } from "@/app/hooks/useLoginData";
import { createArticle } from "@/api/articles";

export default function NewArticle() {
	const { loginData } = useLoginData();
	const [error, setError] = useState("");
	const [isCreated, setIsCreated] = useState(false);

	if (!loginData?.token) {
		return (
			<div>
				<h2>メモ新規作成</h2>
				<p>メモを作成するには<Link href="/signin">ログイン</Link>してください。</p>
				<Link href="/">トップへ戻る</Link>
			</div>
		);
	}

	const handleCreate = async (values: ArticleFormValues) => {
		setError("");
		if (!loginData?.token) {
			setError("メモを作成するにはログインしてください。");
			return;
		}

		try {
			await createArticle(values, loginData.token);
			setIsCreated(true);
		} catch (error) {
			setError(error instanceof Error
				? error.message
				: "メモの作成に失敗しました。もう一度お試しください。");
		}
	};

	return (
		<div>
			<h2>メモ新規作成</h2>
			{error && <p role="alert">{error}</p>}
			{isCreated ? (
				<p role="status">メモを作成しました。</p>
			) : (
				<ArticleForm onSubmit={handleCreate} submitLabel="作成" />
			)}
			{/* TODO: 戻るリンクをページに置くかArticleForm内に含めるかは今後検討する */}
			<Link href="/">トップへ戻る</Link>
		</div>
	);
}
