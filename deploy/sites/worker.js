// Salvage Rights — the shared table server.
//
// A table is a room: a code, its seats, and the game state every player sees. The state is written by a player's
// device, which runs the game's own rules; this server keeps the room, the seats and the version, and refuses a
// write from a device that is behind. Rooms live in D1 (binding DB), so a table survives a reload on either phone.
//
// The routes are all under /api/table. Everything else is the built app, served from the ASSETS binding.

const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const GAMES = ["classic", "alpha-strike", "mechwarrior-rpg", "succession-wars", "war-packs"];
const DEFAULT_SEATS = 2;
const MAX_SEATS = 11;
const MAX_BODY = 96 * 1024;
const MAX_STATE = 64 * 1024;
const MAX_NAME = 24;
const CODE_TRIES = 6;

// The limits. A code is five characters from 32, so the join limit is what makes guessing useless; the expiry is
// what stops the database filling with tables nobody plays. The same numbers live in
// packages/shared/src/table-limits.ts, which the page reads to say how long a table has left.
const CREATE_LIMIT = 10;
const CREATE_WINDOW = 60 * 60 * 1000;
const JOIN_LIMIT = 30;
const JOIN_WINDOW = 10 * 60 * 1000;
const STATE_LIMIT = 600;
const STATE_WINDOW = 60 * 1000;
const ACTION_LIMIT = 60;
const ACTION_WINDOW = 60 * 1000;
const TABLE_TTL = 14 * 24 * 60 * 60 * 1000;
// A read or write whose code and token name no seat: counted per address, so probing for codes is slow.
const DENY_LIMIT = 30;
const DENY_WINDOW = 10 * 60 * 1000;
const MAX_TABLES = 5000;

const encoder = new TextEncoder();

/** The other site that runs this app: the GitHub Pages copy asks this server for its tables. */
const OTHER_APP_ORIGINS = new Set(["https://salvage-rights-archive.github.io"]);

/**
 * The headers a browser at another origin needs. The app is published twice (FreeBuff Sites and GitHub Pages), so a
 * page on one site may talk to the server on the other. Only these origins are named, and no cookie is used: a seat
 * is proved by its token, so a reply is useless to anyone without it.
 */
function corsHeaders(request) {
  const origin = request.headers.get("Origin");
  if (origin === null) return {};
  const own = new URL(request.url).origin;
  if (origin !== own && !OTHER_APP_ORIGINS.has(origin)) return {};
  return {
    "access-control-allow-origin": origin,
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    "access-control-max-age": "86400",
    vary: "Origin",
  };
}

function json(value, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}
const fail = (error, status = 400) => json({ error }, status);

async function readJson(request) {
  let text;
  try {
    text = await request.text();
  } catch {
    return null;
  }
  if (encoder.encode(text).length > MAX_BODY) return null;
  try {
    const value = JSON.parse(text);
    return value && typeof value === "object" && !Array.isArray(value) ? value : null;
  } catch {
    return null;
  }
}

function makeCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return Array.from(bytes, (byte) => CODE_ALPHABET[byte % CODE_ALPHABET.length]).join("");
}

function makeToken() {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashToken(token) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(token));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

const isCode = (value) => typeof value === "string" && /^[2-9A-HJ-NP-Z]{5}$/.test(value);
const isToken = (value) => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
const isGame = (value) => typeof value === "string" && GAMES.includes(value);

function cleanName(value) {
  if (typeof value !== "string") return null;
  const name = value.trim().replace(/\s+/g, " ");
  return name === "" ? null : name.slice(0, MAX_NAME);
}

function stateTooLarge(state) {
  return encoder.encode(JSON.stringify(state ?? null)).length > MAX_STATE;
}

/** The table as the database holds it, with the stored JSON read back. */
function readRoom(row) {
  return {
    code: row.code,
    game: row.game,
    state: JSON.parse(row.state),
    version: row.version,
    seats: JSON.parse(row.seats),
    updatedAt: row.updated_at,
  };
}

/** A table nobody has touched for the whole time is gone. */
const expired = (updatedAt, now) => now - updatedAt >= TABLE_TTL;

async function deleteRoom(env, code) {
  await env.DB.prepare("DELETE FROM tables WHERE code = ?").bind(code).run();
}

/** What a player may see of a room: never a seat's token hash. */
function publicRoom(room) {
  return {
    code: room.code,
    game: room.game,
    version: room.version,
    state: room.state,
    seats: room.seats.map((seat) => ({ name: seat.name, joined: seat.joined === true })),
    updatedAt: room.updatedAt,
  };
}

const seatOf = (seats, hash) => seats.findIndex((seat) => seat.joined && seat.tokenHash === hash);

