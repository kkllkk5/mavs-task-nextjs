import { useEffect, useState } from "react";
import { getArticleList, type Article } from "@/api/articles";

type ArticleListState = {
	articles: Article[];
	isLoading: boolean;
	error: string;
};

async function loadArticles(
	token: string,
	signal: AbortSignal,
	setState: (state: ArticleListState) => void,
) {
	setState({ articles: [], isLoading: true, error: "" });

	try {
		const articles = await getArticleList(token, signal);
		if (signal.aborted) return;

		setState({ articles, isLoading: false, error: "" });
	} catch (error) {
		// 画面を離れた場合などのキャンセルは、エラーとして表示しない。
		if (signal.aborted) return;

		setState({
			articles: [],
			isLoading: false,
			error: error instanceof Error ? error.message : "メモ一覧の取得に失敗しました。",
		});
	}
}

export function useArticleList(token: string) {
	const [state, setState] = useState<ArticleListState>({
		articles: [],
		isLoading: true,
		error: "",
	});

	useEffect(() => {
		const controller = new AbortController();
		void loadArticles(token, controller.signal, setState);

		const cleanup = () => {
			controller.abort();
		};

		return cleanup;
	}, [token]);

	return state;
}
