import { createServer } from 'node:http';
import { promisify } from 'node:util';
import lifts from '../lib/lifts/index.js';
import loadResorts from '../lib/loader.js';
import * as loaders from '../lib/loaders.js';
import * as plugins from '../lib/plugins.js';
import createData from '../lib/routes/data.js';

const configuredResorts = new Set(
  process.env.LIFTIE_RESORTS?.split(',')
    .map(id => {
      // Accept whitespace between explicitly enabled resort IDs.
      return id.trim();
    })
    .filter(Boolean) ?? []
);

// Reuse Liftie's resort descriptors while allowing a small initial deployment.
function selectResorts(resorts) {
  if (configuredResorts.size === 0) return resorts;
  return Object.fromEntries(
    [...configuredResorts].map(id => {
      // Reject misspelled selections at startup so readiness reflects the configuration.
      if (!Object.hasOwn(resorts, id)) throw new Error(`Unknown Liftie resort: ${id}`);
      return [id, resorts[id]];
    })
  );
}

const resorts = selectResorts(await loadResorts());
// Serve the validated resort selection through Liftie's existing loader.
loaders.register(async () => resorts);
plugins.register('lifts', lifts);

const data = createData();
await promisify(data.init)();
const getResort = promisify(data.get);
const getMetadata = promisify(data.meta);

// Send Liftie's compatible JSON response and keep status snapshots out of HTTP caches.
function send(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

// Serve readiness and Liftie's original lift JSON routes over the private listener.
async function handle(request, response) {
  if (request.method !== 'GET') return send(response, 405, { error: 'Method not allowed' });
  const { pathname } = new URL(request.url, 'http://liftie.internal');
  if (pathname === '/health') return send(response, 200, { status: 'ok' });
  if (pathname === '/api/meta') return send(response, 200, await getMetadata());
  const match = /^\/api\/resort\/([a-z0-9-]+)$/.exec(pathname);
  if (!match || !data.all(true).includes(match[1])) return send(response, 404, { error: 'Resort not found' });
  const [resort] = await getResort(match[1]);
  return send(response, 200, resort);
}

const port = Number(process.env.PORT ?? 3000);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
createServer((request, response) => {
  // Convert unexpected route failures into a JSON response without stopping the worker.
  handle(request, response).catch(error => {
    // Log unexpected request failures for Railway diagnostics.
    console.error(error);
    send(response, 500, { error: 'Lift status unavailable' });
  });
}).listen({ port, host: '::' });
