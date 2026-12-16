import 'server-only';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

/**
 * Orders live in one SQLite file: private/shop.db. Moving to a hosted database later means rewriting this file only.
 * state: waiting → sent, or waiting → rejected. A rejected order can still be approved later (the buyer may write back).
 */
export type State = 'waiting' | 'sent' | 'rejected';
export type Order = {
  id: string; key: string; pack: string; name: string; email: string; utr: string; shot: string;
  state: State; note: string; created: number; decided: number | null;
  linkHash: string | null; linkExpires: number | null; downloads: number; ip: string;
};

export const PRIVATE = join(/* turbopackIgnore: true */ process.cwd(), 'private');
const open = () => {
  mkdirSync(PRIVATE, { recursive: true });
  const db = new DatabaseSync(join(PRIVATE, 'shop.db')); db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 4000;');
  db.exec(`CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, key TEXT NOT NULL, pack TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, utr TEXT NOT NULL DEFAULT '',
    shot TEXT NOT NULL, state TEXT NOT NULL, note TEXT NOT NULL DEFAULT '', created INTEGER NOT NULL, decided INTEGER,
    linkHash TEXT UNIQUE, linkExpires INTEGER, downloads INTEGER NOT NULL DEFAULT 0, ip TEXT NOT NULL DEFAULT '');
    CREATE INDEX IF NOT EXISTS orders_state ON orders(state, created);
    CREATE INDEX IF NOT EXISTS orders_email ON orders(email);`);
  return db;
};
const keep = globalThis as unknown as { shopDb?: DatabaseSync };
const db = () => (keep.shopDb ??= open());
type V = string | number | null;
const one = <T>(sql: string, ...a: V[]) => (db().prepare(sql).get(...a) as T | undefined) ?? null;
const all = <T>(sql: string, ...a: V[]) => db().prepare(sql).all(...a) as T[];
const run = (sql: string, ...a: V[]) => Number(db().prepare(sql).run(...a).changes);

export const orders = {
  get: (id: string) => one<Order>('SELECT * FROM orders WHERE id = ?', id),
  byLink: (hash: string) => one<Order>('SELECT * FROM orders WHERE linkHash = ?', hash),
  find: (id: string, email: string) => one<Order>('SELECT * FROM orders WHERE id = ? AND email = ?', id, email),
  list: (state: State | 'all', limit = 200) => state === 'all'
    ? all<Order>('SELECT * FROM orders ORDER BY created DESC LIMIT ?', limit)
    : all<Order>(`SELECT * FROM orders WHERE state = ? ORDER BY created ${state === 'waiting' ? 'ASC' : 'DESC'} LIMIT ?`, state, limit),
  counts: () => Object.fromEntries(all<{ state: State; n: number }>('SELECT state, COUNT(*) n FROM orders GROUP BY state').map((r) => [r.state, r.n])) as Partial<Record<State, number>>,
  /** Orders the same email sent recently, to stop someone filling the inbox. */
  recentFrom: (email: string, ip: string, since: number) => one<{ n: number }>('SELECT COUNT(*) n FROM orders WHERE (email = ? OR ip = ?) AND created > ?', email, ip, since)?.n ?? 0,
  add: (o: Order) => { run('INSERT INTO orders (id, key, pack, name, email, utr, shot, state, note, created, decided, linkHash, linkExpires, downloads, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', o.id, o.key, o.pack, o.name, o.email, o.utr, o.shot, o.state, o.note, o.created, o.decided, o.linkHash, o.linkExpires, o.downloads, o.ip); },
  approve: (id: string, linkHash: string, linkExpires: number) => run("UPDATE orders SET state = 'sent', note = '', decided = ?, linkHash = ?, linkExpires = ?, downloads = 0 WHERE id = ?", Date.now(), linkHash, linkExpires, id) === 1,
  reject: (id: string, note: string) => run("UPDATE orders SET state = 'rejected', note = ?, decided = ?, linkHash = NULL, linkExpires = NULL WHERE id = ? AND state != 'sent'", note, Date.now(), id) === 1,
  counted: (id: string) => { run('UPDATE orders SET downloads = downloads + 1 WHERE id = ?', id); },
};
