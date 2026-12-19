"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, ImagePlus, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { useToast } from "./AdminShell";
import { slugify } from "@/lib/slug";
import { assetUrl, BASE_PATH } from "@/lib/format";
import type { Category, Product, SizeOption, Spec } from "@/lib/types";

const empty: Product = {
  id: "",
  slug: "",
  category_id: null,
  name_ru: "",
  name_ky: "",
  tagline_ru: "",
  tagline_ky: "",
  description_ru: "",
  description_ky: "",
  benefits_ru: [],
  benefits_ky: [],
  filling_ru: "",
  filling_ky: "",
  cover_ru: "",
  cover_ky: "",
  care_ru: "",
  care_ky: "",
  firmness: null,
  color: "#E3EEFF",
  images: [],
  sizes: [{ label: "", price: 0, old_price: null }],
  specs: [],
  is_active: true,
  is_featured: false,
  is_new: true,
  sort: 100,
};

const FIRMNESS = ["Очень мягкая", "Мягкая", "Средняя", "Жёсткая", "Очень жёсткая"];

export function ProductForm({ id }: { id?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [p, setP] = useState<Product>(empty);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [slugTouched, setSlugTouched] = useState(false);
  const [lang, setLang] = useState<"ru" | "ky">("ru");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    (async () => {
      try {
        const c = await adminApi.listCategories();
        setCats(c);
        if (id) {
          const found = await adminApi.getProduct(id);
          if (found) {
            setP({ ...empty, ...found, sizes: found.sizes?.length ? found.sizes : empty.sizes, specs: found.specs ?? [] });
            setSlugTouched(true);
          }
        } else if (c[0]) setP((x) => ({ ...x, category_id: c[0].id }));
      } catch (e: any) {
        toast(e.message, "err");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const f = (field: string) => `${field}_${lang}` as keyof Product;
  const text = (field: string) => (p[f(field)] as string | null) ?? "";

  const onName = (v: string) => {
    setP((x) => ({ ...x, [f("name")]: v, ...(lang === "ru" && !slugTouched ? { slug: slugify(v) } : {}) }));
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    setUploading(list.length);
    for (const file of list) {
      try {
        const url = await adminApi.uploadImage(file);
        setP((x) => ({ ...x, images: [...x.images, url] }));
      } catch (e: any) {
        toast(`Фото «${file.name}» не загрузилось: ${e.message}`, "err");
      } finally {
        setUploading((n) => n - 1);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const moveImg = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= p.images.length) return;
    const imgs = [...p.images];
    [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
    set("images", imgs);
  };
  const removeImg = (i: number) => {
    adminApi.removeImage(p.images[i]).catch(() => {});
    set("images", p.images.filter((_, k) => k !== i));
  };

  const setSize = (i: number, patch: Partial<SizeOption>) => set("sizes", p.sizes.map((s, k) => (k === i ? { ...s, ...patch } : s)));
  const setSpec = (i: number, patch: Partial<Spec>) => set("specs", p.specs.map((s, k) => (k === i ? { ...s, ...patch } : s)));

  const save = async () => {
    if (!p.name_ru.trim()) return toast("Напишите название товара (по-русски)", "err");
    const sizes = p.sizes.filter((s) => s.label.trim() && Number(s.price) > 0);
    if (!sizes.length) return toast("Добавьте хотя бы один размер с ценой", "err");
    if (uploading > 0) return toast("Подождите, фото ещё загружаются", "err");
    setSaving(true);
    try {
      const saved = await adminApi.saveProduct({
        ...p,
        slug: p.slug.trim() || slugify(p.name_ru) || `tovar-${Date.now()}`,
        sizes,
        specs: p.specs.filter((s) => s.label_ru.trim() && s.value.trim()),
        benefits_ru: p.benefits_ru.map((b) => b.trim()).filter(Boolean),
        benefits_ky: p.benefits_ky.map((b) => b.trim()).filter(Boolean),
      });
      toast(adminApi.isDemo ? "Сохранено (демо)" : "Сохранено! На сайте появится в течение минуты");
      if (!id) router.replace(`/admin/products/edit?id=${saved.id}`);
      else setP({ ...empty, ...saved });
    } catch (e: any) {
      toast(e.message, "err");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader2 className="mx-auto mt-16 h-8 w-8 animate-spin text-azure" />;

  return (
    <div className="pb-28">
      <button onClick={() => router.push("/admin/products")} className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-ink/60 hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Все товары
      </button>
      <h1 className="font-display text-3xl font-semibold">{id ? "Изменить товар" : "Новый товар"}</h1>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          {/* Фото */}
          <Card title="Фото" hint="Первое фото — главное, оно показывается в каталоге. Стрелками можно поменять порядок.">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {p.images.map((src, i) => (
                <div key={src + i} className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-sky-50 ring-1 ring-line">
                  <img src={assetUrl(src)} alt="" className="h-full w-full object-cover" />
                  {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-white">Главное</span>}
                  <div className="absolute inset-x-2 bottom-2 flex justify-between">
                    <div className="flex gap-1">
                      <IconBtn onClick={() => moveImg(i, -1)} label="Левее" disabled={i === 0}>
                        <ArrowLeft className="h-3.5 w-3.5" />
                      </IconBtn>
                      <IconBtn onClick={() => moveImg(i, 1)} label="Правее" disabled={i === p.images.length - 1}>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </IconBtn>
                    </div>
                    <IconBtn onClick={() => removeImg(i)} label="Удалить фото" danger>
                      <X className="h-3.5 w-3.5" />
                    </IconBtn>
                  </div>
                </div>
              ))}
              {Array.from({ length: uploading }).map((_, i) => (
                <div key={`u${i}`} className="grid aspect-[4/3] place-items-center rounded-2xl bg-sky-50">
                  <Loader2 className="h-6 w-6 animate-spin text-azure" />
                </div>
              ))}
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-sky-200 text-sm font-bold text-azure transition hover:border-azure hover:bg-sky-50"
              >
                <ImagePlus className="h-6 w-6" /> Добавить фото
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => onFiles(e.target.files)} />
          </Card>

          {/* Тексты */}
          <Card
            title="Описание"
            right={
              <div className="flex rounded-full border border-line p-0.5 text-xs font-bold">
                {(["ru", "ky"] as const).map((l) => (
                  <button key={l} type="button" onClick={() => setLang(l)} className={`rounded-full px-3 py-1.5 ${lang === l ? "bg-ink text-white" : "text-ink/60"}`}>
                    {l === "ru" ? "Русский" : "Кыргызча"}
                  </button>
                ))}
              </div>
            }
            hint={lang === "ky" ? "Кыргызча необязательно: если поле пустое, на кыргызской версии сайта покажется русский текст." : undefined}
          >
            <Field label={`Название${lang === "ru" ? " *" : ""}`}>
              <input className="input" value={text("name")} onChange={(e) => onName(e.target.value)} placeholder={lang === "ru" ? "Например: Подушка «Лайм»" : "Мисалы: «Лайм» жаздыгы"} />
            </Field>
            <Field label="Коротко (одна строка под названием)">
              <input className="input" value={text("tagline")} onChange={(e) => set(f("tagline"), e.target.value as any)} placeholder="Мягкая, бамбуковое волокно" />
            </Field>
            <Field label="Подробное описание">
              <textarea className="input min-h-[120px]" value={text("description")} onChange={(e) => set(f("description"), e.target.value as any)} placeholder="Чем хорош товар, для кого, какие есть цвета…" />
            </Field>
            <Field label="Польза — каждая с новой строки" hint="Показываются значками на странице товара">
              <textarea
                className="input min-h-[96px]"
                value={(lang === "ru" ? p.benefits_ru : p.benefits_ky).join("\n")}
                onChange={(e) => set(lang === "ru" ? "benefits_ru" : "benefits_ky", e.target.value.split("\n"))}
                placeholder={"Поддержка шеи\nМожно стирать\nГипоаллергенно"}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Наполнитель / состав">
                <input className="input" value={text("filling")} onChange={(e) => set(f("filling"), e.target.value as any)} placeholder="Лебяжий пух, холлофайбер…" />
              </Field>
              <Field label="Ткань / чехол">
                <input className="input" value={text("cover")} onChange={(e) => set(f("cover"), e.target.value as any)} placeholder="Хлопок, сатин, жаккард…" />
              </Field>
            </div>
            <Field label="Уход">
              <input className="input" value={text("care")} onChange={(e) => set(f("care"), e.target.value as any)} placeholder="Стирка при 30 °C, не отбеливать" />
            </Field>
          </Card>

          {/* Размеры */}
          <Card title="Размеры и цены *" hint="Если размер один — напишите, например, «Стандарт» или «Набор». Старая цена — для скидки (будет зачёркнута).">
            <div className="space-y-2">
              <div className="hidden grid-cols-[1fr_120px_120px_40px] gap-2 px-1 text-xs font-bold uppercase tracking-wide text-ink/45 sm:grid">
                <span>Размер</span>
                <span>Цена, сом</span>
                <span>Старая цена</span>
              </div>
              {p.sizes.map((s, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_40px] gap-2 sm:grid-cols-[1fr_120px_120px_40px]">
                  <input className="input col-span-3 sm:col-span-1" placeholder="50×70" value={s.label} onChange={(e) => setSize(i, { label: e.target.value })} />
                  <input className="input" type="number" min={0} inputMode="numeric" placeholder="Цена" value={s.price || ""} onChange={(e) => setSize(i, { price: Number(e.target.value) })} />
                  <input className="input" type="number" min={0} inputMode="numeric" placeholder="—" value={s.old_price || ""} onChange={(e) => setSize(i, { old_price: e.target.value ? Number(e.target.value) : null })} />
                  <button type="button" onClick={() => set("sizes", p.sizes.filter((_, k) => k !== i))} className="grid place-items-center rounded-2xl text-ink/40 hover:bg-coral-50 hover:text-coral" aria-label="Удалить размер">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => set("sizes", [...p.sizes, { label: "", price: 0, old_price: null }])} className="chip mt-2">
                <Plus className="h-4 w-4" /> Добавить размер
              </button>
            </div>
          </Card>

          {/* Характеристики */}
          <Card title="Характеристики" hint="Любые параметры: бренд, высота, вес, цвет, что в комплекте.">
            <div className="space-y-2">
              {p.specs.map((s, i) => (
                <div key={i} className="grid grid-cols-[1fr_1fr_40px] gap-2">
                  {lang === "ru" ? (
                    <input className="input" placeholder="Например: Высота" value={s.label_ru} onChange={(e) => setSpec(i, { label_ru: e.target.value })} />
                  ) : (
                    <input className="input" placeholder={s.label_ru || "Аталышы"} value={s.label_ky ?? ""} onChange={(e) => setSpec(i, { label_ky: e.target.value })} />
                  )}
                  <input className="input" placeholder="12 см" value={s.value} onChange={(e) => setSpec(i, { value: e.target.value })} />
                  <button type="button" onClick={() => set("specs", p.specs.filter((_, k) => k !== i))} className="grid place-items-center rounded-2xl text-ink/40 hover:bg-coral-50 hover:text-coral" aria-label="Удалить">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => set("specs", [...p.specs, { label_ru: "", label_ky: "", value: "" }])} className="chip mt-2">
                <Plus className="h-4 w-4" /> Добавить характеристику
              </button>
            </div>
          </Card>
        </div>

        {/* Правая колонка */}
        <div className="space-y-6">
          <Card title="Показ на сайте">
            <Toggle checked={p.is_active} onChange={(v) => set("is_active", v)} label="Показывать на сайте" hint="Выключите, если товар закончился" />
            <Toggle checked={p.is_featured} onChange={(v) => set("is_featured", v)} label="Хит / рекомендуем" hint="Попадёт на главную страницу" />
            <Toggle checked={p.is_new} onChange={(v) => set("is_new", v)} label="Новинка" hint="Красная метка «Новинка»" />
          </Card>

          <Card title="Категория">
            <select className="input" value={p.category_id ?? ""} onChange={(e) => set("category_id", e.target.value || null)}>
              <option value="">— без категории —</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_ru}
                </option>
              ))}
            </select>
          </Card>

          <Card title="Жёсткость" hint="Только для подушек. Для остальных товаров — «Не показывать».">
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => set("firmness", null)} className={`chip ${!p.firmness ? "chip-active" : ""}`}>
                Не показывать
              </button>
              {FIRMNESS.map((l, i) => (
                <button type="button" key={l} onClick={() => set("firmness", i + 1)} className={`chip ${p.firmness === i + 1 ? "chip-active" : ""}`}>
                  {l}
                </button>
              ))}
            </div>
          </Card>

          <Card title="Дополнительно">
            <Field label="Цвет модели" hint="Кружок-образец в карточке товара">
              <div className="flex items-center gap-3">
                <input type="color" value={p.color} onChange={(e) => set("color", e.target.value)} className="h-12 w-16 cursor-pointer rounded-xl border border-line bg-white p-1" />
                <input className="input" value={p.color} onChange={(e) => set("color", e.target.value)} />
              </div>
            </Field>
            <Field label="Порядок в каталоге" hint="Меньше число — выше в списке">
              <input className="input" type="number" value={p.sort} onChange={(e) => set("sort", Number(e.target.value))} />
            </Field>
            <Field label="Адрес страницы" hint="Латиницей, без пробелов. Заполняется сам из названия.">
              <input
                className="input font-mono text-sm"
                value={p.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value));
                }}
              />
            </Field>
          </Card>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-end gap-3 px-4 py-3 md:px-8">
          {id && p.slug && (
            <a href={`${BASE_PATH}/ru/product/${p.slug}/`} target="_blank" className="mr-auto text-sm font-semibold text-azure hover:underline">
              Открыть на сайте ↗
            </a>
          )}
          <button type="button" onClick={() => router.push("/admin/products")} className="btn btn-outline !px-5 !py-3">
            <span>Отмена</span>
          </button>
          <button type="button" onClick={save} disabled={saving} className="btn btn-primary !px-6 !py-3">
            <span className="flex items-center gap-2">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Сохранить
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Card({ title, hint, right, children }: { title: string; hint?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-[28px] border border-line bg-white p-5 md:p-6">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold">{title}</h2>
          {hint && <p className="mt-1 text-sm text-ink/55">{hint}</p>}
        </div>
        {right}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-ink/45">{hint}</span>}
    </label>
  );
}

function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 text-left">
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-xs text-ink/50">{hint}</span>}
      </span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? "bg-azure" : "bg-line"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? "left-6" : "left-1"}`} />
      </span>
    </button>
  );
}

function IconBtn({ children, onClick, label, disabled, danger }: { children: React.ReactNode; onClick: () => void; label: string; disabled?: boolean; danger?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid h-7 w-7 place-items-center rounded-full bg-white/90 shadow transition disabled:opacity-30 ${danger ? "hover:bg-coral hover:text-white" : "hover:bg-ink hover:text-white"}`}
    >
      {children}
    </button>
  );
}
