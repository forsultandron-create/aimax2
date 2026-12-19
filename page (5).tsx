"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, Loader2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { useToast } from "@/components/admin/AdminShell";
import { mainImage, minPrice, money } from "@/lib/format";
import type { Category, Product } from "@/lib/types";

export default function AdminProducts() {
  const toast = useToast();
  const [products, setProducts] = useState<Product[] | null>(null);
  const [cats, setCats] = useState<Category[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");

  const load = async () => {
    try {
      const [p, c] = await Promise.all([adminApi.listProducts(), adminApi.listCategories()]);
      setProducts(p);
      setCats(c);
    } catch (e: any) {
      toast(e.message, "err");
      setProducts([]);
    }
  };
  useEffect(() => {
    load();
  }, []);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (products ?? []).filter((p) => (!cat || p.category_id === cat) && (!s || p.name_ru.toLowerCase().includes(s)));
  }, [products, q, cat]);

  const toggle = async (p: Product) => {
    try {
      await adminApi.saveProduct({ ...p, is_active: !p.is_active });
      toast(p.is_active ? "Товар скрыт с сайта" : "Товар снова на сайте");
      load();
    } catch (e: any) {
      toast(e.message, "err");
    }
  };
  const remove = async (p: Product) => {
    if (!confirm(`Удалить «${p.name_ru}» навсегда? Фото тоже удалятся. Если нужно просто убрать с сайта — нажмите «глаз».`)) return;
    try {
      await adminApi.deleteProduct(p);
      toast("Товар удалён");
      load();
    } catch (e: any) {
      toast(e.message, "err");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold">Товары</h1>
        <Link href="/admin/products/edit" className="btn btn-primary">
          <span className="flex items-center gap-2">
            <Plus className="h-4 w-4" /> Добавить товар
          </span>
        </Link>
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input className="input pl-11" placeholder="Поиск по названию" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <select className="input sm:w-60" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Все категории</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name_ru}
            </option>
          ))}
        </select>
      </div>

      {!products ? (
        <Loader2 className="mx-auto mt-16 h-8 w-8 animate-spin text-azure" />
      ) : list.length === 0 ? (
        <div className="mt-8 rounded-[28px] bg-white p-12 text-center text-ink/60">Товаров пока нет. Нажмите «Добавить товар».</div>
      ) : (
        <ul className="mt-6 space-y-3">
          {list.map((p) => (
            <li key={p.id} className={`flex items-center gap-4 rounded-[24px] border border-line bg-white p-3 pr-4 ${p.is_active ? "" : "opacity-60"}`}>
              <img src={mainImage(p)} alt="" className="h-16 w-20 shrink-0 rounded-2xl object-cover" />
              <div className="min-w-0 flex-1">
                <Link href={`/admin/products/edit?id=${p.id}`} className="block truncate font-bold hover:text-azure">
                  {p.name_ru}
                </Link>
                <p className="mt-0.5 truncate text-sm text-ink/55">
                  {cats.find((c) => c.id === p.category_id)?.name_ru || "Без категории"} · {p.sizes.length > 1 ? "от " : ""}
                  {money(minPrice(p))}
                  {!p.is_active && " · скрыт"}
                  {p.is_featured && " · хит"}
                  {p.is_new && " · новинка"}
                </p>
              </div>
              <button onClick={() => toggle(p)} title={p.is_active ? "Скрыть с сайта" : "Показать на сайте"} className="grid h-10 w-10 place-items-center rounded-full hover:bg-sky-50">
                {p.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
              </button>
              <Link href={`/admin/products/edit?id=${p.id}`} title="Изменить" className="grid h-10 w-10 place-items-center rounded-full hover:bg-sky-50">
                <Pencil className="h-4 w-4" />
              </Link>
              <button onClick={() => remove(p)} title="Удалить" className="grid h-10 w-10 place-items-center rounded-full text-ink/50 hover:bg-coral-50 hover:text-coral">
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
