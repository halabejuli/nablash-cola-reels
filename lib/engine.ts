// Motor de la cola: arma las rondas y decide qué reel toca editar.
export type Group = "SF" | "G" | "SE" | "CTA";
export type Part = { c: string; d: string };
export type Status = "haciendo" | "hecho" | "publicado" | "salteado";

export type Config = {
  parts: Record<Group, Part[]>;
  conn: string[];
  hooks: string[];
  structs: Record<string, boolean>;
  dur: Record<Group, number>;
};

export type Reel = {
  key: string;
  n: number;
  struct: string;
  parts: string[];
  conn: string;
  hook: string;
  status: Status;
  by: string;
  round: number;
  updatedAt: number;
};

export type Planned = {
  index: number;
  n: number;
  key: string;
  struct: string;
  round: number; // ronda global (empieza en 0)
  k: number; // posición dentro de la ronda
  parts: Part[];
  conn: string;
  hook: string;
};

export const GROUPS: Group[] = ["SF", "G", "SE", "CTA"];
export const LABEL: Record<Group, string> = {
  SF: "Sacacorchos fallido",
  G: "Gancho",
  SE: "Sacacorchos eléctrico",
  CTA: "Cierre",
};

// El orden de esta lista es el orden en que rotan las rondas.
export const STRUCTS: { id: string; k: Group[] }[] = [
  { id: "SF_G_SE_CTA", k: ["SF", "G", "SE", "CTA"] },
  { id: "G_SE_CTA", k: ["G", "SE", "CTA"] },
  { id: "SF_SE_CTA", k: ["SF", "SE", "CTA"] },
  { id: "SF_G_SE", k: ["SF", "G", "SE"] },
  { id: "G_SE", k: ["G", "SE"] },
  { id: "SF_SE", k: ["SF", "SE"] },
];
export const structOf = (id: string) => STRUCTS.find((s) => s.id === id);

const mk = (g: Group, n: number, d = (_i: number) => ""): Part[] =>
  Array.from({ length: n }, (_, i) => ({ c: g + (i + 1), d: d(i) }));

export const DEFAULT_CONFIG: Config = {
  parts: {
    SF: mk("SF", 15),
    G: mk("G", 14, (i) => (i >= 11 ? "Plano detalle" : "")),
    SE: mk("SE", 12),
    CTA: mk("CTA", 3),
  },
  conn: ["Hasta que encontré esto", "La solución:", "Y ahí probé esto", "Esto me lo cambió todo", "Mirá la diferencia"],
  hooks: ["¿Te pasa esto?", "Nadie te avisa de esto", "El error que cometemos todos"],
  structs: Object.fromEntries(STRUCTS.map((s) => [s.id, true])),
  dur: { SF: 4, G: 2, SE: 6, CTA: 3 },
};

export function normalizeConfig(c: any): Config {
  const base = JSON.parse(JSON.stringify(DEFAULT_CONFIG)) as Config;
  if (!c || typeof c !== "object") return base;
  const parts = {} as Record<Group, Part[]>;
  for (const g of GROUPS) {
    const list = Array.isArray(c.parts?.[g]) ? c.parts[g] : base.parts[g];
    parts[g] = list.map((p: any) => ({ c: String(p.c), d: String(p.d ?? "") }));
  }
  const structs: Record<string, boolean> = {};
  for (const s of STRUCTS) structs[s.id] = c.structs && s.id in c.structs ? !!c.structs[s.id] : true;
  const dur = {} as Record<Group, number>;
  for (const g of GROUPS) dur[g] = Number(c.dur?.[g]) > 0 ? Number(c.dur[g]) : base.dur[g];
  return {
    parts,
    conn: Array.isArray(c.conn) ? c.conn.map(String).filter(Boolean) : base.conn,
    hooks: Array.isArray(c.hooks) ? c.hooks.map(String).filter(Boolean) : base.hooks,
    structs,
    dur,
  };
}

export const reelName = (n: number, codes: string[]) => `Reel${n}_${codes.join("_")}`;
export const templateName = (struct: string) => `Plantilla_${struct}`;
export const groupOf = (code: string): Group | undefined =>
  (String(code).match(/^(SF|SE|CTA|G)/)?.[1] as Group) || undefined;