let schema;
/** The one table the server keeps, made on first use. */
function ensureSchema(env) {
  schema ??= env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS tables (
       code TEXT PRIMARY KEY,
       game TEXT NOT NULL,
       state TEXT NOT NULL,
       version INTEGER NOT NULL,
       seats TEXT NOT NULL,
       created_at INTEGER NOT NULL,
       updated_at INTEGER NOT NULL
     )`,
  )
    .run()
    .then(() =>
      env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS limits (
           key TEXT PRIMARY KEY,
           count INTEGER NOT NULL,
           reset_at INTEGER NOT NULL
         )`,
      ).run(),
    )
    // The purge finds stale counters by their window's end, so it reads an index rather than the whole table.
    .then(() => env.DB.prepare("CREATE INDEX IF NOT EXISTS limits_reset_at ON limits (reset_at)").run())
    .catch((error) => {
      schema = undefined;
      throw error;
    });
  return schema;
}

/** The address a request came from, hashed: a counter needs to tell callers apart, not to know who they are. */
async function addressOf(request) {
  const ip = request.headers.get("CF-Connecting-IP") ?? request.headers.get("X-Forwarded-For") ?? "unknown";
  return (await hashToken(ip)).slice(0, 16);
}

/** The most stale counters one fresh window sweeps away, so the sweep stays a small, bounded write. */
const PURGE_BATCH = 50;

/**
 * Deletes up to PURGE_BATCH counters whose window has gone. It runs only when `spend` opens a fresh window (a write
 * already), not on every tick, so the counters cannot pile up between room creations and a busy caller pays nothing.
 */
async function purgeLimits(env, now) {
  await env.DB.prepare("DELETE FROM limits WHERE key IN (SELECT key FROM limits WHERE reset_at < ? LIMIT ?)").bind(now, PURGE_BATCH).run();
}

/** One tick of a counter. False when the caller has used up its window. */
async function spend(env, key, limit, windowMs) {
  const now = Date.now();
  const row = await env.DB.prepare("SELECT count, reset_at FROM limits WHERE key = ?").bind(key).first();
  if (row === null || row.reset_at <= now) {
    await env.DB.prepare(
      "INSERT INTO limits (key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT(key) DO UPDATE SET count = 1, reset_at = excluded.reset_at",
    )
      .bind(key, now + windowMs)
      .run();
    await purgeLimits(env, now);
    return true;
  }
  if (row.count >= limit) return false;
  await env.DB.prepare("UPDATE limits SET count = count + 1 WHERE key = ?").bind(key).run();
  return true;
}

/** Drops tables nobody has touched for the whole time, and counters whose window has gone. */
async function cleanup(env, now) {
  await env.DB.prepare("DELETE FROM tables WHERE updated_at < ?").bind(now - TABLE_TTL).run();
  await env.DB.prepare("DELETE FROM limits WHERE reset_at < ?").bind(now).run();
}

/**
 * The answer to a read or write whose code and token name no seat. It is the same whether the room exists or not,
 * so a stranger learns nothing about which codes are live, and it is counted against the caller's address, not
 * against the room: a room's own counters are spent only by its seats.
 */
async function refuse(env, request) {
  if (!(await spend(env, `deny:${await addressOf(request)}`, DENY_LIMIT, DENY_WINDOW))) {
    return fail("Too many refused requests from this address. Wait ten minutes.", 429);
  }
  return fail("This device is not at that table.", 403);
}

async function roomRow(env, code) {
  return (await env.DB.prepare("SELECT * FROM tables WHERE code = ?").bind(code).first()) ?? null;
}

/**
 * Does `after` carry on the war pack in `before`? The server does not run the rules, but a move never changes the pack
 * or the seats, never rewinds the turn and never loses the history. This keeps a reset with the player who started the
 * table: without it, any seat could send a fresh game as a move.
 */
function continuesWarPack(before, after) {
  const newest = before.log?.[0];
  return (
    typeof after === "object" &&
    after !== null &&
    after.packId === before.packId &&
    (after.turn === before.turn || after.turn > before.turn) &&
    JSON.stringify(after.seats) === JSON.stringify(before.seats) &&
    (newest === undefined || (Array.isArray(after.log) && after.log.slice(1, 6).includes(newest)))
  );
}

/** A write that only lands on the version the player read. returns true when it landed. */
async function writeState(env, code, version, state) {
  const result = await env.DB.prepare("UPDATE tables SET state = ?, version = version + 1, updated_at = ? WHERE code = ? AND version = ?")
    .bind(JSON.stringify(state), Date.now(), code, version)
    .run();
  return (result.meta?.changes ?? 0) === 1;
}

