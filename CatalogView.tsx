"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ProductCard } from "./ProductCard";
import { getDict, tr } from "@/lib/i18n";
import { minPrice } from "@/lib/format";
import type { Category, Lang, Product } from "@/lib/types";

type Sort = "popular" | "cheap" | "expensive" | "new";

export function CatalogView({ lang, products, categories }: { lang: Lang; products: Product[]; categories: Category[] }) {
  const t = getDict(lang).catalog;
  const router = useRouter();
  const sp = useSearchParams();
  const cat = sp.get("cat") || "";
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<Sort>("popular");

  const setCat = (slug: string) => {
    const url = slug ? `/${lang}/catalog?cat=${slug}` : `/${lang}/catalog`;
    router.replace(url, { scroll: false });
  };

  const list = useMemo(() => {
    const c = categories.find((x) => x.slug === cat);
    let res = products.filter((p) => (!c || p.category_id === c.id));
    const s = q.trim().toLowerCase();
    if (s) res = res.filter((p) => [p.name_ru, p.name_ky, p.tagline_ru, p.tagline_ky].some((v) => v && v.toLowerCase().includes(s)));
    const sorted = [...res];
    if (sort === "cheap") sorted.sort((a, b) => minPrice(a) - minPrice(b));
    if (sort === "expensive") sorted.sort((a, b) => minPrice(b) - minPrice(a));
    if (sort === "new") sorted.sort((a, b) => Number(b.is_new) - Number(a.is_new));
    if (sort === "popular") sorted.sort((a, b) => Number(b.is_featured) - Number(a.is_featured) || a.sort - b.sort);
    return sorted;
  }, [products, categories, cat, q, sort]);

  return (
    <>
      <div className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
        <button onClick={() => setCat("")} className={`chip shrink-0 ${!cat ? "chip-active" : ""}`}>
          {t.all}
        </button>
        {categories.map((c) => (
          <button key={c.id} onClick={() => setCat(c.slug)} className={`chip shrink-0 ${cat === c.slug ? "chip-active" : ""}`}>
            {tr(c, "name", lang)}
          </button>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} className="input pl-11" />
        </label>
        <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input sm:w-64">
          {(Object.keys(t.sort) as Sort[]).map((k) => (
            <option key={k} value={k}>
              {t.sort[k]}
            </option>
          ))}
        </select>
      </div>

      <p className="mt-6 text-sm font-semibold text-ink/50">{t.count(list.length)}</p>

      {list.length ? (
        <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.id} p={p} lang={lang} />
          ))}
        </div>
      ) : (
        <div className="mt-6 rounded-[28px] bg-sky-50 p-12 text-center text-ink/60">{t.empty}</div>
      )}
    </>
  );
}
