// Генерирует supabase/seed.sql из lib/demo-data.ts:  node --experimental-strip-types scripts/make-seed.mjs
import { writeFileSync } from "node:fs";
const { demoCategories, demoProducts, demoSettings } = await import("../lib/demo-data.ts");

const q = (v) => (v === null || v === undefined || v === "" ? "null" : `'${String(v).replace(/'/g, "''")}'`);
const arr = (a) => `array[${(a || []).map(q).join(",")}]::text[]`;
const js = (o) => `'${JSON.stringify(o).replace(/'/g, "''")}'::jsonb`;

let sql = `-- Примеры товаров (фото из папки public/demo). Цены и характеристики — ПРИМЕРЫ, замените в админке.
-- Запускать ПОСЛЕ schema.sql. Можно не запускать и добавить товары с нуля через /admin.

`;
for (const c of demoCategories) {
  sql += `insert into public.categories (slug, name_ru, name_ky, sort) values (${q(c.slug)}, ${q(c.name_ru)}, ${q(c.name_ky)}, ${c.sort}) on conflict (slug) do nothing;\n`;
}
sql += "\n";
for (const p of demoProducts) {
  const cat = demoCategories.find((c) => c.id === p.category_id);
  sql += `insert into public.products (slug, category_id, name_ru, name_ky, tagline_ru, tagline_ky, description_ru, description_ky, benefits_ru, benefits_ky, filling_ru, filling_ky, cover_ru, cover_ky, care_ru, care_ky, firmness, color, images, sizes, specs, is_active, is_featured, is_new, sort)
values (${q(p.slug)}, (select id from public.categories where slug = ${q(cat?.slug)}), ${q(p.name_ru)}, ${q(p.name_ky)}, ${q(p.tagline_ru)}, ${q(p.tagline_ky)}, ${q(p.description_ru)}, ${q(p.description_ky)}, ${arr(p.benefits_ru)}, ${arr(p.benefits_ky)}, ${q(p.filling_ru)}, ${q(p.filling_ky)}, ${q(p.cover_ru)}, ${q(p.cover_ky)}, ${q(p.care_ru)}, ${q(p.care_ky)}, ${p.firmness ?? "null"}, ${q(p.color)}, ${arr(p.images)}, ${js(p.sizes)}, ${js(p.specs)}, ${p.is_active}, ${p.is_featured}, ${p.is_new}, ${p.sort})
on conflict (slug) do nothing;\n\n`;
}
sql += `update public.settings set data = ${js(demoSettings)} where id = 1 and data = '{}'::jsonb;\n`;
writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql);
console.log("seed.sql written:", demoProducts.length, "products");
