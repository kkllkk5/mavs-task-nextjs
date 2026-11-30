"use client";

import Link from "next/link";
import { useState } from "react";
import { createUser } from "@/api/users";
import UserForm, { type UserFormValues } from "@/app/components/UserForm";
import styles from "./signupForm.module.css";

export default function SignupForm() {
	const [isCreated, setIsCreated] = useState(false);

	const handleCreate = async (values: UserFormValues) => {
		await createUser(values);
		setIsCreated(true);
	};

	if (isCreated) {
		return (
			<div className={styles.completion}>
				<p role="status">ユーザー登録が完了しました。</p>
				<Link href="/signin">サインインへ進む</Link>
			</div>
		);
	}

	return (
		<UserForm
			onSubmit={handleCreate}
			submitLabel="登録"
			pendingLabel="登録中…"
			errorMessage="ユーザー登録に失敗しました。もう一度お試しください。"
		/>
	);
}
