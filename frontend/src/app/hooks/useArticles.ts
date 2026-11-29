import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { deleteArticle, getArticleList, type Article } from "@/api/articles";
import { ApiError } from "@/api/apiClient";

type DeletionState = { isDeleting: boolean; error: string };

type ArticleListState = {
	articles: Article[];
	isLoading: boolean;
	error: string;
};

type SetDeletions = Dispatch<SetStateAction<Record<number, DeletionState>>>;

// フック本体: 一覧取得のタイミングと削除操作を画面につなぐ。
export function useArticles(token: string) {
	const [listState, setListState] = useState<ArticleListState>({
		articles: [],
		isLoading: true,
		error: "",
	});

	// 再取得のきっかけとなる更新番号。同時に更新されても元の値に戻らない。
	const [refreshVersion, setRefreshVersion] = useState(0);

	// 再描画を待たずに同じメモへの削除リクエストの重複を防ぐ。
	const pendingIds = useRef(new Set<number>());
	// 一覧取得のerrorとは別に、メモIDごとの削除状態・エラーを保持する。
	const [deletions, setDeletions] = useState<Record<number, DeletionState>>({});

	// 初回表示・削除後に一覧を取得する。再取得前に前の通信をキャンセルし、古い結果の反映を防ぐ。
	useEffect(() => {
		const controller = new AbortController();
		void loadArticles(token, controller.signal, setListState);

		const cleanup = () => {
			controller.abort();
		};

		return cleanup;
	}, [token, refreshVersion]);

	const handleDelete = (articleId: number) => removeArticle(articleId, {
		token,
		pendingIds: pendingIds.current,
		reloadArticles: () => setRefreshVersion((previous) => previous + 1),
		setDeletions,
	});

	return { ...listState, deletions, handleDelete };
}

// 一覧取得: APIの結果・読み込み状態・取得エラーを更新する。
async function loadArticles(
	token: string,
	signal: AbortSignal,
	setListState: (listState: ArticleListState) => void,
) {
	setListState({ articles: [], isLoading: true, error: "" });

	try {
		const articles = await getArticleList(token, signal);
		if (signal.aborted) return;

		setListState({ articles, isLoading: false, error: "" });
	} catch (error) {
		// 画面を離れた場合などのキャンセルは、エラーとして表示しない。
		if (signal.aborted) return;

		let errorMessage = "一覧取得に失敗しました。";
		if (error instanceof ApiError && error.status === 401) {
			errorMessage = "認証に失敗しました。再度ログインしてください。";
		}

		setListState({
			articles: [],
			isLoading: false,
			error: errorMessage,
		});
	}
}

// 削除処理: 成否にかかわらず一覧を再取得する。
type DeleteArticleOptions = {
	token: string;
	pendingIds: Set<number>;
	reloadArticles: () => void;
	setDeletions: SetDeletions;
};

async function removeArticle(
	articleId: number,
	{ token, pendingIds, reloadArticles, setDeletions }: DeleteArticleOptions,
) {
	if (pendingIds.has(articleId)) return;
	// 再描画前の連打も防ぎ、画面にはこのメモが削除中であることを伝える。
	pendingIds.add(articleId);
	updateDeletionState(articleId, { isDeleting: true, error: "" }, setDeletions);
	let errorMessage = "";

	try {
		await deleteArticle(articleId, token);
	} catch (error) {
		if (error instanceof ApiError && error.status === 401) {
			errorMessage = "認証に失敗しました。再度ログインしてください。";
		} else if (!(error instanceof ApiError && error.status === 404)) {
			errorMessage = error instanceof Error ? error.message : "メモの削除に失敗しました。";
		}
	} finally {
		// 成否にかかわらず削除中の状態を解除し、失敗時は再試行できるようにする。
		pendingIds.delete(articleId);
		updateDeletionState(articleId, { isDeleting: false, error: errorMessage }, setDeletions);
		// 成否に関わらず一覧を再取得する。
		reloadArticles();
	}
}

function updateDeletionState(articleId: number, state: DeletionState, setDeletions: SetDeletions) {
	setDeletions((previous) => ({ ...previous, [articleId]: state }));
}
