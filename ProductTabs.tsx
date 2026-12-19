"use client";

import { useState } from "react";
import { getDict, tr } from "@/lib/i18n";
import type { Lang, Product } from "@/lib/types";

export function ProductTabs({ lang, p }: { lang: Lang; p: Product }) {
  const t = getDict(lang).product;
  const filling = tr(p, "filling", lang);
  const cover = tr(p, "cover", lang);
  const care = tr(p, "care", lang);
  const description = tr(p, "description", lang);

  const tabs = [
    { id: "description", label: t.tabs.description, show: !!description },
    { id: "composition", label: t.tabs.composition, show: !!(filling || cover) },
    { id: "specs", label: t.tabs.specs, show: p.specs.length > 0 || p.sizes.length > 0 },
    { id: "care", label: t.tabs.care, show: !!care },
  ].filter((x) => x.show);
  const [tab, setTab] = useState(tabs[0]?.id);
  if (!tabs.length) return null;

  return (
    <div className="mt-16 rounded-[32px] border border-line p-6 md:p-10">
      <div className="no-scrollbar flex gap-2 overflow-x-auto">
        {tabs.map((x) => (
          <button key={x.id} onClick={() => setTab(x.id)} className={`chip shrink-0 ${tab === x.id ? "chip-active" : ""}`}>
            {x.label}
          </button>
        ))}
      </div>
      <div key={tab} className="mt-8 max-w-3xl animate-fadeUp text-lg leading-relaxed text-ink/75">
        {tab === "description" && <p className="whitespace-pre-line">{description}</p>}
        {tab === "composition" && (
          <dl className="grid gap-4 sm:grid-cols-2">
            {filling && (
              <div className="rounded-2xl bg-sky-50 p-5">
                <dt className="text-sm font-semibold text-ink/50">{t.filling}</dt>
                <dd className="mt-1 font-display text-lg font-semibold text-ink">{filling}</dd>
              </div>
            )}
            {cover && (
              <div className="rounded-2xl bg-sky-50 p-5">
                <dt className="text-sm font-semibold text-ink/50">{t.cover}</dt>
                <dd className="mt-1 font-display text-lg font-semibold text-ink">{cover}</dd>
              </div>
            )}
          </dl>
        )}
        {tab === "specs" && (
          <dl className="divide-y divide-line text-base">
            {p.sizes.length > 0 && (
              <div className="flex justify-between gap-6 py-3">
                <dt className="text-ink/55">{t.size}</dt>
                <dd className="text-right font-semibold text-ink">{p.sizes.map((s) => s.label).join(" · ")}</dd>
              </div>
            )}
            {p.specs.map((s, i) => (
              <div key={i} className="flex justify-between gap-6 py-3">
                <dt className="text-ink/55">{(lang === "ky" && s.label_ky) || s.label_ru}</dt>
                <dd className="text-right font-semibold text-ink">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {tab === "care" && <p className="whitespace-pre-line">{care}</p>}
      </div>
    </div>
  );
}
