"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { WhatsAppIcon } from "./Icons";
import { getDict, tr } from "@/lib/i18n";
import { mainImage, minPrice, money, waLink } from "@/lib/format";
import type { Lang, Product, Settings } from "@/lib/types";

export function Hero({ lang, products, settings }: { lang: Lang; products: Product[]; settings: Settings }) {
  const t = getDict(lang);
  const words = t.hero.words;
  const [w, setW] = useState(0);
  const [pi, setPi] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setW((x) => (x + 1) % words.length), 3200);
    return () => clearInterval(id);
  }, [paused, words.length]);

  const p = products[pi];
  const promo = lang === "ky" ? settings.promo_ky || settings.promo_ru : settings.promo_ru;
  const inlineDot = t.hero.after === ".";

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute -left-40 top-20 h-[520px] w-[520px] rounded-full bg-sky-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-[420px] w-[420px] rounded-full bg-coral-50 blur-3xl" />

      <div className="container-x relative grid items-center gap-10 pb-16 pt-8 md:grid-cols-[1.02fr_1fr] md:pb-24 md:pt-14">
        <div className="animate-fadeUp">
          <h1 className="font-display text-[42px] font-bold leading-[1.04] tracking-tight text-ink-900 sm:text-[56px] lg:text-[74px]">
            {t.hero.before && <span className="block">{t.hero.before}</span>}
            <button
              type="button"
              onClick={() => {
                setPaused(true);
                setW((x) => (x + 1) % words.length);
              }}
              className="group relative block text-left text-azure"
              aria-label={t.hero.change}
              title={t.hero.change}
            >
              <span key={w} className="inline-block animate-wordIn">
                {words[w]}
                {inlineDot && <span className="text-coral">.</span>}
              </span>
            </button>
            {!inlineDot && <span className="block">{t.hero.after}</span>}
          </h1>

          <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/65">{t.hero.sub}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href={`/${lang}/catalog`} className="btn btn-primary">
              <span className="flex items-center gap-2">
                {t.hero.catalog} <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
            <a href={waLink(settings, "")} target="_blank" rel="noreferrer" className="btn btn-outline">
              <span className="flex items-center gap-2">
                <WhatsAppIcon className="h-4 w-4" /> {t.hero.whatsapp}
              </span>
            </a>
          </div>
        </div>

        <div className="relative h-[420px] sm:h-[500px] lg:h-[560px]">

          {p && (
            <Link
              href={`/${lang}/product/${p.slug}`}
              className="group absolute left-1/2 top-1/2 block w-[88%] max-w-[520px] -translate-x-1/2 -translate-y-[54%]"
            >
              <div className="animate-floaty">
                <div className="relative aspect-[5/4] overflow-hidden rounded-[36px] bg-sky-50 shadow-card ring-1 ring-black/5">
                  <img key={p.id} src={mainImage(p)} alt={tr(p, "name", lang)} className="h-full w-full animate-fadeUp object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl bg-white/90 px-4 py-3 backdrop-blur">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{tr(p, "name", lang)}</p>
                      <p className="text-xs font-semibold text-ink/55">{t.card.from(money(minPrice(p)))}</p>
                    </div>
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ink text-white transition group-hover:bg-azure">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          )}

          {promo && (
            <div className="absolute right-0 top-2 w-[230px] sm:top-6 sm:w-[260px]">
              <div className="absolute inset-0 translate-x-2 translate-y-2 rotate-2 rounded-2xl bg-white shadow-soft" />
              <div className="relative rounded-2xl bg-white p-4 shadow-card ring-1 ring-black/5">
                <span className="absolute -right-1.5 -top-1.5 h-3.5 w-3.5 rounded-full bg-coral ring-4 ring-white" />
                <div className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sky-50 text-azure">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <p className="text-sm font-semibold leading-snug text-ink">{promo}</p>
                </div>
              </div>
            </div>
          )}

          {products.length > 1 && (
            <div className="absolute bottom-0 left-0 right-0 flex flex-col items-center gap-2 sm:items-end">
              <span className="text-[11px] font-bold uppercase tracking-[.16em] text-ink/40">{t.hero.models}</span>
              <div className="flex gap-2.5">
                {products.slice(0, 6).map((x, i) => (
                  <button
                    key={x.id}
                    onClick={() => setPi(i)}
                    className={`relative h-11 w-14 -skew-x-12 overflow-hidden rounded-md shadow-soft transition ${i === pi ? "scale-110 ring-2 ring-ink ring-offset-2" : "opacity-70 hover:opacity-100"}`}
                    style={{ background: x.color }}
                    aria-label={tr(x, "name", lang)}
                    title={tr(x, "name", lang)}
                  >
                    <img src={mainImage(x)} alt="" className="h-full w-full skew-x-12 scale-125 object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
