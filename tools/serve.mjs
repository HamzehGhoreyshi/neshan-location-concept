// Serves the page at http://localhost:5198. Opening /?export, /?export=post or /?export=story there renders that video into exports/ (needs ffmpeg).
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.glsl': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };
const jobs = {}; // one ffmpeg per video, so several can render at the same time

const exporting = {
  async start(req, query, out) {
    const [width, height, fps] = ['width', 'height', 'fps'].map(k => Number(query.get(k)));
    await mkdir(join(root, 'exports'), { recursive: true });
    jobs[out] = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${width}x${height}`, '-r', `${fps}`, '-i', '-',
      '-vf', 'vflip,scale=flags=area:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', join(root, out)], { stdio: ['pipe', 'inherit', 'inherit'] });
  },
  async frame(req, query, out) {
    const { stdin } = jobs[out];
    for await (const chunk of req) if (!stdin.write(chunk)) await new Promise(go => stdin.once('drain', go));
  },
  async end(req, query, out) {
    jobs[out].stdin.end();
    const code = await new Promise(done => jobs[out].on('close', done));
    return code ? `ffmpeg failed (${code})` : `saved ${out}`;
  },
};

createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  try {
    const step = req.method === 'POST' && url.pathname.match(/^\/export\/(start|frame|end)$/)?.[1];
    if (step) {
      const shape = (url.searchParams.get('shape') ?? '').replace(/[^a-z]/g, ''); // it ends up in a file name
      return res.end(await exporting[step](req, url.searchParams, `exports/neshan-location${shape && `-${shape}`}.mp4`));
    }
    const file = join(root, normalize(decodeURIComponent(url.pathname)), url.pathname.endsWith('/') ? 'index.html' : '');
    if (!file.startsWith(root)) return res.writeHead(403).end();
    const body = await readFile(file); // before the headers, so a missing file can still answer 404
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }).end(body);
  } catch (error) {
    res.writeHead(error.code === 'ENOENT' ? 404 : 500).end(error.message);
  }
}).listen(process.env.PORT || 5198, 'localhost', () => console.log('http://localhost:5198'));
