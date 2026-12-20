import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 5173;
const noWatch = process.argv.includes('--no-watch');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

// Run initial TypeScript compile (and watch unless --no-watch)
const tscPath = path.join(__dirname, 'node_modules', 'typescript', 'bin', 'tsc');

function startTsc() {
  const args = noWatch ? [tscPath] : [tscPath, '--watch', '--preserveWatchOutput'];
  const proc = spawn(process.execPath, args, {
    cwd: __dirname,
    stdio: 'inherit',
  });
  proc.on('error', (err) => {
    console.error('[tsc] Failed to start:', err);
  });
  return proc;
}

startTsc();

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  let relPath = decodeURIComponent(reqUrl.pathname);
  if (relPath === '/') relPath = '/index.html';

  const fullPath = path.resolve(__dirname, '.' + relPath);
  if (!fullPath.startsWith(__dirname)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found: ' + relPath);
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`\n🎡 Pixel Park Tycoon Dev Server running at: http://localhost:${PORT}\n`);
});
