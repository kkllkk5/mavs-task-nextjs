import { useEffect, useState } from "react";
import { getArticleHistoryList, type ArticleHistory } from "@/api/articles";

type HistoryState =
	| { status: "loading" }
	| { status: "success"; histories: ArticleHistory[] }
	| { status: "error"; message: string };

export function useArticleHistories(articleId: number, token: string): HistoryState {
	const [state, setState] = useState<HistoryState>({ status: "loading" });

	useEffect(() => {
		const controller = new AbortController();
		setState({ status: "loading" });

		async function loadHistories() {
			try {
				const histories = await getArticleHistoryList(articleId, token, controller.signal);
				if (controller.signal.aborted) return;
				setState({ status: "success", histories });
			} catch (error) {
				if (controller.signal.aborted) return;
				setState({
					status: "error",
					message: error instanceof Error ? error.message : "編集履歴の取得に失敗しました。",
				});
			}
		}

		void loadHistories();

		// パネルを閉じた後や、別のメモへ移った後に古い結果を反映しない。
		return () => controller.abort();
	}, [articleId, token]);

	return state;
}
