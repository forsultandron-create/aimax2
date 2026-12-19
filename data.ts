import "server-only";
import { isDemo, supabase } from "./supabase";
import { demoCategories, demoProducts, demoSettings } from "./demo-data";
import type { Category, Product, Settings } from "./types";

/* Данные для витрины. Читаются на сервере; RLS в Supabase отдаёт только активные товары. */

export async function getCategories(): Promise<Category[]> {
  if (isDemo) return demoCategories;
  const { data, error } = await supabase!.from("categories").select("*").order("sort");
  if (error) {
    console.error("getCategories", error.message);
    return [];
  }
  return data as Category[];
}

export async function getProducts(): Promise<Product[]> {
  if (isDemo) return demoProducts.filter((p) => p.is_active);
  const { data, error } = await supabase!
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("sort")
    .order("created_at", { ascending: false });
  if (error) {
    console.error("getProducts", error.message);
    return [];
  }
  return (data as Product[]).map(normalize);
}

export async function getProduct(slug: string): Promise<Product | null> {
  if (isDemo) return demoProducts.find((p) => p.slug === slug) ?? null;
  const { data, error } = await supabase!
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();
  if (error) console.error("getProduct", error.message);
  return data ? normalize(data as Product) : null;
}

export async function getSettings(): Promise<Settings> {
  if (isDemo) return demoSettings;
  const { data } = await supabase!.from("settings").select("data").eq("id", 1).maybeSingle();
  return { ...demoSettings, ...((data?.data as Partial<Settings>) ?? {}) };
}

function normalize(p: Product): Product {
  return {
    ...p,
    images: p.images ?? [],
    sizes: (p.sizes ?? []).map((s) => ({ ...s, price: Number(s.price) })),
    specs: p.specs ?? [],
    benefits_ru: p.benefits_ru ?? [],
    benefits_ky: p.benefits_ky ?? [],
  };
}
