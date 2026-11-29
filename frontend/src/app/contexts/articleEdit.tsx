"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { Article } from "@/api/articles";
import { useLoginData } from "@/app/hooks/useLoginData";

type ArticleEditContextValue = {
	selectedArticle: Article | undefined;
	setSelectedArticle: (article: Article) => void;
};

const ArticleEditContext = createContext<ArticleEditContextValue | undefined>(undefined);

// API接続まで、一覧で選んだメモを編集画面に引き継ぐ。
export function ArticleEditProvider({ children }: { children: ReactNode }) {
	const { loginData } = useLoginData();
	const [session, setSession] = useState<{ article: Article; token: string }>();

	const setSelectedArticle = (article: Article) => {
		if (loginData?.token) setSession({ article, token: loginData.token });
	};

	// ログインユーザーが切り替わった場合は、前のユーザーのメモを表示しない。
	let selectedArticle: Article | undefined;
	if (session?.token !== loginData?.token) {
		selectedArticle = undefined;
	} else {
		selectedArticle = session?.article;
	}

	return (
		<ArticleEditContext.Provider value={{ selectedArticle, setSelectedArticle }}>
			{children}
		</ArticleEditContext.Provider>
	);
}

export function useArticleEdit() {
	const context = useContext(ArticleEditContext);
	if (!context) throw new Error("ArticleEditProvider内で使用してください。");
	return context;
}
