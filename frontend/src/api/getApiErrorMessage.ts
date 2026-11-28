// APIのerror・messageの順に表示文言を取得し、取得できなければ既定の案内を返す
export async function getApiErrorMessage(
	response: Response,
	fallbackMessage: string,
): Promise<string> {
	const defaultMessage = response.status === 401
		? "認証に失敗しました。再度ログインしてください。"
		: fallbackMessage;
	const data: unknown = await response.json().catch(() => null);
	if (data === null || typeof data !== "object") {
		return defaultMessage;
	}

	const body = data as Record<string, unknown>;
	const message = [body.error, body.message].find(
		(value): value is string => typeof value === "string" && value.trim().length > 0,
	);
	return message ?? defaultMessage;
}
