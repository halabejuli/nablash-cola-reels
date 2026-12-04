"use client";
import { useEffect, useState } from "react";
import { Loader2, Plus, Save, X } from "lucide-react";
import { useStore } from "@/components/store";
import { Btn, Card, Chip, PageTitle } from "@/components/ui";
import { Config, GROUPS, LABEL, STRUCTS, totalCombos } from "@/lib/engine";

export default function Clips() {
  const { config, saveConfig, loaded } = useStore();
  const [draft, setDraft] = useState<Config>(config);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dirty) setDraft(config);
  }, [config, dirty]);

  const edit = (fn: (c: Config) => void) => {
    const c = JSON.parse(JSON.stringify(draft)) as Config;
    fn(c);
    setDraft(c);
    setDirty(true);
    setMsg("");
  };

  const save = async () => {
    setBusy(true);
    const ok = await saveConfig(draft);
    setBusy(false);
    if (ok) {
      setDirty(false);
      setMsg("Guardado");
    }
  };

  if (!loaded)
    return (
      <div className="grid h-80 place-items-center text-pizarra">
        <Loader2 className="size-6 animate-spin" />
      </div>
    );

  const total = STRUCTS.filter((s) => draft.structs[s.id]).reduce((a, s) => a + totalCombos(draft, s.id), 0);

  return (
    <>
      <PageTitle
        title="Clips y textos"
        sub="Los clips que tenés en cada grupo, los textos que rotan y las estructuras que usás."
        right={
          <div className="flex items-center gap-3">
            {msg && <span className="text-sm text-emerald-700">{msg}</span>}
            {dirty && <span className="text-sm text-terracota">Cambios sin guardar</span>}
            <Btn variant="accent" onClick={save} disabled={!dirty || busy}>
              {busy ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Guardar
            </Btn>
          </div>
        }
      />

      <div className="mb-5 rounded-xl border border-durazno/60 bg-durazno/15 px-4 py-3 text-sm">
        Con esto salen <b>{total.toLocaleString("es-AR")}</b> combinaciones. Si agregás o sacás clips, el orden de los reels que todavía no hiciste se recalcula; los que ya están hechos quedan guardados.
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {GROUPS.map((g) => (
          <Card key={g}>
            <div className="mb-3 flex items-center gap-2">
              <Chip code={g} size="md" />
              <div>
                <div className="text-sm font-semibold">{LABEL[g]}</div>
                <div className="text-xs text-pizarra">{draft.parts[g].length} clips</div>
              </div>
            </div>
            <div className="space-y-1.5">
              {draft.parts[g].map((p, i) => (
                <div key={p.c + i} className="flex items-center gap-2">
                  <Chip code={p.c} />
                  <input
                    value={p.d}
                    onChange={(e) => edit((c) => (c.parts[g][i].d = e.target.value))}
                    placeholder="De qué trata (opcional)"
                    className="h-8 min-w-0 flex-1 rounded-md border border-niebla/30 bg-white/70 px-2 text-sm outline-none focus:border-petroleo"
                  />
                  <button
                    onClick={() => edit((c) => c.parts[g].splice(i, 1))}
                    className="grid size-8 place-items-center rounded-md text-niebla hover:bg-arena hover:text-petroleo"
                    aria-label={`Quitar ${p.c}`}
                  >
                    <X className="size-4" />
                  </button>
                </div>
              ))}
            </div>
            <button
              onClick={() =>
                edit((c) => {
                  const mx = Math.max(0, ...c.parts[g].map((p) => parseInt(p.c.replace(/^\D+/, "")) || 0));
                  c.parts[g].push({ c: g + (mx + 1), d: "" });
                })
              }
              className="mt-3 inline-flex h-8 items-center gap-1 rounded-md px-2 text-sm font-semibold text-petroleo hover:bg-arena"
            >
              <Plus className="size-4" /> Agregar
            </button>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card title="Textos de paso al SE" help="Uno por línea. Cambia una vez por ronda, así no tocás el texto en cada reel.">
          <textarea
            value={draft.conn.join("\n")}
            onChange={(e) => edit((c) => (c.conn = e.target.value.split("\n")))}
            onBlur={() => edit((c) => (c.conn = c.conn.map((x) => x.trim()).filter(Boolean)))}
            rows={7}
            className="w-full rounded-lg border border-niebla/30 bg-white/70 p-3 text-sm outline-none focus:border-petroleo"
          />
          <p className="mt-2 text-xs text-pizarra">Son de ejemplo: poné los tuyos.</p>
        </Card>
        <Card title="Textos de gancho" help="Para las estructuras sin G (SF_SE_CTA y SF_SE). Van sobre el primer segundo del SF.">
          <textarea
            value={draft.hooks.join("\n")}
            onChange={(e) => edit((c) => (c.hooks = e.target.value.split("\n")))}
            onBlur={() => edit((c) => (c.hooks = c.hooks.map((x) => x.trim()).filter(Boolean)))}
            rows={7}
            className="w-full rounded-lg border border-niebla/30 bg-white/70 p-3 text-sm outline-none focus:border-petroleo"
          />
          <p className="mt-2 text-xs text-pizarra">Son de ejemplo: poné los tuyos.</p>
        </Card>
        <Card title="Estructuras y duración">
          <div className="space-y-1">
            {STRUCTS.map((s) => (
              <label key={s.id} className="flex items-center justify-between gap-3 rounded-md px-1 py-1.5 hover:bg-arena/50">
                <span className="flex items-center gap-2.5 text-sm">
                  <input
                    type="checkbox"
                    checked={!!draft.structs[s.id]}
                    onChange={(e) => edit((c) => (c.structs[s.id] = e.target.checked))}
                    className="size-4 accent-terracota"
                  />
                  <b>{s.id}</b>
                </span>
                <span className="text-xs text-pizarra">{totalCombos(draft, s.id).toLocaleString("es-AR")}</span>
              </label>
            ))}
          </div>
          <div className="nb-label mt-4 mb-2">Segundos de cada parte</div>
          <div className="grid grid-cols-4 gap-2">
            {GROUPS.map((g) => (
              <label key={g} className="text-xs font-semibold">
                {g}
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={draft.dur[g]}
                  onChange={(e) => edit((c) => (c.dur[g] = Math.max(0.5, Number(e.target.value) || 1)))}
                  className="mt-1 h-9 w-full rounded-md border border-niebla/30 bg-white/70 px-2 text-sm font-normal outline-none focus:border-petroleo"
                />
              </label>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
