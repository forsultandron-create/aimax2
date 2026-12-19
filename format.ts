import type { Lang, Product, Settings } from "./types";

export function money(n: number): string {
  return `${Math.round(n).toLocaleString("ru-RU").replace(/\u00a0/g, " ")} сом`;
}

export function minPrice(p: Product): number {
  if (!p.sizes?.length) return 0;
  return Math.min(...p.sizes.map((s) => Number(s.price) || 0));
}

export function waLink(settings: Settings, text: string): string {
  const num = (settings.whatsapp || "").replace(/\D/g, "");
  return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
}

export function telLink(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("996")) return `tel:+${digits}`;
  if (digits.startsWith("0")) return `tel:+996${digits.slice(1)}`;
  return `tel:+${digits}`;
}

/** Префикс адреса, если сайт открыт не с корня домена (например, GitHub Pages: /имя-репозитория). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** Добавляет BASE_PATH к локальным картинкам вида "/demo/..."; внешние ссылки (Supabase) не трогает. */
export function assetUrl(src?: string | null): string {
  if (!src) return `${BASE_PATH}/placeholder.svg`;
  return src.startsWith("/") && !src.startsWith("//") ? `${BASE_PATH}${src}` : src;
}

export function placeholderImage(): string {
  return assetUrl(null);
}

export function mainImage(p: Pick<Product, "images">): string {
  return assetUrl(p.images?.[0]);
}

export const langPath = (lang: Lang, path = "") => `/${lang}${path}`;
