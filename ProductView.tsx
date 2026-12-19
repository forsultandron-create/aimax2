"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { WhatsAppIcon } from "./Icons";
import { useCart } from "./CartProvider";
import { getDict, tr, trList } from "@/lib/i18n";
import { assetUrl, mainImage, money, waLink } from "@/lib/format";
import type { Category, Lang, Product, Settings } from "@/lib/types";

export function ProductView({ lang, p, category, settings }: { lang: Lang; p: Product; category?: Category; settings: Settings }) {
  const t = getDict(lang);
  const { add, setOpen } = useCart();
  const images = p.images.length ? p.images : [mainImage(p)];
  const [img, setImg] = useState(0);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const size = p.sizes[sizeIdx];
  const name = tr(p, "name", lang);
  const benefits = trList(p, "benefits", lang);

  const onAdd = () => {
    if (!size) return;
    add({ product_id: p.id, slug: p.slug, name_ru: p.name_ru, name_ky: p.name_ky, size: size.label, price: Number(size.price), image: images[0] }, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    setTimeout(() => setOpen(true), 350);
  };

  return (
    <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
      {/* Галерея */}
      <div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[32px] bg-sky-50 ring-1 ring-black/5">
          <img key={img} src={assetUrl(images[img])} alt={name} className="h-full w-full animate-fadeUp object-cover" />
          <div className="absolute left-4 top-4 flex gap-1.5">
            {p.is_new && <span className="rounded-full bg-coral px-3 py-1 text-xs font-bold uppercase text-white">{t.card.new}</span>}
            {p.is_featured && <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold uppercase text-white">{t.card.hit}</span>}
          </div>
        </div>
        {images.length > 1 && (
          <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto">
            {images.map((src, i) => (
              <button
                key={src + i}
                onClick={() => setImg(i)}
                className={`h-20 w-24 shrink-0 overflow-hidden rounded-2xl transition ${i === img ? "ring-2 ring-ink ring-offset-2" : "opacity-60 hover:opacity-100"}`}
              >
                <img src={assetUrl(src)} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Информация */}
      <div>
        {category && <span className="section-label">{tr(category, "name", lang)}</span>}
        <h1 className="mt-4 font-display text-3xl font-bold leading-tight md:text-[42px]">{name}</h1>
        {tr(p, "tagline", lang) && <p className="mt-3 text-lg text-ink/60">{tr(p, "tagline", lang)}</p>}

        {benefits.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {benefits.map((b) => (
              <span key={b} className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3.5 py-2 text-sm font-semibold text-ink">
                <Check className="h-3.5 w-3.5 text-azure" /> {b}
              </span>
            ))}
          </div>
        )}

        {p.firmness ? (
          <div className="mt-7">
            <div className="mb-2 flex justify-between text-sm">
              <span className="font-semibold text-ink/60">{t.product.firmness}</span>
              <span className="font-bold">{t.product.firmnessLevels[p.firmness - 1]}</span>
            </div>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} className={`h-2.5 flex-1 -skew-x-12 rounded-sm ${i <= p.firmness! ? "bg-ink" : "bg-sky-100"}`} />
              ))}
            </div>
          </div>
        ) : null}

        {p.sizes.length > 0 && (
          <div className="mt-8">
            <p className="mb-3 text-sm font-bold uppercase tracking-[.12em] text-ink/50">{t.product.size}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {p.sizes.map((s, i) => (
                <button
                  key={s.label}
                  onClick={() => setSizeIdx(i)}
                  aria-pressed={i === sizeIdx}
                  className={`flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3 text-left transition ${
                    i === sizeIdx ? "border-ink bg-ink text-white" : "border-line hover:border-ink/40"
                  }`}
                >
                  <span className="font-semibold">{s.label}</span>
                  <span className={`text-sm font-bold ${i === sizeIdx ? "text-white/80" : "text-ink/60"}`}>{money(Number(s.price))}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4 border-t border-line pt-6">
          <div>
            {size?.old_price ? <span className="block text-sm font-semibold text-ink/40 line-through">{money(Number(size.old_price))}</span> : null}
            <span className="font-display text-4xl font-bold">{size ? money(Number(size.price) * qty) : ""}</span>
          </div>
          <div className="flex items-center gap-1 rounded-full border border-line p-1">
            <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-sky-50" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="-">
              <Minus className="h-4 w-4" />
            </button>
            <span className="w-8 text-center font-bold">{qty}</span>
            <button className="grid h-10 w-10 place-items-center rounded-full hover:bg-sky-50" onClick={() => setQty((q) => Math.min(99, q + 1))} aria-label="+">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button onClick={onAdd} disabled={!size} className="btn btn-primary flex-1">
            <span className="flex items-center gap-2">
              {added ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />} {added ? t.product.added : t.product.add}
            </span>
          </button>
          <a href={waLink(settings, t.product.waText(name, size?.label || ""))} target="_blank" rel="noreferrer" className="btn btn-outline flex-1">
            <span className="flex items-center gap-2">
              <WhatsAppIcon className="h-4 w-4" /> {t.product.oneClick}
            </span>
          </a>
        </div>

        <div className="mt-6 flex items-start gap-3 rounded-2xl bg-sky-50 p-4 text-sm">
          <Truck className="mt-0.5 h-5 w-5 shrink-0 text-azure" />
          <p className="text-ink/70">
            <b className="text-ink">{t.product.inStock}.</b> {lang === "ky" ? settings.delivery_ky || settings.delivery_ru : settings.delivery_ru}
          </p>
        </div>
      </div>
    </div>
  );
}
