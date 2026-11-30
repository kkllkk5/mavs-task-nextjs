import SignupForm from "@/app/components/SignupForm";
import styles from "./page.module.css";

export default function Signup() {
	return (
		<main className={styles.main}>
			<h2>新規ユーザー登録</h2>
			<SignupForm />
		</main>
	);
}
