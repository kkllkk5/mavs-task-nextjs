"use client";

import Link from "next/link";
import ArticleForm from "@/app/components/ArticleForm";
import { useArticleEdit } from "@/app/contexts/articleEdit";
import { useLoginData } from "@/app/hooks/useLoginData";

export default function EditArticle({ params }: { params: { id: string } }) {
	const { loginData } = useLoginData();
	const { selectedArticle } = useArticleEdit();

	return (
		<div>
			<h2>メモ編集</h2>
			{!loginData?.token ? (
				<p>メモを編集するには<Link href="/signin">ログイン</Link>してください。</p>
			) : selectedArticle && String(selectedArticle.id) === params.id ? (
				<ArticleForm
					key={selectedArticle.id}
					initialValues={{ article_title: selectedArticle.title, article_content: selectedArticle.content }}
					submitLabel="更新"
				/>
			) : (
				<p>編集するメモをトップ画面の一覧から選択してください。</p>
			)}
			<Link href="/">トップへ戻る</Link>
		</div>
	);
}
