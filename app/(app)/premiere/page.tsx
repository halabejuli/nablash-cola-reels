"use client";
import { useStore } from "@/components/store";
import { Card, Chip, CopyButton, PageTitle } from "@/components/ui";
import { GROUPS, LABEL, STRUCTS, templateName } from "@/lib/engine";

export default function Premiere() {
  const { config } = useStore();
  const files = GROUPS.map((g) => `${LABEL[g]} (${g}): ${config.parts[g].map((p) => p.c).join(", ")}`).join("\n");
  const templates = STRUCTS.map((s) => templateName(s.id)).join("\n");

  const Step = ({ n, title, children }: { n: number; title: string; children: React.ReactNode }) => (
    <Card>
      <div className="mb-3 flex items-center gap-3">
        <span className="grid size-9 place-items-center rounded-lg bg-petroleo font-bold text-crema">{n}</span>
        <h2 className="font-semibold">{title}</h2>
      </div>
      <div className="space-y-2 text-sm leading-relaxed">{children}</div>
    </Card>
  );
  const Kbd = ({ children }: { children: React.ReactNode }) => (
    <kbd className="rounded bg-arena px-1.5 py-0.5 text-xs font-bold whitespace-nowrap">{children}</kbd>
  );

  return (
    <>
      <PageTitle title="Preparar Premiere" sub="Se hace una sola vez. Después cada reel es duplicar el anterior y reemplazar clips." />
      <div className="grid gap-5 md:grid-cols-2">
        <Step n={1} title="Clips con nombre corto">
          <p>Renombrá los archivos con su grupo y número, sin espacios:</p>
          <div className="flex flex-wrap gap-1.5 py-1">
            {GROUPS.map((g) => (
              <span key={g} className="flex items-center gap-1 text-xs text-pizarra">
                <Chip code={config.parts[g][0]?.c ?? g} /> a <Chip code={config.parts[g].at(-1)?.c ?? g} />
              </span>
            ))}
          </div>
          <p>Hacé 4 bandejas (SF, G, SE y CTA) e importá cada grupo en la suya. Para encontrar un clip, tipeá su nombre en el buscador del panel Proyecto.</p>
          <CopyButton text={files} label="Copiar la lista de nombres" variant="ghost" />
        </Step>
        <Step n={2} title="Seis plantillas">
          <p>Una secuencia 1080×1920 por estructura, con este nombre:</p>
          <div className="flex flex-wrap gap-1.5">
            {STRUCTS.map((s) => (
              <span key={s.id} className="rounded-md bg-arena px-2 py-0.5 text-xs font-semibold">{templateName(s.id)}</span>
            ))}
          </div>
          <p>Dejá fijo lo que nunca cambia:</p>
          <ul className="space-y-1">
            <li><b className="text-terracota">V3</b> · Promos: “Envío gratis a todo el país” y “Hasta 15% OFF en tu primera compra”</li>
            <li><b className="text-terracota">V2</b> · Textos (paso al SE y gancho)</li>
            <li><b className="text-terracota">V1</b> · Clips</li>
            <li><b className="text-terracota">A2</b> · Whoosh antes del SE</li>
            <li><b className="text-terracota">A3</b> · Música</li>
          </ul>
          <CopyButton text={templates} label="Copiar los nombres" variant="ghost" />
        </Step>
        <Step n={3} title="Reemplazar clips sin romper nada">
          <p>Seleccioná el clip nuevo en la bandeja. En el timeline, clic derecho sobre el viejo → <b>Reemplazar con clip → Desde la bandeja</b>.</p>
          <p>Atajo: arrastrá el clip nuevo encima del viejo con <Kbd>Option</Kbd> en Mac o <Kbd>Alt</Kbd> en Windows.</p>
          <p>Conserva lugar, duración y efectos. Si el clip nuevo dura distinto, ajustá el corte con Edición de rizo <Kbd>B</Kbd>.</p>
        </Step>
        <Step n={4} title="Exportar todo junto">
          <p>Cada secuencia se llama igual que el archivo final (por ejemplo <b>Reel25_SF3_G4_SE1_CTA2</b>).</p>
          <p>Al terminar una ronda, seleccioná sus secuencias en el panel Proyecto → <b>Archivo → Exportar → Enviar a Media Encoder</b>. Salen todas de una, cada una con su nombre.</p>
        </Step>
      </div>
    </>
  );
}
