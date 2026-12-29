import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { fromHtml } from "hast-util-from-html";
import { type Handle, toMdast } from "hast-util-to-mdast";
import { gfmToMarkdown } from "mdast-util-gfm";
import { toMarkdown } from "mdast-util-to-markdown";
import { guideOf } from "../../components/reference/guides";

const container = await AstroContainer.create();

const skip: Handle = () => undefined;
const skipLive: Handle = (state, node) =>
	"dataLive" in node.properties ? undefined : state.all(node);
const heading: Handle = (state, node) => ({
	type: "heading",
	depth: 3,
	children: state.all(node) as never,
});

export function htmlToMarkdown(html: string) {
	const labelled = html.replace(
		/<pre[^>]*data-language="(\w+)"[^>]*><code>/g,
		'<pre><code class="language-$1">',
	);
	const tree = toMdast(fromHtml(labelled, { fragment: true }), {
		handlers: {
			button: skip,
			div: skipLive,
			span: skipLive,
			style: skip,
			summary: heading,
		},
	});
	return toMarkdown(tree, { bullet: "-", extensions: [gfmToMarkdown()] });
}

export async function guideMarkdown(page: {
	title: string;
	description: string;
	href: string;
}) {
	const guide = guideOf(page.href);
	if (!guide) throw new Error(`${page.href} has no Markdown page`);
	const body = htmlToMarkdown(await container.renderToString(guide));
	return `# ${page.title}\n\n${page.description}\n\n${body.trim()}`;
}
