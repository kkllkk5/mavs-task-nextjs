"use client";

import Link from "next/link";
import { useState } from "react";
import ArticleForm, { type ArticleFormValues } from "@/app/components/ArticleForm";
import { useLoginData } from "@/app/hooks/useLoginData";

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
			const response = await fetch(
				`${process.env.NEXT_PUBLIC_API_BASE_URL}/articles/createArticle`,
				{
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${loginData.token}`,
					},
					body: JSON.stringify(values),
				},
			);

			if (!response.ok) {
				setError(response.status === 401
					? "認証に失敗しました。再度ログインしてください。"
					: "メモの作成に失敗しました。もう一度お試しください。");
				return;
			}

			setIsCreated(true);
		} catch {
			setError("通信に失敗しました。接続を確認してください。");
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
