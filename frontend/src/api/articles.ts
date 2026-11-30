import { apiRequest } from "./apiClient";

export type Article = {
	id: number;
	title: string;
	content: string;
	author_id: number;
};

export async function getArticleList(token: string, signal?: AbortSignal): Promise<Article[]> {
	const response = await apiRequest("/articles/getArticleList", {
		method: "GET",
		token,
		signal,
		cache: "no-store",
		errorMessage: "メモ一覧の取得に失敗しました。",
	});
	return response.json();
}

export async function deleteArticle(articleId: number, token: string): Promise<void> {
	await apiRequest(`/articles/deleteArticle/${articleId}`, {
		method: "DELETE",
		token,
		errorMessage: "メモの削除に失敗しました。もう一度お試しください。",
	});
}

export type CreateArticleRequest = {
	article_title: string;
	article_content: string;
};

export function createArticle(values: CreateArticleRequest, token: string): Promise<Response> {
	return apiRequest("/articles/createArticle", {
		method: "POST",
		token,
		body: JSON.stringify(values),
		errorMessage: "メモの作成に失敗しました。もう一度お試しください。",
	});
}

export type UpdateArticleRequest = {
	article_title: string;
	article_content: string;
};

export async function updateArticle(articleId: number, values: UpdateArticleRequest, token: string): Promise<void> {
	await apiRequest(`/articles/updateArticle/${articleId}`, {
		method: "POST",
		token,
		body: JSON.stringify(values),
		errorMessage: "メモの更新に失敗しました。もう一度お試しください。",
	});
}

export type ArticleHistory = {
	id: string;
	article_id: number;
	title: string;
	content: string;
	edited_at: string;
};

export async function getArticleHistoryList(
	articleId: number,
	token: string,
	signal?: AbortSignal,
): Promise<ArticleHistory[]> {
	const response = await apiRequest(`/articles/getArticleHistoryList/${articleId}`, {
		method: "GET",
		token,
		signal,
		cache: "no-store",
		errorMessage: "編集履歴の取得に失敗しました。",
	});
	return response.json();
}
