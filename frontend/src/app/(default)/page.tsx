"use client";

import { useLoginData } from "@/app/hooks/useLoginData";
import { useRouter } from "next/navigation";

export default function Home() {
	const { loginData } = useLoginData();
	const router = useRouter();

	return (
		<div>
			<h2>TOP</h2>
			{loginData && (
				<button type="button" onClick={() => router.push("/articles/new")}>
					+新規作成
				</button>
			)}
		</div>
	);
}
