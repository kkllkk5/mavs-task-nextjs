"use client";

import { useId, type InputHTMLAttributes } from "react";
import styles from "./formField.module.css";

type FormFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "aria-describedby"> & {
	label: string;
	description: string;
};

// ラベル・必須マーク・条件説明を入力欄に関連付ける。
export default function FormField({ label, description, required, ...inputProps }: FormFieldProps) {
	const id = useId();
	const descriptionId = `${id}-help`;

	return (
		<div className={styles.field}>
			<label htmlFor={id}>
				{label}{required && <> <span className={styles.required} aria-hidden="true">*</span></>}
			</label>
			<input {...inputProps} id={id} required={required} aria-describedby={descriptionId} />
			<p id={descriptionId} className={styles.note}>{description}</p>
		</div>
	);
}
