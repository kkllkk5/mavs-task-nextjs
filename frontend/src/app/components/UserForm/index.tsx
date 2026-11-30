"use client";

import { useRef, useState, type FormEvent } from "react";
import FormField from "@/app/components/FormField";
import styles from "./userForm.module.css";

export type UserFormValues = {
	name: string;
	email: string;
	password: string;
};

type UserFormProps = {
	initialValues?: Partial<Pick<UserFormValues, "name" | "email">>;
	onSubmit: (values: UserFormValues) => Promise<void>;
	submitLabel?: string;
	pendingLabel?: string;
	errorMessage?: string;
	showPassword?: boolean;
	passwordRequired?: boolean;
};

// APIや完了後の表示は呼び出し側が担当し、入力・送信状態・エラー表示を共通化する。
export default function UserForm({
	initialValues = {},
	onSubmit,
	submitLabel = "保存",
	pendingLabel = "保存中…",
	errorMessage = "保存に失敗しました。もう一度お試しください。",
	showPassword = true,
	passwordRequired = true,
}: UserFormProps) {
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");
	const pending = useRef(false);

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		// ブラウザ標準の送信を止め、渡された保存処理で結果を反映する。
		event.preventDefault();
		// stateの更新による再描画を待たずに、送信中の重複呼び出しを防ぐ。
		if (pending.current) return;

		// 入力欄を無効化する前に送信値を取得する。無効な欄はFormDataに含まれない。
		const form = event.currentTarget;
		const values = new FormData(form);
		pending.current = true;
		setIsSubmitting(true);
		// 再送信時は前回のエラーを消す。
		setError("");

		try {
			await onSubmit({
				name: String(values.get("name") ?? ""),
				email: String(values.get("email") ?? ""),
				password: String(values.get("password") ?? ""),
			});
			// 成功時はパスワードを消し、名前とメールは編集画面で引き続き使えるよう残す。
			const passwordInput = form.elements.namedItem("password");
			if (passwordInput instanceof HTMLInputElement) passwordInput.value = "";
		} catch (error) {
			// APIの具体的なエラーを表示し、入力値は修正・再送信できるよう残す。
			setError(error instanceof Error ? error.message : errorMessage);
		} finally {
			// 失敗した場合も送信中の状態を解除し、再試行できるようにする。
			pending.current = false;
			setIsSubmitting(false);
		}
	};

	return (
		<form className={styles.form} onSubmit={handleSubmit} aria-busy={isSubmitting}>
			<p><span className={styles.required}>*</span> は必須項目です。</p>
			{error && <p role="alert" className={styles.error}>{error}</p>}
			<FormField
				name="name"
				label="ユーザー名"
				type="text"
				autoComplete="nickname"
				defaultValue={initialValues.name}
				disabled={isSubmitting}
				required
				description="255文字以内。ひらがな・カタカナ・漢字・半角／全角英数字・半角／全角スペース・記号（_ - ー 々 ・）が使えます。空白のみは使用できません。"
			/>
			<FormField
				name="email"
				label="メールアドレス"
				type="email"
				autoComplete="email"
				defaultValue={initialValues.email}
				disabled={isSubmitting}
				maxLength={254}
				required
				description="254文字以内の有効なメールアドレスを入力してください（例：user@example.com）。"
			/>
			{showPassword && (
				<FormField
					name="password"
					label="パスワード"
					type="password"
					autoComplete="new-password"
					disabled={isSubmitting}
					minLength={8}
					maxLength={128}
					required={passwordRequired}
					description={`8〜128文字。半角英数字・記号が使えます。${passwordRequired ? "" : "変更する場合のみ入力してください。"}`}
				/>
			)}
			<button type="submit" className={styles.submit} disabled={isSubmitting}>
				{isSubmitting ? pendingLabel : submitLabel}
			</button>
		</form>
	);
}
