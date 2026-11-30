import { apiRequest } from "./apiClient";

export type CreateUserRequest = {
	name: string;
	email: string;
	password: string;
};

export async function createUser(values: CreateUserRequest): Promise<void> {
	await apiRequest("/users/createUser", {
		method: "POST",
		body: JSON.stringify(values),
		errorMessage: "ユーザー登録に失敗しました。もう一度お試しください。",
	});
}