async function createTable(env, request) {
  const body = await readJson(request);
  if (!body) return fail("Send the table as JSON.");
  if (!isGame(body.game)) return fail("That game cannot have a table.");
  const name = cleanName(body.name);
  if (!name) return fail("Give the player a name.");
  if (body.state === undefined || stateTooLarge(body.state)) return fail("The table is missing, or too large.");

  await ensureSchema(env);
  const started = Date.now();
  await cleanup(env, started);
  const held = (await env.DB.prepare("SELECT COUNT(*) AS n FROM tables").first())?.n ?? 0;
  if (held >= MAX_TABLES) return fail("The tables are full just now. Try again later.", 503);
  if (!(await spend(env, `create:${await addressOf(request)}`, CREATE_LIMIT, CREATE_WINDOW))) {
    return fail("Too many new tables from this address. Try again in an hour.", 429);
  }
  // A game says how many people it seats. The war packs seat one player for each side a pack plays, up to eleven;
  // the other games ask for the usual two.
  const seatCount = body.game === "war-packs" && Number.isInteger(body.seats)
    ? Math.min(MAX_SEATS, Math.max(DEFAULT_SEATS, body.seats))
    : DEFAULT_SEATS;
  for (let attempt = 0; attempt < CODE_TRIES; attempt += 1) {
    const code = makeCode();
    const token = makeToken();
    const tokenHash = await hashToken(token);
    const seats = Array.from({ length: seatCount }, (_, index) => (index === 0
      ? { name, tokenHash, joined: true }
      : { name: "", tokenHash: "", joined: false }));
    const now = Date.now();
    try {
      await env.DB.prepare("INSERT INTO tables (code, game, state, version, seats, created_at, updated_at) VALUES (?, ?, ?, 1, ?, ?, ?)")
        .bind(code, body.game, JSON.stringify(body.state), JSON.stringify(seats), now, now)
        .run();
      return json({ code, seat: 0, token });
    } catch {
      // The code was taken by another table; try another one.
    }
  }
  return fail("Could not make a room just now. Try again.", 503);
}

async function joinTable(env, request) {
  const body = await readJson(request);
  if (!body) return fail("Send the room as JSON.");
  if (!isCode(body.code)) return fail("That is not a room code.");
  const name = cleanName(body.name);
  if (!name) return fail("Give the player a name.");

  await ensureSchema(env);
  // Every attempt counts, right or wrong, so a stranger cannot walk the space of codes.
  if (!(await spend(env, `join:${await addressOf(request)}`, JOIN_LIMIT, JOIN_WINDOW))) {
    return fail("Too many join attempts from this address. Wait ten minutes.", 429);
  }
  const row = await roomRow(env, body.code);
  if (!row) return fail("No room has that code.", 404);
  if (expired(row.updated_at, Date.now())) {
    await deleteRoom(env, body.code);
    return fail("This table has expired. Start a new one.", 410);
  }
  const room = readRoom(row);
  const seat = room.seats.findIndex((entry) => !entry.joined);
  if (seat === -1) return fail("All seats at this table are taken.", 409);

  const token = makeToken();
  room.seats[seat] = { name, tokenHash: await hashToken(token), joined: true };
  // The write lands only on the seats this join read. A join does not move the version, so two joins at the same
  // moment would both pass a version guard, and the later one would take the earlier one's seat.
  const result = await env.DB.prepare("UPDATE tables SET seats = ?, updated_at = ? WHERE code = ? AND seats = ?")
    .bind(JSON.stringify(room.seats), Date.now(), room.code, row.seats)
    .run();
  if ((result.meta?.changes ?? 0) !== 1) return fail("Someone joined at the same moment. Try again.", 409);
  return json({ code: room.code, seat, token, game: room.game, state: room.state, version: room.version });
}

async function readTable(env, request, url) {
  const code = url.searchParams.get("code");
  const token = url.searchParams.get("token");
  if (!isCode(code)) return fail("That is not a room code.");
  if (!isToken(token)) return fail("This device is not at a table.", 403);

  await ensureSchema(env);
  // The seat is proved first: only a seat spends the room's read counter.
  const row = await roomRow(env, code);
  if (!row) return refuse(env, request);
  const room = readRoom(row);
  const seat = seatOf(room.seats, await hashToken(token));
  if (seat === -1) return refuse(env, request);
  if (expired(row.updated_at, Date.now())) {
    await deleteRoom(env, code);
    return fail("This table has expired. Start a new one.", 410);
  }
  if (!(await spend(env, `state:${code}`, STATE_LIMIT, STATE_WINDOW))) {
    return fail("This table is being read too often. Wait a moment.", 429);
  }
  return json({ ...publicRoom(room), seat });
}

