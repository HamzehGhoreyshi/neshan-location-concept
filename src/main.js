import { BOX, COLOURS, coast, route, foot, damavand, paint } from './map.js';
import { T, stateAt } from './motion.js';

const canvas = document.querySelector('canvas');
const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) throw document.body.classList.add('unsupported'), new Error('WebGL 2 with float textures is needed');

// A full-screen shader. Returns draw(uniforms); names not in the shader are ignored.
async function shader(file) {
  const program = gl.createProgram();
  const parts = [[gl.VERTEX_SHADER, '#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }'],
    [gl.FRAGMENT_SHADER, await (await fetch(new URL(file, import.meta.url))).text()]];
  for (const [type, source] of parts) {
    const part = gl.createShader(type);
    gl.shaderSource(part, source); gl.compileShader(part); gl.attachShader(program, part);
    if (!gl.getShaderParameter(part, gl.COMPILE_STATUS)) throw new Error(`${file}: ${gl.getShaderInfoLog(part)}`);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(`${file}: ${gl.getProgramInfoLog(program)}`);

  const call = { [gl.FLOAT]: 'uniform1fv', [gl.FLOAT_VEC2]: 'uniform2fv', [gl.FLOAT_VEC3]: 'uniform3fv', [gl.FLOAT_VEC4]: 'uniform4fv', [gl.SAMPLER_2D]: 'uniform1iv' };
  const uniforms = Array.from({ length: gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) }, (_, i) => {
    const { name, type } = gl.getActiveUniform(program, i);
    return [name.replace('[0]', ''), gl.getUniformLocation(program, name), call[type]];
  });
  return values => {
    gl.useProgram(program);
    for (const [name, where, set] of uniforms) if (name in values) gl[set](where, [values[name]].flat(2));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

function texture(unit, upload, min = gl.LINEAR) {
  gl.activeTexture(gl.TEXTURE0 + unit);
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  upload();
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  if (min !== gl.LINEAR) gl.generateMipmap(gl.TEXTURE_2D);
  return t;
}

// Ravi is a paid font and not in git: without the file, the labels use a system font
const [land, scene] = await Promise.all([shader('land.glsl'), shader('scene.glsl'), document.fonts.load('40px Ravi', 'تهران').catch(() => {})]);

['day', 'night'].forEach((name, unit) =>
  texture(unit, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint(COLOURS[name])), gl.LINEAR_MIPMAP_LINEAR));

const size = [2048, Math.round(2048 * BOX[3] / BOX[2])];
const ground = texture(2, () => gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, ...size));
const buffer = gl.createFramebuffer();
gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ground, 0);
gl.viewport(0, 0, ...size);
land({ size, box: BOX, coast, route, foot, peak: damavand });
gl.bindFramebuffer(gl.FRAMEBUFFER, null);

export function draw(t, width = canvas.width, height = canvas.height) {
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  gl.viewport(0, 0, width, height);
  scene({ ...stateAt(t), res: [width, height], box: BOX, peak: damavand, day: 0, night: 1, land: 2 });
}

// /?export (square), /?export=post and /?export=story draw every frame at double size, halve it for smooth edges and hand it to tools/serve.mjs, which makes the video
const TALL = { post: 1350, story: 1920 };
async function exportVideo(shape, fps = 60) {
  const width = 1080, height = TALL[shape] ?? 1080, total = Math.round(T * fps);
  const pixels = new Uint8Array(width * height * 4), half = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, half);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture(3, () => gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, width, height)), 0);
  const { ok } = await fetch(`/export/start?shape=${shape}&width=${width}&height=${height}&fps=${fps}`, { method: 'POST' });
  if (!ok) throw new Error('The video export needs tools/serve.mjs');   // the live page has no encoder
  for (let n = 0; n < total; n++) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    draw(n / fps, width * 2, height * 2);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, half);
    gl.blitFramebuffer(0, 0, width * 2, height * 2, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.LINEAR);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, half);
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    await fetch(`/export/frame?shape=${shape}`, { method: 'POST', body: pixels });
    document.title = `${n + 1} / ${total}`;
  }
  document.title = await (await fetch(`/export/end?shape=${shape}`, { method: 'POST' })).text();
}

function play() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let start;   // loading takes a moment, and visitors should still see the opening
  const frame = now => {
    start ??= now;
    const scale = Math.min(devicePixelRatio, 1440 / Math.min(innerWidth, innerHeight));   // never more than 1440 px on the short side
    draw(calm.matches ? 10.45 : (now - start) / 1000, Math.round(innerWidth * scale), Math.round(innerHeight * scale));
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

const query = new URLSearchParams(location.search);
if (query.has('export')) exportVideo(query.get('export')); else if (!query.has('still')) play();
document.body.classList.add('ready');
