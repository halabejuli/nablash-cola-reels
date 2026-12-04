"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, History, Layers, LogOut, Settings2, Wrench } from "lucide-react";
import { useStore } from "./store";

const NAV = [
  { section: "Edición", items: [
    { href: "/", label: "Ahora", icon: Clapperboard },
    { href: "/ronda", label: "Ronda actual", icon: Layers },
    { href: "/historial", label: "Historial", icon: History },
  ] },
  { section: "Ajustes", items: [
    { href: "/clips", label: "Clips y textos", icon: Settings2 },
    { href: "/premiere", label: "Preparar Premiere", icon: Wrench },
  ] },
];

export function Shell({ children, canLogout }: { children: React.ReactNode; canLogout: boolean }) {
  const path = usePathname();
  const { who, setWho, error, loaded, reels } = useStore();
  const done = reels.filter((r) => r.status !== "salteado").length;

  const logout = async () => {
    await fetch("/api/logout", { method: "POST" });
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen md:flex">
      <aside className="nb-sidebar sticky top-0 z-20 flex flex-col text-crema md:h-screen md:w-60 md:shrink-0">
        <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3 md:block md:pb-6">
          <Link href="/" className="flex items-center gap-3">
            <img src="/isotipo.png" alt="" className="size-9 rounded-full ring-1 ring-crema/25" />
            <div>
              <div className="text-sm font-semibold tracking-[0.35em]">NABLASH</div>
              <div className="text-xs text-crema/55">Cola de reels</div>
            </div>
          </Link>
          <select
            value={who}
            onChange={(e) => setWho(e.target.value)}
            className="h-9 rounded-lg border border-crema/20 bg-crema/10 px-2 text-sm md:hidden"
            aria-label="Quién edita"
          >
            <option className="text-petroleo">Joaquín</option>
            <option className="text-petroleo">Julián</option>
          </select>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:flex-1 md:space-y-5 md:overflow-visible md:pb-0">
          {NAV.map((g) => (
            <div key={g.section} className="flex shrink-0 gap-1 md:block md:space-y-1">
              <div className="hidden px-2 pb-1 text-[11px] font-semibold tracking-wide text-crema/45 uppercase md:block">{g.section}</div>
              {g.items.map(({ href, label, icon: Icon }) => {
                const active = href === "/" ? path === "/" : path.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                      active ? "nb-activo" : "text-crema/80 hover:bg-crema/10 hover:text-crema"
                    }`}
                  >
                    <Icon className="size-4 shrink-0" />
                    {label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="hidden space-y-3 border-t border-crema/10 p-4 md:block">
          <label className="block">
            <span className="text-[11px] font-semibold tracking-wide text-crema/45 uppercase">Edita</span>
            <select
              value={who}
              onChange={(e) => setWho(e.target.value)}
              className="mt-1 h-9 w-full rounded-lg border border-crema/20 bg-crema/10 px-2 text-sm"
            >
              <option className="text-petroleo">Joaquín</option>
              <option className="text-petroleo">Julián</option>
            </select>
          </label>
          <div className="flex items-center justify-between text-xs text-crema/60">
            <span className="flex items-center gap-1.5">
              <span className={`size-2 rounded-full ${error ? "bg-durazno" : loaded ? "bg-emerald-400" : "bg-niebla"}`} />
              {error ? "Sin conexión" : loaded ? `${done} reels hechos` : "Cargando…"}
            </span>
            {canLogout && (
              <button onClick={logout} className="flex items-center gap-1 hover:text-crema" title="Cerrar sesión">
                <LogOut className="size-3.5" /> Salir
              </button>
            )}
          </div>
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-6 md:px-10 md:py-9">
        <div className="mx-auto max-w-6xl">
          {error && (
            <div className="mb-4 rounded-lg border border-durazno bg-durazno/20 px-4 py-2 text-sm text-terracota">{error}</div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
