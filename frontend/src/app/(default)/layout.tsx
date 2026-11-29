import Header from "../components/Header";
import { LoginProvider } from "../contexts/login";
import { ArticleEditProvider } from "../contexts/articleEdit";

export default function DefaultLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<LoginProvider>
			<ArticleEditProvider>
				<Header />
				{children}
			</ArticleEditProvider>
		</LoginProvider>
	);
}
