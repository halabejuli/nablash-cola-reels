import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { saveConfig } from "@/lib/db";

export async function PUT(req: Request) {
  if (!(await isAuthed())) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  try {
    return NextResponse.json({ config: await saveConfig(body) });
  } catch (e: any) {
    return NextResponse.json({ error: "No se pudo guardar", detail: String(e?.message ?? e) }, { status: 500 });
  }
}
