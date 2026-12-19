"use client";

import { useEffect, useState } from "react";
import { Loader2, Plus, Save, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { useToast } from "@/components/admin/AdminShell";
import { slugify } from "@/lib/slug";
import type { Category } from "@/lib/types";

export default function AdminCategories() {
  const toast = useToast();
  const [cats, setCats] = useState<Category[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = () => adminApi.listCategories().then(setCats).catch((e) => toast(e.message, "err"));
  useEffect(() => {
    load();
  }, []);

  const update = (i: number, patch: Partial<Category>) => setCats((c) => c!.map((x, k) => (k === i ? { ...x, ...patch } : x)));

  const save = async (c: Category, i: number) => {
    if (!c.name_ru.trim()) return toast("Напишите название", "err");
    setBusy(c.id || `new${i}`);
    try {
      await adminApi.saveCategory({ ...c, slug: c.slug || slugify(c.name_ru), name_ky: c.name_ky || null });
      toast("Категория сохранена");
      load();
    } catch (e: any) {
      toast(e.message, "err");
    } finally {
      setBusy(null);
    }
  };

  const remove = async (c: Category, i: number) => {
    if (!c.id) return setCats((x) => x!.filter((_, k) => k !== i));
    if (!confirm(`Удалить категорию «${c.name_ru}»? Товары останутся, но будут без категории.`)) return;
    try {
      await adminApi.deleteCategory(c.id);
      toast("Категория удалена");
      load();
    } catch (e: any) {
      toast(e.message, "err");
    }
  };

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl font-semibold">Категории</h1>
      <p className="mt-2 text-ink/60">Разделы каталога. Порядок — чем меньше число, тем левее раздел на сайте.</p>
      {!cats ? (
        <Loader2 className="mx-auto mt-16 h-8 w-8 animate-spin text-azure" />
      ) : (
        <div className="mt-6 space-y-3">
          {cats.map((c, i) => (
            <div key={c.id || `new${i}`} className="grid gap-3 rounded-[24px] border border-line bg-white p-4 md:grid-cols-[1fr_1fr_1fr_90px_auto]">
              <label>
                <span className="label text-xs">Название (рус.)</span>
                <input className="input" value={c.name_ru} onChange={(e) => update(i, { name_ru: e.target.value, ...(!c.id ? { slug: slugify(e.target.value) } : {}) })} />
              </label>
              <label>
                <span className="label text-xs">Аталышы (кырг.)</span>
                <input className="input" value={c.name_ky ?? ""} onChange={(e) => update(i, { name_ky: e.target.value })} />
              </label>
              <label>
                <span className="label text-xs">Адрес (латиница)</span>
                <input className="input font-mono text-sm" value={c.slug} onChange={(e) => update(i, { slug: slugify(e.target.value) })} />
              </label>
              <label>
                <span className="label text-xs">Порядок</span>
                <input className="input" type="number" value={c.sort} onChange={(e) => update(i, { sort: Number(e.target.value) })} />
              </label>
              <div className="flex items-end gap-2">
                <button onClick={() => save(c, i)} className="grid h-[50px] w-[50px] place-items-center rounded-2xl bg-ink text-white hover:bg-azure" aria-label="Сохранить" title="Сохранить">
                  {busy === (c.id || `new${i}`) ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                </button>
                <button onClick={() => remove(c, i)} className="grid h-[50px] w-[50px] place-items-center rounded-2xl text-ink/40 hover:bg-coral-50 hover:text-coral" aria-label="Удалить" title="Удалить">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          <button
            onClick={() => setCats((c) => [...c!, { id: "", slug: "", name_ru: "", name_ky: "", sort: (c!.at(-1)?.sort ?? 0) + 1 }])}
            className="chip"
          >
            <Plus className="h-4 w-4" /> Добавить категорию
          </button>
        </div>
      )}
    </div>
  );
}
