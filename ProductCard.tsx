import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getDict, tr } from "@/lib/i18n";
import { mainImage, minPrice, money } from "@/lib/format";
import type { Lang, Product } from "@/lib/types";

export function ProductCard({ p, lang }: { p: Product; lang: Lang }) {
  const t = getDict(lang);
  const min = minPrice(p);
  const old = p.sizes.find((s) => Number(s.price) === min)?.old_price;
  return (
    <Link href={`/${lang}/product/${p.slug}`} className="group flex flex-col overflow-hidden rounded-[28px] border border-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-card">
      <div className="relative aspect-[4/3] overflow-hidden bg-sky-50">
        <img src={mainImage(p)} alt={tr(p, "name", lang)} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {p.is_new && <span className="rounded-full bg-coral px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">{t.card.new}</span>}
          {p.is_featured && <span className="rounded-full bg-ink px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">{t.card.hit}</span>}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start gap-2.5">
          <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full ring-1 ring-black/10" style={{ background: p.color }} />
          <h3 className="text-[17px] font-extrabold leading-snug text-ink-900">{tr(p, "name", lang)}</h3>
        </div>
        {tr(p, "tagline", lang) && <p className="mt-1.5 line-clamp-2 pl-[22px] text-sm text-ink/55">{tr(p, "tagline", lang)}</p>}
        <div className="mt-auto flex items-end justify-between pt-5">
          <div>
            {old ? <span className="block text-xs font-semibold text-ink/40 line-through">{money(old)}</span> : null}
            <span className="font-display text-lg font-bold text-ink">{p.sizes.length > 1 ? t.card.from(money(min)) : money(min)}</span>
          </div>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-sky-50 text-ink transition group-hover:bg-ink group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}
