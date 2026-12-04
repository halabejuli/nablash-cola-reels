"use client";
import { useState } from "react";
import { Check, Copy, HelpCircle } from "lucide-react";
import { groupOf } from "@/lib/engine";

export function Chip({ code, highlight = false, size = "sm" }: { code: string; highlight?: boolean; size?: "sm" | "md" }) {
  return (
    <span
      className={`g-${groupOf(code) ?? "CTA"} inline-grid place-items-center rounded-md font-bold whitespace-nowrap ${
        size === "md" ? "min-w-12 px-2.5 py-1 text-sm" : "min-w-9 px-2 py-0.5 text-xs"
      } ${highlight ? "ring-2 ring-terracota ring-offset-2 ring-offset-white" : ""}`}
    >
      {code}
    </span>
  );
}

export function CopyButton({ text, label = "Copiar", variant = "light" }: { text: string; label?: string; variant?: "light" | "dark" | "ghost" }) {
  const [ok, setOk] = useState(false);
  const cls =
    variant === "dark"
      ? "bg-crema text-petroleo hover:bg-white"
      : variant === "ghost"
      ? "border border-niebla/40 bg-white/50 text-petroleo hover:bg-white"
      : "bg-petroleo text-crema hover:bg-petroleo-osc";
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setOk(true);
          setTimeout(() => setOk(false), 1400);
        } catch {}
      }}
      className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition ${cls}`}
    >
      {ok ? <Check className="size-4" /> : <Copy className="size-4" />}
      {ok ? "Copiado" : label}
    </button>
  );
}

export function PageTitle({ title, sub, right }: { title: string; sub?: string; right?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        {sub && <p className="mt-1 text-sm text-pizarra">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Card({ title, help, children, className = "" }: { title?: string; help?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`nb-card p-5 ${className}`}>
      {title && (
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">{title}</h2>
          {help && (
            <span title={help} className="text-niebla">
              <HelpCircle className="size-4" />
            </span>
          )}
        </div>
      )}
      {children}
    </section>
  );
}

export function Btn({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "accent" | "ghost" | "darkGhost";
  className?: string;
  disabled?: boolean;
}) {
  const v = {
    primary: "bg-petroleo text-crema hover:bg-petroleo-osc",
    accent: "bg-terracota text-crema hover:brightness-110 shadow-[0_10px_30px_-10px_rgba(154,82,51,.8)]",
    ghost: "border border-niebla/40 bg-white/50 text-petroleo hover:bg-white",
    darkGhost: "border border-crema/25 text-crema hover:bg-crema/10",
  }[variant];
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition disabled:opacity-50 ${v} ${className}`}
    >
      {children}
    </button>
  );
}

export const STATUS_LABEL: Record<string, string> = {
  haciendo: "Haciéndose",
  hecho: "Hecho",
  publicado: "Publicado",
  salteado: "Salteado",
};
export const STATUS_CLS: Record<string, string> = {
  haciendo: "bg-durazno/40 text-terracota",
  hecho: "bg-petroleo text-crema",
  publicado: "bg-emerald-700/90 text-white",
  salteado: "bg-arena text-pizarra",
};
