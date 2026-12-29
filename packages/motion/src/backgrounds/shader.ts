import {
	type BackgroundOptions,
	background,
	wash,
} from "../internal/background.js";

const vertex = `#version 300 es
out vec2 uv;
void main() {
	vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
	uv = corner;
	gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragment = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 pixel;
uniform vec3 light, mid, deep;
uniform float time;
void main() {
	vec2 p = uv * vec2(5.0, 3.0);
	float t = time * 0.45;
	p.y += 0.74 * sin(p.x + t) + 0.36 * cos(p.x * 1.6 - t);
	p.x += 0.63 * cos(p.y * 1.4 + t);
	float tide = sin(p.y * 2.8 + p.x - t) + 0.42 * cos(p.x * 3.0 + t);
	float edge = 1.0 - smoothstep(0.0, 0.68, abs(tide));
	float ridge = 1.0 - smoothstep(0.0, 0.05, abs(tide + 0.08));
	vec3 ink = mix(deep, mid, smoothstep(-1.4, 1.4, tide));
	pixel = vec4(mix(ink, light, edge), 0.18 + 0.16 * edge + 0.13 * ridge + 0.07 * sin(p.x));
}`;

function programFor(gl: WebGL2RenderingContext) {
	const program = gl.createProgram();
	if (!program) return null;
	for (const [type, source] of [
		[gl.VERTEX_SHADER, vertex],
		[gl.FRAGMENT_SHADER, fragment],
	] as const) {
		const shader = gl.createShader(type);
		if (!shader) {
			gl.deleteProgram(program);
			return null;
		}
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
		gl.deleteShader(shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
		gl.deleteProgram(program);
		return null;
	}
	return program;
}

export function shader(element: HTMLElement, options: BackgroundOptions = {}) {
	return background(element, options, (canvas, refresh) => {
		const gl = canvas.getContext("webgl2", {
			antialias: false,
			depth: false,
			premultipliedAlpha: false,
		});
		const swatch = element.ownerDocument.createElement("canvas");
		swatch.width = 3;
		swatch.height = 1;
		const palette = swatch.getContext("2d", { willReadFrequently: true });
		let program = gl && palette && programFor(gl);
		const selectProgram = gl?.useProgram.bind(gl);
		selectProgram?.(program);
		let clock = gl && program && gl.getUniformLocation(program, "time");
		function lost(event: Event) {
			event.preventDefault();
			program = null;
			refresh();
		}
		function restored() {
			if (!gl || !palette) return;
			program = programFor(gl);
			selectProgram?.(program);
			clock = program && gl.getUniformLocation(program, "time");
			refresh();
		}
		canvas.addEventListener("webglcontextlost", lost);
		canvas.addEventListener("webglcontextrestored", restored);
		return {
			resize({ colors }) {
				if (!gl || !program || !palette) {
					canvas.style.backgroundImage = wash(colors, 24);
					return;
				}
				canvas.style.backgroundImage = "";
				gl.viewport(0, 0, canvas.width, canvas.height);
				for (const [i, color] of colors.entries()) {
					palette.fillStyle = color;
					palette.fillRect(i, 0, 1, 1);
				}
				const rgb = palette.getImageData(0, 0, 3, 1).data;
				for (const [i, name] of ["light", "mid", "deep"].entries()) {
					gl.uniform3fv(
						gl.getUniformLocation(program, name),
						Array.from(
							rgb.subarray(i * 4, i * 4 + 3),
							(channel) => channel / 255,
						),
					);
				}
			},
			draw({ time }) {
				if (!gl || !program) return false;
				gl.uniform1f(clock, time);
				gl.drawArrays(gl.TRIANGLES, 0, 3);
				return true;
			},
			dispose() {
				canvas.removeEventListener("webglcontextlost", lost);
				canvas.removeEventListener("webglcontextrestored", restored);
				if (!gl) return;
				selectProgram?.(null);
				gl.deleteProgram(program);
				gl.getExtension("WEBGL_lose_context")?.loseContext();
			},
		};
	});
}
