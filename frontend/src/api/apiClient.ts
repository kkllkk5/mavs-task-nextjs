import { getApiErrorMessage } from "./getApiErrorMessage";

type ApiRequestOptions = Omit<RequestInit, "body"> & {
	body?: string;
	token?: string;
	errorMessage?: string;
};

export class ApiError extends Error {
	constructor(message: string, public readonly status: number) {
		super(message);
		this.name = "ApiError";
	}
}

// JSON形式のAPI通信を共通化する。成功時のResponseの読み取りは呼び出し元で行う。
export async function apiRequest(
	path: string,
	{ token, errorMessage = "APIの呼び出しに失敗しました。", ...options }: ApiRequestOptions = {},
): Promise<Response> {
	const headers = new Headers(options.headers);
	if (options.body !== undefined && !headers.has("Content-Type")) {
		headers.set("Content-Type", "application/json");
	}
	if (token) {
		headers.set("Authorization", `Bearer ${token}`);
	}

	let response: Response;
	try {
		response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}${path}`, {
			...options,
			headers,
		});
	} catch {
		throw new Error("通信に失敗しました。接続を確認してください。");
	}

	if (!response.ok) {
		throw new ApiError(await getApiErrorMessage(response, errorMessage), response.status);
	}
	return response;
}
