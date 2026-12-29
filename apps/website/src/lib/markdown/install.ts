export const cli = (name: string) =>
	`npx @lunarlabs/canvas init\nnpx @lunarlabs/canvas add ${name}`;

export const cssPackage = {
	install: "npm install @lunarlabs/canvas-css",
	stylesheet: '@import "@lunarlabs/canvas-css/canvas.css";',
};
