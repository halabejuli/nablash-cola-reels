"use client";
import { useMemo, useState } from "react";
import { RotateCcw, Search } from "lucide-react";
import { useStore } from "@/components/store";
import { Card, Chip, CopyButton, PageTitle, STATUS_CLS, STATUS_LABEL } from "@/components/ui";
import { STRUCTS, Status, enabledStructs, reelName, totalCombos } from "@/lib/engine";

const FILTERS: [string, string][] = [
  ["todos", "Todos"],
  ["haciendo", "Haciéndose"],
  ["hecho", "Hechos"],
  ["publicado", "Publicados"],
  ["salteado", "Salteados"],
];

export default function Historial() {
  const { reels, config, setStatus, undo } = useStore();
  const [f, setF] = useState("todos");
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const qq = q.trim().toUpperCase();
    return reels
      .filter((r) => f === "todos" || r.status === f)
      .filter((r) => !qq || reelName(r.n, r.parts).toUpperCase().split("_").includes(qq) || reelName(r.n, r.parts).toUpperCase().includes(qq))
      .sort((a, b) => b.n - a.n);
  }, [reels, f, q]);

  const csv = useMemo(() => {
    const head = ["reel", "nombre", "estructura", "texto_paso_SE", "texto_gancho", "estado", "quien", "fecha"];
    const lines = [...reels]
      .sort((a, b) => a.n - b.n)
      .map((r) => [`Reel${r.n}`, reelName(r.n, r.parts), r.struct, r.conn, r.hook, STATUS_LABEL[r.status], r.by, new Date(r.updatedAt).toLocaleDateString("es-AR")]);
    return [head, ...lines].map((l) => l.map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
  }, [reels]);

  const per = STRUCTS.map((s) => ({
    id: s.id,
    on: !!config.structs[s.id],
    total: totalCombos(config, s.id),
    done: reels.filter((r) => r.struct === s.id && r.status !== "salteado").length,
  }));
  const total = enabledStructs(config).reduce((a, s) => a + totalCombos(config, s.id), 0);
  const done = reels.filter((r) => r.status !== "salteado").length;

  return (
    <>
      <PageTitle title="Historial" sub="Todo lo que se editó, quién lo hizo y en qué estado está." right={<CopyButton text={csv} label="Copiar como planilla" variant="ghost" />} />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        {[
          ["Reels hechos", done.toLocaleString("es-AR"), "Sin contar salteados"],
          ["Publicados", reels.filter((r) => r.status === "publicado").length.toLocaleString("es-AR"), "Marcalos acá cuando los subas"],
          ["Quedan", (total - done).toLocaleString("es-AR"), `de ${total.toLocaleString("es-AR")} combinaciones`],
        ].map(([l, v, s]) => (
          <Card key={l}>
            <div className="nb-label">{l}</div>
            <div className="mt-1 text-2xl font-bold">{v}</div>
            <div className="text-xs text-pizarra">{s}</div>
          </Card>
        ))}
      </div>

      <Card title="Avance por estructura" className="mb-5">
        <div className="space-y-2.5">
          {per.map((s) => (
            <div key={s.id} className="grid grid-cols-[minmax(0,130px)_1fr_auto] items-center gap-3 text-sm">
              <span className={`font-semibold ${s.on ? "" : "text-niebla"}`}>{s.id}</span>
              <div className="h-2 overflow-hidden rounded-full bg-arena">
                <div className="h-full rounded-full bg-terracota" style={{ width: `${s.total ? Math.max(s.done ? 1 : 0, (s.done / s.total) * 100) : 0}%` }} />
              </div>
              <span className="text-right text-xs whitespace-nowrap text-pizarra">
                {s.done} / {s.total.toLocaleString("es-AR")}
              </span>
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-3 flex flex-wrap items-center gap-2">
        {FILTERS.map(([k, l]) => (
          <button
            key={k}
            onClick={() => setF(k)}
            className={`h-9 rounded-full px-3.5 text-sm font-semibold transition ${f === k ? "bg-petroleo text-crema" : "border border-niebla/30 bg-white/60 hover:bg-white"}`}
          >
            {l} <span className="opacity-60">({k === "todos" ? reels.length : reels.filter((r) => r.status === k).length})</span>
          </button>
        ))}
        <label className="ml-auto flex h-9 items-center gap-2 rounded-full border border-niebla/30 bg-white/60 px-3">
          <Search className="size-4 text-niebla" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar, ej. SE5" className="w-36 bg-transparent text-sm outline-none" />
        </label>
      </div>

      <Card className="p-0!">
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-niebla/20 text-left">
                  {["Reel", "Nombre", "Clips", "Estructura", "Estado", "Quién", "Fecha", ""].map((h) => (
                    <th key={h} className="nb-label px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-niebla/15">
                {rows.map((r) => (
                  <tr key={r.key}>
                    <td className="px-4 py-3 font-bold whitespace-nowrap">Reel{r.n}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold whitespace-nowrap">{reelName(r.n, r.parts)}</span>
                        <CopyButton text={reelName(r.n, r.parts)} label="Copiar" variant="ghost" />
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">{r.parts.map((c) => <Chip key={c} code={c} />)}</div>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-pizarra">{r.struct}</td>
                    <td className="px-4 py-3">
                      <select
                        value={r.status}
                        onChange={(e) => setStatus(r.key, e.target.value as Status)}
                        className={`h-8 rounded-full px-2.5 text-xs font-semibold outline-none ${STATUS_CLS[r.status]}`}
                      >
                        {Object.entries(STATUS_LABEL).map(([k, l]) => (
                          <option key={k} value={k} className="bg-white text-petroleo">{l}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-pizarra">{r.by}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-pizarra">{new Date(r.updatedAt).toLocaleDateString("es-AR")}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => undo(r.key)} title="Deshacer: vuelve a la cola" className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-pizarra hover:bg-arena">
                        <RotateCcw className="size-3.5" /> Deshacer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-pizarra">Todavía no hay reels acá.</p>
        )}
      </Card>
    </>
  );
}
