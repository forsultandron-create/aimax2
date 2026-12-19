"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useCart } from "./CartProvider";
import { getDict } from "@/lib/i18n";
import { assetUrl, money } from "@/lib/format";

export function CartDrawer() {
  const { lang, items, total, open, setOpen, setQty, remove } = useCart();
  const t = getDict(lang);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-ink-900/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
      <aside
        role="dialog"
        aria-label={t.cart.title}
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
            <ShoppingBag className="h-5 w-5" /> {t.cart.title}
          </h2>
          <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-sky-50" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <div className="mb-5 grid h-20 w-20 place-items-center rounded-full bg-sky-50">
              <ShoppingBag className="h-8 w-8 text-azure" />
            </div>
            <p className="font-display text-lg font-semibold">{t.cart.empty}</p>
            <p className="mt-2 text-sm text-ink/60">{t.cart.emptySub}</p>
            <Link href={`/${lang}/catalog`} onClick={() => setOpen(false)} className="btn btn-primary mt-7">
              <span className="flex items-center gap-2">
                {t.cart.toCatalog} <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {items.map((i) => (
                <li key={i.key} className="flex gap-4 py-5">
                  <img src={assetUrl(i.image)} alt="" className="h-20 w-20 shrink-0 rounded-2xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/${lang}/product/${i.slug}`} onClick={() => setOpen(false)} className="line-clamp-2 font-semibold leading-snug hover:text-azure">
                      {(lang === "ky" && i.name_ky) || i.name_ru}
                    </Link>
                    <p className="mt-0.5 text-sm text-ink/55">{i.size}</p>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center rounded-full border border-line">
                        <button className="grid h-8 w-8 place-items-center" onClick={() => setQty(i.key, i.qty - 1)} aria-label="-">
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-bold">{i.qty}</span>
                        <button className="grid h-8 w-8 place-items-center" onClick={() => setQty(i.key, i.qty + 1)} aria-label="+">
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-bold">{money(i.price * i.qty)}</span>
                    </div>
                  </div>
                  <button onClick={() => remove(i.key)} className="self-start p-1 text-ink/40 hover:text-coral" aria-label={t.cart.remove}>
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="border-t border-line px-6 py-5">
              <div className="mb-4 flex items-baseline justify-between">
                <span className="text-ink/60">{t.cart.total}</span>
                <span className="font-display text-2xl font-bold">{money(total)}</span>
              </div>
              <Link href={`/${lang}/checkout`} onClick={() => setOpen(false)} className="btn btn-primary w-full">
                <span className="flex items-center gap-2">
                  {t.cart.checkout} <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