async function act(env, request, kind) {
  const body = await readJson(request);
  if (!body) return fail("Send the action as JSON.");
  if (!isCode(body.code)) return fail("That is not a room code.");
  if (!isToken(body.token)) return fail("This device is not at a table.", 403);
  if (!Number.isInteger(body.version) || body.version < 1) return fail("Say which version of the table you read.");
  if (body.state === undefined || stateTooLarge(body.state)) return fail("The table is missing, or too large.");

  await ensureSchema(env);
  // The seat is proved first: only a seat spends the room's write counter.
  const row = await roomRow(env, body.code);
  if (!row) return refuse(env, request);
  const room = readRoom(row);
  const seat = seatOf(room.seats, await hashToken(body.token));
  if (seat === -1) return refuse(env, request);
  if (expired(row.updated_at, Date.now())) {
    await deleteRoom(env, body.code);
    return fail("This table has expired. Start a new one.", 410);
  }
  // A war pack may hold eleven people; only the player who started it may wipe their game.
  if (kind === "reset" && room.game === "war-packs" && seat !== 0) {
    return fail("Only the player who started the table can reset it.", 403);
  }
  if (!(await spend(env, `action:${body.code}`, ACTION_LIMIT, ACTION_WINDOW))) {
    return fail("This table has moved too often this minute. Wait a moment.", 429);
  }
  if (kind === "action") {
    const action = body.action;
    if (!action || typeof action !== "object" || typeof action.id !== "string") return fail("That action has no id.");
    if (action.seat !== seat) return fail("That is not your seat.", 403);
    if (action.target !== undefined && typeof action.target !== "string") return fail("That action has a bad target.");
    if (action.value !== undefined && !Number.isFinite(action.value)) return fail("That action has a bad number.");
  }
  if (body.version !== room.version) {
    return json({ error: "Another player moved first. The table has been brought up to date.", room: publicRoom(room), seat }, 409);
  }
  let state = body.state;
  if (room.game === "war-packs") {
    // A join writes the seats' names and nothing else, so the server takes them from the seats it holds.
    if (kind === "name") state = { ...room.state, seats: room.seats.map((entry) => entry.name) };
    if (kind === "action" && !continuesWarPack(room.state, state)) return fail("That move does not follow from this table.", 403);
  }
  if (!(await writeState(env, room.code, room.version, state))) {
    const fresh = await roomRow(env, room.code);
    return json(
      { error: "Another player moved first. The table has been brought up to date.", room: fresh ? publicRoom(readRoom(fresh)) : null, seat },
      409,
    );
  }
  return json({ version: room.version + 1 });
}

/** Is this server awake and is its database there? A page asks before it sends anyone to this site. */
async function health(env) {
  try {
    await env.DB.prepare("SELECT 1 AS ok").first();
    return json({ ok: true, tables: true });
  } catch {
    return json({ ok: false, tables: false }, 503);
  }
}

function assets(request, env) {
  return env.ASSETS.fetch(request);
}

/** Every table route, so one place adds the cross-origin headers. */
async function api(request, env, url) {
  if (url.pathname === "/api/table/health" && request.method === "GET") return health(env);
  if (url.pathname === "/api/table/new" && request.method === "POST") return createTable(env, request);
  if (url.pathname === "/api/table/join" && request.method === "POST") return joinTable(env, request);
  if (url.pathname === "/api/table/state" && request.method === "GET") return readTable(env, request, url);
  if (url.pathname === "/api/table/action" && request.method === "POST") return act(env, request, "action");
  if (url.pathname === "/api/table/reset" && request.method === "POST") return act(env, request, "reset");
  // A seat's name is written into the table the same way a move is: checked against the version the device read,
  // so a join that arrives after play has started cannot wipe a move.
  if (url.pathname === "/api/table/name" && request.method === "POST") return act(env, request, "name");
  return fail("There is no such address.", 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      const cors = corsHeaders(request);
      if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
      const answer = await api(request, env, url);
      const response = new Response(answer.body, answer);
      for (const [name, value] of Object.entries(cors)) response.headers.set(name, value);
      return response;
    }

    // The app decides its own pages, so a navigation to an unknown path gets the app shell, and a deep link works.
    const response = await assets(request, env);
    const wantsPage = request.method === "GET" && (request.headers.get("accept") ?? "").includes("text/html");
    if (response.status === 404 && wantsPage) return env.ASSETS.fetch(new Request(new URL("/index.html", request.url), request));
    return response;
  },

  /** A Cron Trigger, if the deployment adds one ("triggers": { "crons": [...] }), sweeps old tables and counters. */
  async scheduled(_controller, env) {
    await ensureSchema(env);
    await cleanup(env, Date.now());
  },
};
