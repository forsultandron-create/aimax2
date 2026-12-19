"use client";

import { isDemo, PHOTO_BUCKET, supabase } from "./supabase";
import { demoCategories, demoProducts, demoSettings } from "./demo-data";
import { DEMO_ORDERS_KEY } from "./orders";
import { blobToDataUrl, compressImage } from "./image";
import type { Category, Order, OrderStatus, Product, Settings } from "./types";

/* ---------- Демо-хранилище (localStorage), пока не подключён Supabase ---------- */

type DemoDB = { products: Product[]; categories: Category[]; settings: Settings };
const DB_KEY = "bulut_demo_db_v1";

function db(): DemoDB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  const init: DemoDB = { products: demoProducts, categories: demoCategories, settings: demoSettings };
  localStorage.setItem(DB_KEY, JSON.stringify(init));
  return init;
}
function saveDb(d: DemoDB) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(d));
  } catch {
    throw new Error("В демо-режиме закончилось место в браузере. Подключите Supabase, чтобы хранить фото.");
  }
}
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()));

function friendly(e: any): Error {
  const msg: string = e?.message || String(e);
  if (e?.code === "23505" || msg.includes("duplicate key")) return new Error("Такой адрес страницы (slug) уже занят — измените его.");
  if (msg.includes("Invalid login credentials")) return new Error("Неверная почта или пароль.");
  if (msg.includes("row-level security")) return new Error("Нет прав. Проверьте, что ваш аккаунт добавлен в таблицу admins.");
  return new Error(msg);
}

/* ---------- API админки ---------- */

