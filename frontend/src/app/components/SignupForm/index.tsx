"use client";

import styles from "./signupForm.module.css";

export default function SignupForm() {
	return (
		<form className={styles.form} onSubmit={(event) => event.preventDefault()}>
			<p><span className={styles.required}>*</span> は必須項目です。</p>
			<div className={styles.field}>
				<label htmlFor="signup-name">
					ユーザー名 <span className={styles.required} aria-hidden="true">*</span>
				</label>
				<input
					id="signup-name"
					name="name"
					type="text"
					autoComplete="nickname"
					required
					aria-describedby="signup-name-help"
				/>
				<p id="signup-name-help" className={styles.note}>
					255文字以内。ひらがな・カタカナ・漢字・半角／全角英数字・半角／全角スペース・記号（_ - ー 々 ・）が使えます。空白のみは使用できません。
				</p>
			</div>
			<div className={styles.field}>
				<label htmlFor="signup-email">
					メールアドレス <span className={styles.required} aria-hidden="true">*</span>
				</label>
				<input
					id="signup-email"
					name="email"
					type="email"
					autoComplete="email"
					maxLength={254}
					required
					aria-describedby="signup-email-help"
				/>
				<p id="signup-email-help" className={styles.note}>
					254文字以内の有効なメールアドレスを入力してください（例：user@example.com）。
				</p>
			</div>
			<div className={styles.field}>
				<label htmlFor="signup-password">
					パスワード <span className={styles.required} aria-hidden="true">*</span>
				</label>
				<input
					id="signup-password"
					name="password"
					type="password"
					autoComplete="new-password"
					minLength={8}
					maxLength={128}
					required
					aria-describedby="signup-password-help"
				/>
				<p id="signup-password-help" className={styles.note}>
					8〜128文字。半角英数字・記号が使えます。
				</p>
			</div>
			<button type="submit" className={styles.submit}>登録</button>
		</form>
	);
}
