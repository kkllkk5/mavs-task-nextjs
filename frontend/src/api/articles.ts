import { apiRequest } from "./apiClient";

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
