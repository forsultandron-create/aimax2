"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function Faq({ lang }: { lang: Lang }) {
  const items = getDict(lang).faq;
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="divide-y divide-line border-y border-line">
      {items.map((it, i) => {
        const isOpen = open === i;
        return (
          <li key={i}>
            <h3>
              <button onClick={() => setOpen(isOpen ? null : i)} aria-expanded={isOpen} className="flex w-full items-center gap-5 py-6 text-left">
                <span className="font-display text-sm font-bold text-azure">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1 font-display text-lg font-semibold md:text-xl">{it.q}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 transition ${isOpen ? "rotate-180" : ""}`} />
              </button>
            </h3>
            <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr] pb-6" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden pl-10 text-ink/65 md:text-lg">{it.a}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
