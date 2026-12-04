"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Config, Planned, Reel, Status, normalizeConfig, DEFAULT_CONFIG } from "@/lib/engine";

type Ctx = {
  config: Config;
  reels: Reel[];
  loaded: boolean;
  error: string;
  who: string;
  setWho: (w: string) => void;
  take: (p: Planned | Planned[], status: Status) => Promise<void>;
  setStatus: (key: string, status: Status) => Promise<void>;
  undo: (key: string) => Promise<void>;
  saveConfig: (c: Config) => Promise<boolean>;
  refresh: () => Promise<void>;
};

const C = createContext<Ctx | null>(null);
export const useStore = () => useContext(C)!;

const toReel = (p: Planned, status: Status, by: string): Reel => ({
  key: p.key,
  n: p.n,
  struct: p.struct,
  parts: p.parts.map((x) => x.c),
  conn: p.conn,
  hook: p.hook,
  status,
  by,
  round: p.round,
  updatedAt: Date.now(),
});

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<Config>(normalizeConfig(DEFAULT_CONFIG));
  const [reels, setReels] = useState<Reel[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [who, setWhoState] = useState("Joaquín");
  const savingCfg = useRef(false);

  useEffect(() => {
    try {
      const w = localStorage.getItem("nr_who");
      if (w) setWhoState(w);
    } catch {}
  }, []);
  const setWho = (w: string) => {
    setWhoState(w);
    try {
      localStorage.setItem("nr_who", w);
    } catch {}
  };

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/state", { cache: "no-store" });
      if (r.status === 401) {
        window.location.href = "/login";
        return;
      }
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Error");
      if (!savingCfg.current) setConfig(normalizeConfig(j.config));
      setReels(j.reels);
      setError("");
      setLoaded(true);
    } catch (e: any) {
      setError(e?.message || "Sin conexión");
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    const id = setInterval(() => document.visibilityState === "visible" && refresh(), 8000);
    const onVis = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [refresh]);

  const post = async (list: Reel[]) => {
    const r = await fetch("/api/reels", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ reels: list }),
    }).catch(() => null);
    if (!r?.ok) setError("No se pudo guardar. Revisá la conexión.");
  };

  const take: Ctx["take"] = async (p, status) => {
    const list = (Array.isArray(p) ? p : [p]).map((x) => toReel(x, status, who));
    setReels((prev) => [...prev.filter((r) => !list.some((l) => l.key === r.key)), ...list]);
    await post(list);
    refresh();
  };

  const setStatus: Ctx["setStatus"] = async (key, status) => {
    const r = reels.find((x) => x.key === key);
    if (!r) return;
    const nr = { ...r, status, by: who, updatedAt: Date.now() };
    setReels((prev) => prev.map((x) => (x.key === key ? nr : x)));
    await post([nr]);
    refresh();
  };

  const undo: Ctx["undo"] = async (key) => {
    setReels((prev) => prev.filter((x) => x.key !== key));
    await fetch(`/api/reels?key=${encodeURIComponent(key)}`, { method: "DELETE" }).catch(() => null);
    refresh();
  };

  const saveConfig: Ctx["saveConfig"] = async (c) => {
    savingCfg.current = true;
    setConfig(c);
    const r = await fetch("/api/config", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(c),
    }).catch(() => null);
    savingCfg.current = false;
    if (!r?.ok) {
      setError("No se pudo guardar la configuración.");
      return false;
    }
    return true;
  };

  const value = useMemo(
    () => ({ config, reels, loaded, error, who, setWho, take, setStatus, undo, saveConfig, refresh }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config, reels, loaded, error, who]
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}
