export const cli = (name: string) => `canvas init\ncanvas add ${name}`;

export const cliNote =
	"The canvas CLI isn't on npm yet. Build it from the Canvas repository with `bun run build`, then run `node <path-to-canvas>/packages/cli/dist/canvas.js` wherever this page says `canvas`.";

export const cssPackage = {
	link: "bun link @lunarlabs/canvas-css",
	stylesheet: '@import "@lunarlabs/canvas-css/canvas.css";',
};
