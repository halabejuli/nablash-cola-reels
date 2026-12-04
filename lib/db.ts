import "server-only";
import { neon } from "@neondatabase/serverless";
import { Config, DEFAULT_CONFIG, Reel, normalizeConfig } from "./engine";

// Con DATABASE_URL usa Postgres (Neon). Sin ella (desarrollo local) guarda en memoria.
const url = process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.STORAGE_URL;
const sql = url ? neon(url) : null;

type Mem = { config: Config; reels: Map<string, Reel> };
const g = globalThis as unknown as { __nrMem?: Mem; __nrSchema?: Promise<void> };
const mem: Mem = (g.__nrMem ??= { config: normalizeConfig(DEFAULT_CONFIG), reels: new Map() });

function ensureSchema() {
  if (!sql) return Promise.resolve();
  return (g.__nrSchema ??= (async () => {
    await sql`create table if not exists nr_config (id int primary key, data jsonb not null, updated_at timestamptz not null default now())`;
    await sql`create table if not exists nr_reels (
      key text primary key,
      n int not null,
      struct text not null,
      parts text[] not null,
      conn text not null default '',
      hook text not null default '',
      status text not null,
      by_name text not null default '',
      round int not null default 0,
      updated_at timestamptz not null default now()
    )`;
  })().catch((e) => {
    g.__nrSchema = undefined;
    throw e;
  }));
}

const toReel = (r: any): Reel => ({
  key: r.key,
  n: Number(r.n),
  struct: r.struct,
  parts: r.parts,
  conn: r.conn,
  hook: r.hook,
  status: r.status,
  by: r.by_name,
  round: Number(r.round),
  updatedAt: new Date(r.updated_at).getTime(),
});

export async function getState(): Promise<{ config: Config; reels: Reel[] }> {
  if (!sql) return { config: mem.config, reels: [...mem.reels.values()] };
  await ensureSchema();
  const [cfg, rows] = await Promise.all([
    sql`select data from nr_config where id = 1`,
    sql`select * from nr_reels order by n asc`,
  ]);
  return { config: normalizeConfig(cfg[0]?.data), reels: rows.map(toReel) };
}

export async function saveConfig(config: Config) {
  const c = normalizeConfig(config);
  if (!sql) {
    mem.config = c;
    return c;
  }
  await ensureSchema();
  await sql`insert into nr_config (id, data, updated_at) values (1, ${JSON.stringify(c)}::jsonb, now())
    on conflict (id) do update set data = excluded.data, updated_at = now()`;
  return c;
}

export async function upsertReels(list: Reel[]) {
  if (!sql) {
    for (const r of list) mem.reels.set(r.key, { ...r, updatedAt: Date.now() });
    return;
  }
  await ensureSchema();
  for (const r of list) {
    await sql`insert into nr_reels (key, n, struct, parts, conn, hook, status, by_name, round, updated_at)
      values (${r.key}, ${r.n}, ${r.struct}, ${r.parts}, ${r.conn}, ${r.hook}, ${r.status}, ${r.by}, ${r.round}, now())
      on conflict (key) do update set n = excluded.n, struct = excluded.struct, parts = excluded.parts, conn = excluded.conn,
        hook = excluded.hook, status = excluded.status, by_name = excluded.by_name, round = excluded.round, updated_at = now()`;
  }
}

export async function deleteReel(key: string) {
  if (!sql) {
    mem.reels.delete(key);
    return;
  }
  await ensureSchema();
  await sql`delete from nr_reels where key = ${key}`;
}
