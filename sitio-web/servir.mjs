// Vista previa local de la copia de GitHub Pages, con la misma ruta base que el sitio publicado.
//
//   node sitio-web/construir.mjs
//   node sitio-web/servir.mjs        →  http://127.0.0.1:8790/navegacion-uam-equipo-00/mapas/
//
// Sirve sitio-web/_salida como si fuera la raíz del sitio. Sólo lectura.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const port = Number(process.env.PORT || 8790);
const base = '/navegacion-uam-equipo-00';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '_salida');
const types = {
  '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.css': 'text/css',
  '.js': 'text/javascript', '.mjs': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp',
  '.csv': 'text/csv; charset=utf-8', '.glb': 'model/gltf-binary', '.zip': 'application/zip',
};

http.createServer(async (req, res) => {
  try {
    let rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (rel === '/' || rel === base || rel === base + '/') { res.writeHead(302, { Location: base + '/mapas/' }); res.end(); return; }
    if (!rel.startsWith(base + '/')) { res.writeHead(404); res.end('Fuera del sitio'); return; }
    rel = rel.slice(base.length);
    let file = path.resolve(root, '.' + rel);
    if (!file.startsWith(root + path.sep)) { res.writeHead(403); res.end(); return; }
    const info = await fs.stat(file);
    if (info.isDirectory()) {
      // GitHub Pages redirige las carpetas sin diagonal final.
      if (!rel.endsWith('/')) { res.writeHead(301, { Location: base + rel + '/' }); res.end(); return; }
      file = path.join(file, 'index.html');
    }
    const bytes = await fs.readFile(file);
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(bytes);
  } catch {
    res.writeHead(404); res.end('No encontrado');
  }
}).listen(port, '127.0.0.1', () => console.log(`Vista previa: http://127.0.0.1:${port}${base}/mapas/`));
