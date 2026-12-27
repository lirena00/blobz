import "@/test/dom";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import Providers from "./providers";

test("fixed dark theme does not inject a next-themes script", () => {
	const markup = renderToStaticMarkup(
		<Providers>
			<main>Blobz documentation</main>
		</Providers>
	);
	expect(markup).toContain("Blobz documentation");
	expect(markup).toContain('data-site-variant="blobz"');
	expect(markup).not.toContain("<script");
});
