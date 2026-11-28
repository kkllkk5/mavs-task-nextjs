"use client";

import { useForm } from "react-hook-form";
import styles from "./articleForm.module.css";

export type ArticleFormValues = {
	article_title: string;
	article_content: string;
};

type ArticleFormProps = {
	initialValues?: ArticleFormValues;
	onSubmit?: (values: ArticleFormValues) => void | Promise<void>;
	submitLabel?: string;
};

// 新規作成・編集のどちらでも、初期値と保存処理を呼び出し元から渡して使う
export default function ArticleForm({
	initialValues = { article_title: "", article_content: "" },
	onSubmit,
	submitLabel = "保存",
}: ArticleFormProps) {
	const {
		register,
		handleSubmit,
		formState: { isSubmitting },
	} = useForm<ArticleFormValues>({
		defaultValues: initialValues,
	});

	return (
		<form
			className={styles.form}
			onSubmit={handleSubmit(async (values) => {
				await onSubmit?.(values);
			})}
		>
			<p><span className={styles.required}>*</span> は必須項目です。</p>
			<label className={styles.field}>
				<span>
					メモタイトル <span className={styles.required} aria-hidden="true">*</span>
				</span>
				<input type="text" required maxLength={255} {...register("article_title")} />
			</label>
			<label className={styles.field}>
				<span>
					本文 <span className={styles.required} aria-hidden="true">*</span>
				</span>
				<textarea rows={10} required {...register("article_content")} />
			</label>
			<button type="submit" disabled={isSubmitting}>{submitLabel}</button>
		</form>
	);
}
