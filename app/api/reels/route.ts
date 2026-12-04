import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { deleteReel, upsertReels } from "@/lib/db";
import type { Reel } from "@/lib/engine";

const STATUSES = ["haciendo", "hecho", "publicado", "salteado"];
const clean = (r: any): Reel | null => {
  if (!r || typeof r.key !== "string" || !/^[A-Z0-9_]{2,120}$/.test(r.key)) return null;
  if (!STATUSES.includes(r.status)) return null;
  return {
    key: r.key,
    n: Math.max(1, Math.floor(Number(r.n) || 1)),
    struct: String(r.struct ?? "").slice(0, 40),
    parts: Array.isArray(r.parts) ? r.parts.map((p: any) => String(p).slice(0, 12)).slice(0, 6) : [],
    conn: String(r.conn ?? "").slice(0, 200),
    hook: String(r.hook ?? "").slice(0, 200),
    status: r.status,
    by: String(r.by ?? "").slice(0, 40),
    round: Math.max(0, Math.floor(Number(r.round) || 0)),
    updatedAt: Date.now(),
  };
};

export async function POST(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const body = await req.json().catch(() => null);
  const list = (Array.isArray(body?.reels) ? body.reels : [body]).map(clean).filter(Boolean) as Reel[];
  if (!list.length) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  try {
    await upsertReels(list);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: "No se pudo guardar", detail: String(e?.message ?? e) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const key = new URL(req.url).searchParams.get("key");
  if (!key) return NextResponse.json({ error: "Falta el reel" }, { status: 400 });
  try {
    await deleteReel(key);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    return NextResponse.json({ error: "No se pudo borrar", detail: String(e?.message ?? e) }, { status: 500 });
  }
}
