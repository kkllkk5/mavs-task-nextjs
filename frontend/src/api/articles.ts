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

export type CreateArticleRequest = {
	article_title: string;
	article_content: string;
};

export async function deleteArticle(articleId: number, token: string): Promise<void> {
	await apiRequest(`/articles/deleteArticle/${articleId}`, {
		method: "DELETE",
		token,
		errorMessage: "メモの削除に失敗しました。もう一度お試しください。",
	});
}

export function createArticle(values: CreateArticleRequest, token: string): Promise<Response> {
	return apiRequest("/articles/createArticle", {
		method: "POST",
		token,
		body: JSON.stringify(values),
		errorMessage: "メモの作成に失敗しました。もう一度お試しください。",
	});
}
