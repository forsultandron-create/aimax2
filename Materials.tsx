"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { getDict, MATERIALS } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

function Meter({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-semibold text-ink/70">{label}</span>
        <span className="font-bold text-ink">{value}/5</span>
      </div>
      <div className="flex gap-1.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <span key={i} className={`h-2.5 flex-1 -skew-x-12 rounded-sm transition ${i <= value ? "bg-azure" : "bg-sky-100"}`} />
        ))}
      </div>
    </div>
  );
}

export function Materials({ lang }: { lang: Lang }) {
  const t = getDict(lang).materials;
  const [id, setId] = useState(MATERIALS[0].id);
  const m = MATERIALS.find((x) => x.id === id)!;

  return (
    <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.15fr]">
      <div className="space-y-8 rounded-[32px] bg-sky-50 p-6 md:p-8">
        {(["filling", "fabric"] as const).map((g) => (
          <div key={g}>
            <p className="mb-4 text-xs font-bold uppercase tracking-[.16em] text-ink/45">{t.groups[g]}</p>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {MATERIALS.filter((x) => x.group === g).map((x) => (
                <button
                  key={x.id}
                  onClick={() => setId(x.id)}
                  aria-pressed={x.id === id}
                  className={`group flex flex-col items-center gap-2 rounded-2xl p-2 transition ${x.id === id ? "" : "opacity-70 hover:opacity-100"}`}
                >
                  <span
                    className={`grid h-16 w-16 place-items-center rounded-full font-display text-base font-bold transition md:h-[72px] md:w-[72px] ${
                      x.id === id ? "scale-105 bg-ink text-white shadow-soft" : "bg-white text-ink ring-1 ring-line group-hover:ring-ink"
                    }`}
                  >
                    {x.symbol}
                  </span>
                  <span className="text-center text-xs font-semibold leading-tight text-ink">{x.name[lang].split(" (")[0]}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div key={m.id} className="animate-fadeUp rounded-[32px] border border-line bg-white p-7 shadow-soft md:p-10">
        <span className="text-xs font-bold uppercase tracking-[.16em] text-coral">{t.groups[m.group]}</span>
        <h3 className="mt-2 font-display text-2xl font-semibold md:text-3xl">{m.name[lang]}</h3>
        <p className="mt-4 text-lg leading-relaxed text-ink/70">{m.why[lang]}</p>
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <Meter value={m.softness} label={t.softness} />
          <Meter value={m.warmth} label={t.warmth} />
        </div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-2xl bg-sky-50 p-4">
            <span className={`grid h-8 w-8 place-items-center rounded-full ${m.hypo ? "bg-azure text-white" : "bg-white text-ink/40"}`}>
              {m.hypo ? <Check className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
            </span>
            <div>
              <p className="text-xs font-semibold text-ink/50">{t.hypo}</p>
              <p className="font-bold">{m.hypo ? t.yes : t.no}</p>
            </div>
          </div>
          <div className="rounded-2xl bg-sky-50 p-4">
            <p className="text-xs font-semibold text-ink/50">{t.bestFor}</p>
            <p className="font-bold leading-snug">{m.bestFor[lang]}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
