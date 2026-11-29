"use client";

import Link from "next/link";
import { useState } from "react";
import ArticleForm, { type ArticleFormValues } from "@/app/components/ArticleForm";
import { updateArticle, type Article } from "@/api/articles";
import { useArticleEdit } from "@/app/contexts/articleEdit";
import { useLoginData } from "@/app/hooks/useLoginData";

function ArticleEditor({ article, token }: { article: Article; token: string }) {
	const { setSelectedArticle } = useArticleEdit();
	const [error, setError] = useState("");
	const [isUpdated, setIsUpdated] = useState(false);

	const handleUpdate = async (values: ArticleFormValues) => {
		setError("");
		try {
			await updateArticle(article.id, values, token);
			// 編集画面を再表示したときに古い内容が入力されないよう、Contextのメモも更新する。
			setSelectedArticle({ ...article, title: values.article_title, content: values.article_content });
			setIsUpdated(true);
		} catch (error) {
			setError(error instanceof Error ? error.message : "メモの更新に失敗しました。");
		}
	};

	return (
		<>
			{error && <p>{error}</p>}
			{isUpdated ? (
				<p>メモを更新しました。</p>
			) : (
				<ArticleForm
					initialValues={{ article_title: article.title, article_content: article.content }}
					onSubmit={handleUpdate}
					submitLabel="更新"
				/>
			)}
		</>
	);
}

export default function EditArticle({ params }: { params: { id: string } }) {
	const { loginData } = useLoginData();
	const { selectedArticle } = useArticleEdit();

	return (
		<div>
			<h2>メモ編集</h2>
			{!loginData?.token ? (
				<p>メモを編集するには<Link href="/signin">ログイン</Link>してください。</p>
			) : selectedArticle && String(selectedArticle.id) === params.id ? (
				<ArticleEditor
					key={`${loginData.token}:${selectedArticle.id}`}
					article={selectedArticle}
					token={loginData.token}
				/>
			) : (
				<p>編集するメモをトップ画面の一覧から選択してください。</p>
			)}
			<Link href="/">トップへ戻る</Link>
		</div>
	);
}
