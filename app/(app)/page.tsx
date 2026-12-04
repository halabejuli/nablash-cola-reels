"use client";
import Link from "next/link";
import { ArrowRight, Check, Loader2, Play, SkipForward } from "lucide-react";
import { useStore } from "@/components/store";
import { Btn, Card, Chip, CopyButton, PageTitle } from "@/components/ui";
import { Timeline } from "@/components/timeline";
import {
  LABEL,
  enabledStructs,
  nextPlanned,
  plannedAt,
  reelName,
  roundSize,
  structOf,
  swapsFrom,
  templateName,
  totalCombos,
} from "@/lib/engine";

export default function Ahora() {
  const { config, reels, loaded, take, setStatus, undo } = useStore();
  const p = loaded ? nextPlanned(config, reels) : null;
  const size = roundSize(config);
  const prev = p && p.k > 0 ? plannedAt(config, p.index - 1) : null;
  const swaps = p ? swapsFrom(prev, p) : null;
  const changed = new Set((swaps ?? []).map((s) => s.pos));
  const name = p ? reelName(p.n, p.parts.map((x) => x.c)) : "";
  const doing = reels.filter((r) => r.status === "haciendo").sort((a, b) => a.n - b.n);
  const total = enabledStructs(config).reduce((a, s) => a + totalCombos(config, s.id), 0);
  const done = reels.filter((r) => r.status !== "salteado").length;

  if (!loaded)
    return (
      <div className="grid h-80 place-items-center text-pizarra">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );

  return (
    <>
      <PageTitle
        title="Ahora"
        sub="El próximo reel que te toca editar, con lo que tenés que cambiar en Premiere."
        right={
          <div className="flex gap-6 text-right">
            <div>
              <div className="nb-label">Hechos</div>
              <div className="text-xl font-bold">{done.toLocaleString("es-AR")}</div>
            </div>
            <div>
              <div className="nb-label">Posibles</div>
              <div className="text-xl font-bold">{total.toLocaleString("es-AR")}</div>
            </div>
          </div>
        }
      />

      {!p ? (
        <Card>
          <p className="py-10 text-center text-pizarra">
            No hay reels para editar. Revisá que tengas estructuras prendidas y clips cargados en{" "}
            <Link href="/clips" className="font-semibold underline">Clips y textos</Link>.
          </p>
        </Card>
      ) : (
        <>
          <section className="nb-hero rounded-2xl p-5 text-crema shadow-xl md:p-8">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs font-semibold tracking-wide text-crema/60 uppercase">Te toca</div>
                <div className="text-5xl leading-none font-extrabold tracking-tight md:text-6xl">Reel{p.n}</div>
              </div>
              <div className="text-right text-sm text-crema/80">
                <div className="font-semibold text-crema">{p.struct}</div>
                <div>
                  Ronda {p.round + 1} · reel {p.k + 1} de {size}
                </div>
              </div>
            </div>

            <div
              className="grid grid-cols-2 gap-3 gap-y-5 md:[grid-template-columns:repeat(var(--n),minmax(0,1fr))] md:gap-4"
              style={{ ["--n" as any]: p.parts.length }}
            >
              {p.parts.map((part, i) => {
                const g = structOf(p.struct)!.k[i];
                const sw = swaps?.find((s) => s.pos === i);
                return (
                  <div key={i} className={`g-${g} film relative flex min-h-36 flex-col justify-between rounded-xl px-3 pt-7 pb-5 md:min-h-44 md:px-4`}>
                    {sw && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-crema px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-terracota shadow">
                        antes {sw.from}
                      </span>
                    )}
                    <div className="truncate text-[11px] font-semibold opacity-80 md:text-xs">{LABEL[g]}</div>
                    <div className="text-3xl leading-none font-extrabold md:text-5xl">{part.c}</div>
                    <div className="truncate text-xs opacity-80">{part.d || " "}</div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-crema/15 pt-5">
              <div className="flex min-w-0 flex-[1_1_280px] items-center gap-2 rounded-xl bg-black/20 py-1.5 pr-1.5 pl-4">
                <span className="min-w-0 flex-1 truncate font-semibold">{name}</span>
                <CopyButton text={name} label="Copiar nombre" variant="dark" />
              </div>
              <Btn variant="accent" onClick={() => take(p, "hecho")} className="h-11 px-5">
                <Check className="size-4" /> Listo, ya lo hice
              </Btn>
              <Btn variant="darkGhost" onClick={() => take(p, "haciendo")}>
                <Play className="size-4" /> Lo estoy haciendo
              </Btn>
              <Btn variant="darkGhost" onClick={() => take(p, "salteado")}>
                <SkipForward className="size-4" /> Saltear
              </Btn>
            </div>
          </section>

          <div className="mt-5 grid gap-5 lg:grid-cols-2">
            <Card title="Qué hacés en Premiere">
              <ol className="space-y-4">
                {(swaps
                  ? [
                      <>
                        Duplicá <b>{reelName(prev!.n, prev!.parts.map((x) => x.c))}</b>
                        <Sub>Panel Proyecto → clic derecho → Duplicar</Sub>
                      </>,
                      <>
                        Renombrala <b>{name}</b>
                        <div className="mt-2"><CopyButton text={name} label="Copiar nombre" variant="ghost" /></div>
                      </>,
                      <>
                        Reemplazá {swaps.length === 1 ? "este clip" : `estos ${swaps.length} clips`}:
                        <div className="mt-2 flex flex-col gap-2">
                          {swaps.map((s) => (
                            <div key={s.pos} className="flex items-center gap-2">
                              <span className="opacity-60 line-through decoration-2"><Chip code={s.from} size="md" /></span>
                              <ArrowRight className="size-4 text-niebla" />
                              <Chip code={s.to} size="md" />
                              <span className="text-xs text-pizarra">{LABEL[s.group]}</span>
                            </div>
                          ))}
                        </div>
                        <Sub>Seleccioná el clip nuevo en la bandeja → clic derecho sobre el viejo en el timeline → Reemplazar con clip → Desde la bandeja (o Option/Alt + arrastrar)</Sub>
                      </>,
                    ]
                  : [
                      <>
                        Primero de la ronda: duplicá <b>{templateName(p.struct)}</b>
                        <div className="mt-2"><CopyButton text={templateName(p.struct)} label="Copiar" variant="ghost" /></div>
                      </>,
                      <>
                        Renombrala <b>{name}</b>
                        <div className="mt-2"><CopyButton text={name} label="Copiar nombre" variant="ghost" /></div>
                      </>,
                      <>
                        Poné en V1, en orden:{" "}
                        <span className="inline-flex flex-wrap gap-1.5 align-middle">
                          {p.parts.map((x) => <Chip key={x.c} code={x.c} />)}
                        </span>
                      </>,
                      ...(p.hook
                        ? [
                            <>
                              Texto de gancho en V2: <b>“{p.hook}”</b>
                              <div className="mt-2"><CopyButton text={p.hook} variant="ghost" /></div>
                            </>,
                          ]
                        : []),
                      <>
                        Texto de paso al SE en V2: <b>“{p.conn}”</b>
                        <Sub>Queda igual en toda la ronda.</Sub>
                        <div className="mt-2"><CopyButton text={p.conn} variant="ghost" /></div>
                      </>,
                    ]
                )
                  .concat([<>Miralo de corrido y tocá <b>Listo, ya lo hice</b>.</>])
                  .map((s, i) => (
                    <li key={i} className="grid grid-cols-[28px_1fr] gap-3 text-sm leading-relaxed">
                      <span className="grid size-7 place-items-center rounded-full bg-petroleo text-xs font-bold text-crema">{i + 1}</span>
                      <div className="pt-0.5">{s}</div>
                    </li>
                  ))}
              </ol>
            </Card>
            <Card title="Así queda la secuencia" help="El clip con borde terracota es el que cambia respecto del reel anterior.">
              <Timeline p={p} config={config} changed={changed} />
            </Card>
          </div>
        </>
      )}

      {doing.length > 0 && (
        <Card title="Lo están haciendo ahora" className="mt-5">
          <div className="divide-y divide-niebla/20">
            {doing.map((r) => (
              <div key={r.key} className="flex flex-wrap items-center gap-3 py-3">
                <b className="w-20">Reel{r.n}</b>
                <div className="flex flex-1 flex-wrap gap-1.5">
                  {r.parts.map((c) => <Chip key={c} code={c} />)}
                  <span className="ml-1 text-xs text-pizarra">{r.by}</span>
                </div>
                <Btn variant="primary" onClick={() => setStatus(r.key, "hecho")} className="h-9">Listo</Btn>
                <Btn variant="ghost" onClick={() => undo(r.key)} className="h-9">Liberar</Btn>
              </div>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}

function Sub({ children }: { children: React.ReactNode }) {
  return <span className="mt-0.5 block text-xs text-pizarra">{children}</span>;
}