export const enabledStructs = (cfg: Config) => STRUCTS.filter((s) => cfg.structs[s.id]);
export const roundSize = (cfg: Config) => Math.max(1, cfg.parts.SE.length);

export function totalCombos(cfg: Config, id: string) {
  const s = structOf(id);
  return s ? s.k.reduce((a, g) => a * cfg.parts[g].length, 1) : 0;
}

/** Orden de las rondas: rota entre estructuras y saltea las que ya se completaron. */
const scheduleCache = new Map<string, { struct: string; r: number }[]>();
export function schedule(cfg: Config) {
  const sig = JSON.stringify([cfg.structs, ...GROUPS.map((g) => cfg.parts[g].length)]);
  const hit = scheduleCache.get(sig);
  if (hit) return hit;
  const E = enabledStructs(cfg);
  const size = roundSize(cfg);
  const left = E.map((s) => Math.ceil(totalCombos(cfg, s.id) / size));
  const used = E.map(() => 0);
  const out: { struct: string; r: number }[] = [];
  let i = 0;
  while (left.some((n, j) => used[j] < n)) {
    const j = i % E.length;
    if (used[j] < left[j]) out.push({ struct: E[j].id, r: used[j]++ });
    i++;
  }
  if (scheduleCache.size > 20) scheduleCache.clear();
  scheduleCache.set(sig, out);
  return out;
}

/** Reel en la posición `index` de la secuencia completa. */
export function plannedAt(cfg: Config, index: number): Planned | null {
  if (!enabledStructs(cfg).length || GROUPS.some((g) => cfg.parts[g].length === 0)) return null;
  const size = roundSize(cfg);
  const R = Math.floor(index / size);
  const k = index % size;
  const sched = schedule(cfg);
  if (R >= sched.length) return null;
  const { struct, r } = sched[R];
  const s = structOf(struct)!;
  // Cada ronda usa los 12 SE una vez; los otros grupos se corren un lugar por ronda
  // (como un odómetro), así se cubren todas las combinaciones sin repetir.
  const pick = { SE: k % cfg.parts.SE.length } as Record<Group, number>;
  let rest = r;
  for (const g of s.k.filter((g) => g !== "SE")) {
    const n = cfg.parts[g].length;
    pick[g] = (k + (rest % n)) % n;
    rest = Math.floor(rest / n);
  }
  const parts = s.k.map((g) => cfg.parts[g][pick[g]]);
  const conn = cfg.conn.length ? cfg.conn[R % cfg.conn.length] : "";
  const hook = !s.k.includes("G") && cfg.hooks.length ? cfg.hooks[R % cfg.hooks.length] : "";
  const codes = parts.map((p) => p.c);
  return { index, n: index + 1, key: codes.join("_"), struct, round: R, k, parts, conn, hook };
}

/** Todos los reels de la ronda R. */
export function roundOf(cfg: Config, R: number): Planned[] {
  const size = roundSize(cfg);
  const out: Planned[] = [];
  for (let k = 0; k < size; k++) {
    const p = plannedAt(cfg, R * size + k);
    if (p) out.push(p);
  }
  return out;
}

/** Primer reel de la secuencia que todavía nadie tomó. */
export function nextPlanned(cfg: Config, reels: Reel[]): Planned | null {
  const taken = new Set(reels.map((r) => r.key));
  const cap = schedule(cfg).length * roundSize(cfg);
  for (let i = 0; i < cap; i++) {
    const p = plannedAt(cfg, i);
    if (!p) return null;
    if (!taken.has(p.key)) return p;
  }
  return null;
}

export type Swap = { pos: number; group: Group; from: string; to: string };
/** Qué hay que reemplazar respecto del reel anterior de la misma ronda. */
export function swapsFrom(prev: { parts: { c: string }[] } | null, cur: Planned): Swap[] | null {
  if (!prev) return null;
  return cur.parts
    .map((p, pos) => ({ pos, group: groupOf(p.c)!, from: prev.parts[pos]?.c, to: p.c }))
    .filter((s) => s.from !== s.to);
}
