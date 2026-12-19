"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ClipboardList, ExternalLink, Layers, Loader2, LogOut, Package, Settings as SettingsIcon, LayoutGrid } from "lucide-react";
import { Logo } from "@/components/shop/Logo";
import { adminApi } from "@/lib/admin-api";
import { BASE_PATH } from "@/lib/format";

type Toast = { text: string; kind: "ok" | "err" } | null;
const ToastCtx = createContext<(text: string, kind?: "ok" | "err") => void>(() => {});
export const useToast = () => useContext(ToastCtx);

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<"loading" | "login" | "denied" | "ok">("loading");
  const [email, setEmail] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const pathname = usePathname();

  const check = useCallback(async () => {
    const e = await adminApi.getSessionEmail();
    setEmail(e);
    if (!e) return setState("login");
    setState((await adminApi.isAdmin()) ? "ok" : "denied");
  }, []);

  useEffect(() => {
    check();
    return adminApi.onAuthChange(check);
  }, [check]);

  const show = useCallback((text: string, kind: "ok" | "err" = "ok") => {
    setToast({ text, kind });
    setTimeout(() => setToast(null), kind === "err" ? 6000 : 3500);
  }, []);

  if (state === "loading")
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="h-8 w-8 animate-spin text-azure" />
      </div>
    );

  if (state === "login") return <Login onDone={check} />;

  if (state === "denied")
    return (
      <div className="grid min-h-screen place-items-center px-6 text-center">
        <div className="max-w-md">
          <p className="font-display text-2xl font-semibold">Нет доступа</p>
          <p className="mt-3 text-ink/60">
            Аккаунт <b>{email}</b> вошёл, но не добавлен в администраторы. Выполните в Supabase SQL из README (раздел «Сделать маму администратором»).
          </p>
          <button className="btn btn-outline mt-6" onClick={async () => { await adminApi.signOut(); check(); }}>
            <span>Выйти</span>
          </button>
        </div>
      </div>
    );

  const nav = [
    { href: "/admin", label: "Главная", icon: LayoutGrid, exact: true },
    { href: "/admin/orders", label: "Заказы", icon: ClipboardList },
    { href: "/admin/products", label: "Товары", icon: Package },
    { href: "/admin/categories", label: "Категории", icon: Layers },
    { href: "/admin/settings", label: "Настройки", icon: SettingsIcon },
  ];
  const active = (href: string, exact?: boolean) => (exact ? pathname === href : pathname?.startsWith(href));

  return (
    <ToastCtx.Provider value={show}>
      <div className="min-h-screen bg-cream">
        {adminApi.isDemo && (
          <div className="bg-coral px-4 py-2 text-center text-xs font-semibold text-white">
            Демо-режим: изменения сохраняются только в этом браузере и не видны покупателям. Подключите Supabase (см. README).
          </div>
        )}
        <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 md:px-8">
            <Link href="/admin" className="shrink-0">
              <Logo />
            </Link>
            <span className="hidden rounded-full bg-sky-50 px-2.5 py-1 text-xs font-bold text-azure sm:inline">Админка</span>
            <div className="ml-auto flex items-center gap-1">
              <a href={`${BASE_PATH}/ru/`} target="_blank" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-ink/70 hover:bg-sky-50 sm:flex">
                <ExternalLink className="h-4 w-4" /> Сайт
              </a>
              <button
                onClick={async () => {
                  await adminApi.signOut();
                  check();
                }}
                className="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-ink/70 hover:bg-sky-50"
              >
                <LogOut className="h-4 w-4" /> Выйти
              </button>
            </div>
          </div>
          <nav className="no-scrollbar mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 pb-2 md:px-8">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-bold transition ${active(n.href, n.exact) ? "bg-ink text-white" : "text-ink/70 hover:bg-sky-50"}`}
              >
                <n.icon className="h-4 w-4" /> {n.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 md:px-8">{children}</main>
        {toast && (
          <div className={`fixed bottom-5 left-1/2 z-50 -translate-x-1/2 animate-fadeUp rounded-2xl px-5 py-3.5 text-sm font-semibold text-white shadow-card ${toast.kind === "ok" ? "bg-ink" : "bg-coral"}`}>
            {toast.text}
          </div>
        )}
      </div>
    </ToastCtx.Provider>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      await adminApi.signIn(email, password);
      onDone();
    } catch (e: any) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="grid min-h-screen place-items-center bg-sky-50 px-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[32px] bg-white p-8 shadow-card">
        <Logo />
        <h1 className="mt-6 font-display text-2xl font-semibold">Вход в админку</h1>
        {adminApi.isDemo ? (
          <p className="mt-2 text-sm text-ink/60">Демо-режим: пароль не нужен, просто нажмите «Войти».</p>
        ) : (
          <div className="mt-6 space-y-4">
            <label className="block">
              <span className="label">Почта</span>
              <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
            </label>
            <label className="block">
              <span className="label">Пароль</span>
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </label>
          </div>
        )}
        {err && <p className="mt-4 rounded-2xl bg-coral-50 px-4 py-3 text-sm font-semibold text-coral">{err}</p>}
        <button className="btn btn-primary mt-6 w-full" disabled={busy}>
          <span className="flex items-center gap-2">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Войти</span>
        </button>
      </form>
    </div>
  );
}
