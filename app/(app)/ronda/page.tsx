"use client";
import { useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { useStore } from "@/components/store";
import { Btn, Card, Chip, CopyButton, PageTitle, STATUS_CLS, STATUS_LABEL } from "@/components/ui";
import { enabledStructs, nextPlanned, reelName, roundOf, roundSize, swapsFrom } from "@/lib/engine";

export default function Ronda() {
  const { config, reels, loaded, take } = useStore();
  const next = loaded ? nextPlanned(config, reels) : null;
  const [R, setR] = useState<number | null>(null);
  const [sure, setSure] = useState(false);
  useEffect(() => {
    if (R === null && next) setR(next.round);
  }, [next, R]);

  if (!loaded)
    return (
      <div className="grid h-80 place-items-center text-pizarra">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );

  const cur = R ?? next?.round ?? 0;
  const list = roundOf(config, cur);
  const byKey = new Map(reels.map((r) => [r.key, r]));
  const pending = list.filter((p) => !byKey.has(p.key));
  const doneCount = list.length - pending.length;
  const E = enabledStructs(config);
  const names = list.map((p) => reelName(p.n, p.parts.map((x) => x.c))).join("\n");

  return (
    <>
      <PageTitle
        title={`Ronda ${cur + 1}`}
        sub={`${list[0]?.struct ?? ""} · ${roundSize(config)} reels. Cada uno cambia todos sus clips respecto del anterior, así los que se suben seguidos son distintos.`}
        right={
          <div className="flex items-center gap-2">
            <Btn variant="ghost" onClick={() => setR(Math.max(0, cur - 1))} disabled={cur === 0}>
              <ChevronLeft className="size-4" /> Anterior
            </Btn>
            {next && cur !== next.round && (
              <Btn variant="ghost" onClick={() => setR(next.round)}>Ir a la actual</Btn>
            )}
            <Btn variant="ghost" onClick={() => setR(cur + 1)}>
              Siguiente <ChevronRight className="size-4" />
            </Btn>
          </div>
        }
      />

      <Card className="mb-5">
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-48 flex-1">
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="font-semibold">{doneCount} de {list.length} listos</span>
              <span className="text-pizarra">{Math.round((doneCount / Math.max(1, list.length)) * 100)}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-arena">
              <div className="h-full rounded-full bg-terracota transition-all" style={{ width: `${(doneCount / Math.max(1, list.length)) * 100}%` }} />
            </div>
          </div>
          <CopyButton text={names} label="Copiar los nombres" variant="ghost" />
          <Btn
            variant={sure ? "accent" : "primary"}
            disabled={!pending.length}
            onClick={async () => {
              if (!sure) return setSure(true);
              setSure(false);
              await take(pending, "hecho");
            }}
          >
            <Check className="size-4" /> {sure ? `¿Seguro? Marca ${pending.length}` : "Marcar la ronda como hecha"}
          </Btn>
        </div>
      </Card>

      <div className="space-y-2.5">
        {list.map((p, i) => {
          const r = byKey.get(p.key);
          const sw = swapsFrom(i > 0 ? list[i - 1] : null, p);
                    const nm = reelName(p.n, p.parts.map((x) => x.c));
          const isNext = next?.key === p.key;
          return (
            <div
              key={p.key}
              className={`nb-card grid items-center gap-3 p-4 md:grid-cols-[110px_1fr_auto] ${isNext ? "ring-2 ring-terracota/70" : ""}`}
            >
              <div>
                <div className="text-lg font-bold">Reel{p.n}</div>
                {isNext && <div className="text-xs font-semibold text-terracota">Te toca</div>}
              </div>
              <div>
                <div className="flex flex-wrap gap-1.5">
                  {p.parts.map((x, j) => <Chip key={j} code={x.c} />)}
                </div>
                <div className="mt-1.5 text-xs text-pizarra">
                  {sw ? (
                    <>Reemplazás {sw.map((s) => `${s.from} → ${s.to}`).join(" · ")}</>
                  ) : (
                    <>Desde <b>Plantilla_{p.struct}</b> · texto: “{p.conn}”{p.hook ? ` · gancho: “${p.hook}”` : ""}</>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {r ? (
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_CLS[r.status]}`}>
                    {STATUS_LABEL[r.status]}{r.by ? ` · ${r.by}` : ""}
                  </span>
                ) : (
                  <>
                    <CopyButton text={nm} label="Nombre" variant="ghost" />
                    <Btn variant="primary" className="h-9" onClick={() => take(p, "hecho")}>Listo</Btn>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Card title="Próximas rondas" className="mt-6">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 8 }, (_, i) => cur + 1 + i).map((rr) => (
            <button
              key={rr}
              onClick={() => setR(rr)}
              className="rounded-lg border border-niebla/30 bg-white/60 px-3 py-2 text-left text-sm hover:bg-white"
            >
              <div className="font-semibold">Ronda {rr + 1}</div>
              <div className="text-xs text-pizarra">{E.length ? E[rr % E.length].id : "—"}</div>
            </button>
          ))}
        </div>
      </Card>
    </>
  );
}
