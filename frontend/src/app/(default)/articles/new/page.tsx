import Link from "next/link";
import ArticleForm from "@/app/components/ArticleForm";

export default function NewArticle() {
	return (
		<div>
			<h2>メモ新規作成</h2>
			{/* TODO: 作成APIとの接続は今後実装する */}
			<ArticleForm submitLabel="作成" />
			{/* TODO: 戻るリンクをページに置くかArticleForm内に含めるかは今後検討する */}
			<Link href="/">トップへ戻る</Link>
		</div>
	);
}
