import { NextResponse } from "next/server";
import { isAuthed } from "@/lib/auth";
import { getState } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthed())) return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  try {
    return NextResponse.json(await getState());
  } catch (e: any) {
    return NextResponse.json({ error: "No se pudo leer la base de datos", detail: String(e?.message ?? e) }, { status: 500 });
  }
}
