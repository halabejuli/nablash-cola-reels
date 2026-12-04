"use client";
import { Config, Planned, structOf } from "@/lib/engine";

export function Timeline({ p, config, changed }: { p: Planned; config: Config; changed: Set<number> }) {
  const ks = structOf(p.struct)!.k;
  let t = 0;
  const seg = ks.map((g) => {
    const s = { g, a: t, l: Number(config.dur[g]) || 1 };
    t += s.l;
    return s;
  });
  const tot = t;
  const pc = (x: number) => `${(x / tot) * 100}%`;
  const se = seg.find((s) => s.g === "SE")!;
  const cta = seg.find((s) => s.g === "CTA");
  const promoAt = cta ? cta.a : Math.max(se.a, tot - 3);

  const Lane = ({ label, h = "h-10", children }: { label: string; h?: string; children: React.ReactNode }) => (
    <div className="grid grid-cols-[32px_1fr] items-center gap-2">
      <span className="text-[11px] font-semibold text-niebla">{label}</span>
      <div className={`relative ${h} rounded-lg bg-arena/60`}>{children}</div>
    </div>
  );
  const Box = ({ left, width, children, cls }: { left: string; width: string; children: React.ReactNode; cls: string }) => (
    <div
      className={`absolute top-1 bottom-1 flex items-center overflow-hidden rounded-md px-2 text-xs font-semibold whitespace-nowrap ${cls}`}
      style={{ left: `calc(${left} + 2px)`, width: `calc(${width} - 4px)` }}
    >
      {children}
    </div>
  );

  return (
    <div className="space-y-1.5">
      <Lane label="V3">
        <Box left={pc(promoAt)} width={pc(tot - promoAt)} cls="border border-niebla/30 bg-white text-petroleo">
          Promos
        </Box>
      </Lane>
      <Lane label="V2">
        {p.hook && (
          <Box left="0%" width={pc(Math.min(2.5, seg[0].l))} cls="border border-niebla/30 bg-white text-petroleo">
            {p.hook}
          </Box>
        )}
        <Box left={pc(se.a)} width={pc(Math.min(2.5, se.l))} cls="border border-niebla/30 bg-white text-petroleo">
          {p.conn}
        </Box>
      </Lane>
      <Lane label="V1" h="h-16">
        {seg.map((s, i) => (
          <Box
            key={i}
            left={pc(s.a)}
            width={pc(s.l)}
            cls={`g-${s.g} text-base font-extrabold ${changed.has(i) ? "ring-2 ring-terracota ring-offset-1" : ""}`}
          >
            {p.parts[i].c}
          </Box>
        ))}
      </Lane>
      <Lane label="A2">
        <div className="absolute top-1 bottom-1 w-6 rounded-md bg-terracota/70" style={{ left: `calc(${pc(se.a)} - 12px)` }} title="Whoosh" />
      </Lane>
      <p className="pt-2 text-xs text-pizarra">Unos {tot} segundos · whoosh en A2 antes del SE · música en A3</p>
    </div>
  );
}
