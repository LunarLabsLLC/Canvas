import type { Files } from "./project";

const manifest = (
	dependencies: Record<string, string>,
	devDependencies: Record<string, string> = {},
) => JSON.stringify({ name: "fixture", dependencies, devDependencies });

const react = { react: "^19.2.0", "react-dom": "^19.2.0" };

export const next: Files = {
	"package.json": manifest(
		{ next: "16.1.0", ...react },
		{ tailwindcss: "^4", typescript: "^5" },
	),
	"pnpm-lock.yaml": "",
	"tsconfig.json": '{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }',
	"app/globals.css": '@import "tailwindcss";\n\nbody {\n\tmargin: 0;\n}\n',
	"app/layout.tsx": 'import "./globals.css";\n',
};

export const astro: Files = {
	"package.json": manifest({ astro: "^5.16.0", ...react }),
	"bun.lock": "",
	"tsconfig.json":
		'{\n\t// strict\n\t"extends": "astro/tsconfigs/strict",\n\t"compilerOptions": {\n\t\t/* one alias */\n\t\t"paths": { "~/*": ["./src/*"], },\n\t},\n}\n',
	"src/styles/global.css": ":root {\n\tcolor: red;\n}\n",
	"src/pages/index.astro": "<h1>Fixture</h1>\n",
};

export const vite: Files = {
	"package.json": manifest(react, { vite: "^7.3.0", tailwindcss: "3.4.19" }),
	"yarn.lock": "",
	"index.html": '<div id="root"></div>\n',
	"src/index.css":
		"@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
	"src/main.jsx": 'import "./index.css";\n',
};

export const html: Files = {
	"index.html": "<!doctype html>\n<title>Fixture</title>\n",
};
