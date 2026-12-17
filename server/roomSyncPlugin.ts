import type { Plugin, ViteDevServer, PreviewServer } from 'vite';
import type { IncomingMessage, ServerResponse } from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

interface RoomRecord {
  code: string;
  state: Record<string, unknown>;
  updatedAt: number;
}

const DATA_FILE = path.resolve(process.cwd(), '.game-rooms.json');

function loadRooms(): Map<string, RoomRecord> {
  const map = new Map<string, RoomRecord>();
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Record<string, RoomRecord>;
      for (const [k, v] of Object.entries(parsed)) {
        map.set(k.toUpperCase(), v);
      }
    }
  } catch {
    // ignore corrupt local cache
  }
  return map;
}

function saveRooms(rooms: Map<string, RoomRecord>) {
  try {
    const obj: Record<string, RoomRecord> = {};
    for (const [k, v] of rooms.entries()) {
      obj[k] = v;
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(obj, null, 2), 'utf-8');
  } catch {
    // ignore write failures in read-only environments
  }
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 2_000_000) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function attachMiddleware(
  middlewares: ViteDevServer['middlewares'] | PreviewServer['middlewares'],
  rooms: Map<string, RoomRecord>,
  subscribers: Map<string, Set<ServerResponse>>
) {
  const broadcast = (code: string, state: Record<string, unknown>) => {
    const subs = subscribers.get(code);
    if (!subs) return;
    const payload = `data: ${JSON.stringify(state)}\n\n`;
    for (const res of subs) {
      try {
        res.write(payload);
      } catch {
        subs.delete(res);
      }
    }
  };

  middlewares.use(async (req, res, next) => {
    const url = req.url || '';
    if (!url.startsWith('/api/rooms')) {
      return next();
    }

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    const cleanUrl = url.split('?')[0];
    const parts = cleanUrl.split('/').filter(Boolean); // ['api', 'rooms', code, action?]
    const code = parts[2]?.toUpperCase();
    const action = parts[3];

    if (!code) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Room code required' }));
      return;
    }

    // SSE stream: GET /api/rooms/:code/events
    if (req.method === 'GET' && action === 'events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      });
      res.write(': connected\n\n');

      if (!subscribers.has(code)) {
        subscribers.set(code, new Set());
      }
      subscribers.get(code)!.add(res);

      const existing = rooms.get(code);
      if (existing) {
        res.write(`data: ${JSON.stringify(existing.state)}\n\n`);
      }

      const heartbeat = setInterval(() => {
        try {
          res.write(': ping\n\n');
        } catch {
          clearInterval(heartbeat);
        }
      }, 20000);

      req.on('close', () => {
        clearInterval(heartbeat);
        subscribers.get(code)?.delete(res);
      });
      return;
    }

    // GET /api/rooms/:code
    if (req.method === 'GET' && !action) {
      const record = rooms.get(code);
      res.setHeader('Content-Type', 'application/json');
      if (!record) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Room not found' }));
        return;
      }
      res.statusCode = 200;
      res.end(JSON.stringify(record.state));
      return;
    }

    // PUT /api/rooms/:code (full state upsert from host)
    if (req.method === 'PUT' && !action) {
      try {
        const body = await readBody(req);
        const state = JSON.parse(body) as Record<string, unknown>;
        const record: RoomRecord = { code, state, updatedAt: Date.now() };
        rooms.set(code, record);
        saveRooms(rooms);
        broadcast(code, state);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true }));
      } catch (err) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: String(err) }));
      }
      return;
    }

    // POST /api/rooms/:code/answer (atomic single-team answer submission to avoid race conditions!)
    if (req.method === 'POST' && action === 'answer') {
      try {
        const body = await readBody(req);
        const { teamId, decision } = JSON.parse(body) as {
          teamId: string;
          decision: Record<string, unknown>;
        };
        const record = rooms.get(code);
        if (!record) {
          res.statusCode = 404;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ error: 'Room not found' }));
          return;
        }
        const state = record.state as {
          teams?: Array<{
            id: string;
            decisions: Array<Record<string, unknown>>;
            currentChoice?: Record<string, unknown> | null;
            [k: string]: unknown;
          }>;
          currentChapterIndex?: number;
          updatedAt?: number;
          [k: string]: unknown;
        };

        if (Array.isArray(state.teams)) {
          state.teams = state.teams.map((t) => {
            if (t.id !== teamId) return t;
            const chapterNumber = decision.chapterNumber;
            const filtered = (t.decisions || []).filter(
              (d) => d.chapterNumber !== chapterNumber
            );
            return {
              ...t,
              decisions: [...filtered, decision],
            };
          });
          state.updatedAt = Date.now();
          record.updatedAt = Date.now();
          saveRooms(rooms);
          broadcast(code, state);
        }

        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true, state }));
      } catch (err) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ error: String(err) }));
      }
      return;
    }

    next();
  });
}

export function roomSyncPlugin(): Plugin {
  const rooms = loadRooms();
  const subscribers = new Map<string, Set<ServerResponse>>();

  return {
    name: 'pushkin-room-sync',
    configureServer(server) {
      attachMiddleware(server.middlewares, rooms, subscribers);
    },
    configurePreviewServer(server) {
      attachMiddleware(server.middlewares, rooms, subscribers);
    },
  };
}