export const adminApi = {
  isDemo,

  async getSessionEmail(): Promise<string | null> {
    if (isDemo) return localStorage.getItem("bulut_demo_admin") ? "demo@bulut" : null;
    const { data } = await supabase!.auth.getSession();
    return data.session?.user.email ?? null;
  },

  onAuthChange(cb: () => void): () => void {
    if (isDemo) return () => {};
    const { data } = supabase!.auth.onAuthStateChange(() => cb());
    return () => data.subscription.unsubscribe();
  },

  async signIn(email: string, password: string) {
    if (isDemo) {
      localStorage.setItem("bulut_demo_admin", "1");
      return;
    }
    const { error } = await supabase!.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw friendly(error);
  },

  async signOut() {
    if (isDemo) return localStorage.removeItem("bulut_demo_admin");
    await supabase!.auth.signOut();
  },

  async isAdmin(): Promise<boolean> {
    if (isDemo) return true;
    const { data, error } = await supabase!.rpc("is_admin");
    if (error) return false;
    return !!data;
  },

  /* Товары */
  async listProducts(): Promise<Product[]> {
    if (isDemo) return [...db().products].sort((a, b) => a.sort - b.sort);
    const { data, error } = await supabase!.from("products").select("*").order("sort").order("created_at", { ascending: false });
    if (error) throw friendly(error);
    return data as Product[];
  },

  async getProduct(id: string): Promise<Product | null> {
    if (isDemo) return db().products.find((p) => p.id === id) ?? null;
    const { data, error } = await supabase!.from("products").select("*").eq("id", id).maybeSingle();
    if (error) throw friendly(error);
    return data as Product | null;
  },

  async saveProduct(p: Product): Promise<Product> {
    const clean = { ...p, sizes: p.sizes.map((s) => ({ label: s.label.trim(), price: Number(s.price) || 0, old_price: s.old_price ? Number(s.old_price) : null })) };
    if (isDemo) {
      const d = db();
      if (d.products.some((x) => x.slug === clean.slug && x.id !== clean.id)) throw friendly({ code: "23505" });
      if (!clean.id) clean.id = uid();
      const i = d.products.findIndex((x) => x.id === clean.id);
      if (i >= 0) d.products[i] = clean;
      else d.products.push(clean);
      saveDb(d);
      return clean;
    }
    const { id, created_at, ...rest } = clean as any;
    const q = id ? supabase!.from("products").update(rest).eq("id", id).select().single() : supabase!.from("products").insert(rest).select().single();
    const { data, error } = await q;
    if (error) throw friendly(error);
    return data as Product;
  },

  async deleteProduct(p: Product) {
    if (isDemo) {
      const d = db();
      d.products = d.products.filter((x) => x.id !== p.id);
      return saveDb(d);
    }
    const { error } = await supabase!.from("products").delete().eq("id", p.id);
    if (error) throw friendly(error);
    // удаляем загруженные фото этого товара из хранилища
    const paths = p.images.map(storagePath).filter(Boolean) as string[];
    if (paths.length) await supabase!.storage.from(PHOTO_BUCKET).remove(paths);
  },

  async uploadImage(file: File): Promise<string> {
    const blob = await compressImage(file);
    if (isDemo) return blobToDataUrl(await compressImage(file, 900, 0.78));
    const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
    const path = `${new Date().toISOString().slice(0, 7)}/${uid()}.${ext}`;
    const { error } = await supabase!.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: blob.type || "image/jpeg", cacheControl: "31536000" });
    if (error) throw friendly(error);
    return supabase!.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  },

  async removeImage(url: string) {
    if (isDemo) return;
    const path = storagePath(url);
    if (path) await supabase!.storage.from(PHOTO_BUCKET).remove([path]);
  },

  /* Категории */
  async listCategories(): Promise<Category[]> {
    if (isDemo) return [...db().categories].sort((a, b) => a.sort - b.sort);
    const { data, error } = await supabase!.from("categories").select("*").order("sort");
    if (error) throw friendly(error);
    return data as Category[];
  },

  async saveCategory(c: Category): Promise<Category> {
    if (isDemo) {
      const d = db();
      if (d.categories.some((x) => x.slug === c.slug && x.id !== c.id)) throw friendly({ code: "23505" });
      const item = { ...c, id: c.id || uid() };
      const i = d.categories.findIndex((x) => x.id === item.id);
      if (i >= 0) d.categories[i] = item;
      else d.categories.push(item);
      saveDb(d);
      return item;
    }
    const { id, ...rest } = c;
    const q = id ? supabase!.from("categories").update(rest).eq("id", id).select().single() : supabase!.from("categories").insert(rest).select().single();
    const { data, error } = await q;
    if (error) throw friendly(error);
    return data as Category;
  },

  async deleteCategory(id: string) {
    if (isDemo) {
      const d = db();
      d.categories = d.categories.filter((x) => x.id !== id);
      d.products = d.products.map((p) => (p.category_id === id ? { ...p, category_id: null } : p));
      return saveDb(d);
    }
    const { error } = await supabase!.from("categories").delete().eq("id", id);
    if (error) throw friendly(error);
  },

  /* Заказы */
  async listOrders(): Promise<Order[]> {
    if (isDemo) return JSON.parse(localStorage.getItem(DEMO_ORDERS_KEY) || "[]");
    const { data, error } = await supabase!.from("orders").select("*").order("created_at", { ascending: false }).limit(300);
    if (error) throw friendly(error);
    return data as Order[];
  },

  async setOrderStatus(id: string, status: OrderStatus) {
    if (isDemo) {
      const orders: Order[] = JSON.parse(localStorage.getItem(DEMO_ORDERS_KEY) || "[]");
      localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(orders.map((o) => (o.id === id ? { ...o, status } : o))));
      return;
    }
    const { error } = await supabase!.from("orders").update({ status }).eq("id", id);
    if (error) throw friendly(error);
  },

  async deleteOrder(id: string) {
    if (isDemo) {
      const orders: Order[] = JSON.parse(localStorage.getItem(DEMO_ORDERS_KEY) || "[]");
      localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify(orders.filter((o) => o.id !== id)));
      return;
    }
    const { error } = await supabase!.from("orders").delete().eq("id", id);
    if (error) throw friendly(error);
  },

  /* Настройки */
  async getSettings(): Promise<Settings> {
    if (isDemo) return { ...demoSettings, ...db().settings };
    const { data } = await supabase!.from("settings").select("data").eq("id", 1).maybeSingle();
    return { ...demoSettings, ...((data?.data as Partial<Settings>) ?? {}) };
  },

  async saveSettings(s: Settings) {
    if (isDemo) {
      const d = db();
      d.settings = s;
      return saveDb(d);
    }
    const { error } = await supabase!.from("settings").upsert({ id: 1, data: s, updated_at: new Date().toISOString() });
    if (error) throw friendly(error);
  },

  resetDemo() {
    localStorage.removeItem(DB_KEY);
    localStorage.removeItem(DEMO_ORDERS_KEY);
  },
};

function storagePath(url: string): string | null {
  const marker = `/storage/v1/object/public/${PHOTO_BUCKET}/`;
  const i = url.indexOf(marker);
  return i >= 0 ? decodeURIComponent(url.slice(i + marker.length)) : null;
}
