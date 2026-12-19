"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useCart } from "./CartProvider";
import { WhatsAppIcon } from "./Icons";
import { getDict } from "@/lib/i18n";
import { assetUrl, money, waLink } from "@/lib/format";
import { placeOrder } from "@/lib/orders";
import type { Settings } from "@/lib/types";

export function CheckoutForm({ settings }: { settings: Settings }) {
  const { lang, items, total, clear } = useCart();
  const t = getDict(lang).checkout;
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [delivery, setDelivery] = useState<"courier" | "pickup">("courier");
  const [address, setAddress] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ number: number; total: number; text: string } | null>(null);

  const itemName = (i: (typeof items)[number]) => (lang === "ky" && i.name_ky) || i.name_ru;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || phone.replace(/\D/g, "").length < 9) return setError(t.required);
    setBusy(true);
    try {
      const res = await placeOrder({ customer_name: name.trim(), phone: phone.trim(), address: delivery === "courier" ? address.trim() : "", delivery, comment: comment.trim(), items, lang });
      const lines = items.map((i) => `• ${itemName(i)} (${i.size}) × ${i.qty} = ${money(i.price * i.qty)}`).join("\n");
      const text = `${t.waOrder} №${res.number}\n${lines}\n${getDict(lang).cart.total}: ${money(res.total)}\n${name}, ${phone}${delivery === "courier" && address ? `\n${address}` : ""}`;
      setDone({ ...res, text });
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      setError(t.error);
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="mx-auto mt-6 max-w-xl animate-fadeUp rounded-[32px] border border-line p-8 text-center shadow-soft md:p-12">
        <CheckCircle2 className="mx-auto h-16 w-16 text-azure" />
        <h2 className="mt-5 font-display text-2xl font-bold md:text-3xl">{t.successTitle(done.number)}</h2>
        <p className="mt-3 text-ink/60">{t.successSub}</p>
        <p className="mt-6 font-display text-3xl font-bold">{money(done.total)}</p>
        <div className="mt-8 flex flex-col gap-3">
          <a href={waLink(settings, done.text)} target="_blank" rel="noreferrer" className="btn btn-outline">
            <span className="flex items-center gap-2">
              <WhatsAppIcon className="h-4 w-4" /> {t.duplicate}
            </span>
          </a>
          <Link href={`/${lang}/catalog`} className="btn btn-primary">
            <span className="flex items-center gap-2">
              {t.continue} <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="mt-8 rounded-[28px] bg-sky-50 p-12 text-center">
        <p className="text-ink/60">{t.emptyCart}</p>
        <Link href={`/${lang}/catalog`} className="btn btn-primary mt-6">
          <span>{getDict(lang).cart.toCatalog}</span>
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-5 rounded-[32px] border border-line p-6 md:p-8">
        <div className="grid gap-5 sm:grid-cols-2">
          <label>
            <span className="label">{t.name} *</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required />
          </label>
          <label>
            <span className="label">{t.phone} *</span>
            <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" placeholder="0700 123 456" autoComplete="tel" required />
          </label>
        </div>
        <div>
          <span className="label">{t.method}</span>
          <div className="grid gap-2 sm:grid-cols-2">
            {(["courier", "pickup"] as const).map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setDelivery(m)}
                className={`rounded-2xl border-2 px-4 py-3.5 text-left font-semibold transition ${delivery === m ? "border-ink bg-ink text-white" : "border-line hover:border-ink/40"}`}
              >
                {m === "courier" ? t.courier : t.pickup}
              </button>
            ))}
          </div>
        </div>
        {delivery === "courier" && (
          <label className="block">
            <span className="label">{t.address}</span>
            <input className="input" value={address} onChange={(e) => setAddress(e.target.value)} autoComplete="street-address" />
          </label>
        )}
        <label className="block">
          <span className="label">{t.comment}</span>
          <textarea className="input min-h-[96px]" value={comment} onChange={(e) => setComment(e.target.value)} />
        </label>
        {error && <p className="rounded-2xl bg-coral-50 px-4 py-3 text-sm font-semibold text-coral">{error}</p>}
        <button type="submit" disabled={busy} className="btn btn-primary w-full">
          <span className="flex items-center gap-2">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null} {busy ? t.sending : t.submit}
          </span>
        </button>
        <p className="text-center text-sm text-ink/50">{t.note}</p>
      </div>

      <aside className="h-fit rounded-[32px] bg-sky-50 p-6 md:p-8 lg:sticky lg:top-24">
        <h2 className="font-display text-xl font-semibold">{t.yourOrder}</h2>
        <ul className="mt-5 space-y-4">
          {items.map((i) => (
            <li key={i.key} className="flex items-center gap-3">
              <img src={assetUrl(i.image)} alt="" className="h-14 w-14 rounded-xl object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">{itemName(i)}</p>
                <p className="text-xs text-ink/55">
                  {i.size} × {i.qty}
                </p>
              </div>
              <span className="text-sm font-bold">{money(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex items-baseline justify-between border-t border-ink/10 pt-5">
          <span className="text-ink/60">{getDict(lang).cart.total}</span>
          <span className="font-display text-2xl font-bold">{money(total)}</span>
        </div>
      </aside>
    </form>
  );
}
