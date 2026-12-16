import 'server-only';
import { join } from 'node:path';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

/**
 * Orders live in a Neon Postgres database (DATABASE_URL, added by the Vercel Neon integration).
 * state: waiting → sent, or waiting → rejected. A rejected order can still be approved later (the buyer may write back).
 */
export type State = 'waiting' | 'sent' | 'rejected';
export type Order = {
  id: string; key: string; pack: string; name: string; email: string; utr: string; shot: string;
  state: State; note: string; created: number; decided: number | null;
  linkHash: string | null; linkExpires: number | null; downloads: number; ip: string;
};

/** Local folder for things that never go to the cloud (the email outbox during development). */
export const PRIVATE = join(/* turbopackIgnore: true */ process.cwd(), 'private');

let client: NeonQueryFunction<false, false> | null = null, ready: Promise<unknown> | null = null;
/** Connects on first use, so `next build` works before the database exists, and creates the table once per server. */
async function sql() {
  if (!client) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set. Run `vercel env pull .env.local`.');
    client = neon(process.env.DATABASE_URL);
  }
  const c = client;
  ready ??= (async () => {
    await c`CREATE TABLE IF NOT EXISTS orders (
      id text PRIMARY KEY, key text NOT NULL, pack text NOT NULL, name text NOT NULL, email text NOT NULL, utr text NOT NULL DEFAULT '',
      shot text NOT NULL, state text NOT NULL, note text NOT NULL DEFAULT '', created bigint NOT NULL, decided bigint,
      link_hash text UNIQUE, link_expires bigint, downloads integer NOT NULL DEFAULT 0, ip text NOT NULL DEFAULT '')`;
    await c`CREATE INDEX IF NOT EXISTS orders_state ON orders (state, created)`;
    await c`CREATE INDEX IF NOT EXISTS orders_email ON orders (email)`;
  })().catch((e) => { ready = null; throw e; });
  await ready; return c;
}

type Row = Record<string, unknown>;
const num = (v: unknown) => (v === null || v === undefined ? null : Number(v));
const toOrder = (r: Row): Order => ({
  id: String(r.id), key: String(r.key), pack: String(r.pack), name: String(r.name), email: String(r.email), utr: String(r.utr), shot: String(r.shot),
  state: r.state as State, note: String(r.note), created: Number(r.created), decided: num(r.decided),
  linkHash: (r.link_hash as string | null) ?? null, linkExpires: num(r.link_expires), downloads: Number(r.downloads), ip: String(r.ip),
});
const first = (rows: Row[]) => (rows[0] ? toOrder(rows[0]) : null);

export const orders = {
  get: async (id: string) => { const q = await sql(); return first(await q`SELECT * FROM orders WHERE id = ${id}`); },
  byLink: async (hash: string) => { const q = await sql(); return first(await q`SELECT * FROM orders WHERE link_hash = ${hash}`); },
  find: async (id: string, email: string) => { const q = await sql(); return first(await q`SELECT * FROM orders WHERE id = ${id} AND email = ${email}`); },
  list: async (state: State | 'all', limit = 200) => {
    const q = await sql();
    const rows = state === 'all' ? await q`SELECT * FROM orders ORDER BY created DESC LIMIT ${limit}`
      : state === 'waiting' ? await q`SELECT * FROM orders WHERE state = 'waiting' ORDER BY created ASC LIMIT ${limit}`
      : await q`SELECT * FROM orders WHERE state = ${state} ORDER BY created DESC LIMIT ${limit}`;
    return rows.map(toOrder);
  },
  counts: async () => {
    const q = await sql(), rows = await q`SELECT state, COUNT(*)::int AS n FROM orders GROUP BY state`;
    return Object.fromEntries(rows.map((r) => [r.state, Number(r.n)])) as Partial<Record<State, number>>;
  },
  /** Orders from the same email or connection recently, to stop someone filling the queue. */
  recentFrom: async (email: string, ip: string, since: number) => {
    const q = await sql(), rows = await q`SELECT COUNT(*)::int AS n FROM orders WHERE (email = ${email} OR ip = ${ip}) AND created > ${since}`;
    return Number(rows[0]?.n ?? 0);
  },
  add: async (o: Order) => {
    const q = await sql();
    await q`INSERT INTO orders (id, key, pack, name, email, utr, shot, state, note, created, decided, link_hash, link_expires, downloads, ip)
      VALUES (${o.id}, ${o.key}, ${o.pack}, ${o.name}, ${o.email}, ${o.utr}, ${o.shot}, ${o.state}, ${o.note}, ${o.created}, ${o.decided}, ${o.linkHash}, ${o.linkExpires}, ${o.downloads}, ${o.ip})`;
  },
  approve: async (id: string, linkHash: string, linkExpires: number) => {
    const q = await sql();
    return (await q`UPDATE orders SET state = 'sent', note = '', decided = ${Date.now()}, link_hash = ${linkHash}, link_expires = ${linkExpires}, downloads = 0 WHERE id = ${id} RETURNING id`).length === 1;
  },
  reject: async (id: string, note: string) => {
    const q = await sql();
    return (await q`UPDATE orders SET state = 'rejected', note = ${note}, decided = ${Date.now()}, link_hash = NULL, link_expires = NULL WHERE id = ${id} AND state != 'sent' RETURNING id`).length === 1;
  },
  /** Counts a download only while uses are left, in one step, so two clicks at once can't go over the limit. */
  useDownload: async (id: string, max: number) => {
    const q = await sql();
    return (await q`UPDATE orders SET downloads = downloads + 1 WHERE id = ${id} AND downloads < ${max} RETURNING id`).length === 1;
  },
};
