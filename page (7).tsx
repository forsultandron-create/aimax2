import { Suspense } from "react";
import type { Metadata } from "next";
import { CatalogView } from "@/components/shop/CatalogView";
import { getCategories, getProducts } from "@/lib/data";
import { getDict, isLang } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export const revalidate = 30;

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDict(isLang(lang) ? lang : "ru").catalog.title };
}

export default async function CatalogPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: l } = await params;
  const lang = (isLang(l) ? l : "ru") as Lang;
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  return (
    <section className="container-x pt-10">
      <span className="section-label">{getDict(lang).nav.catalog}</span>
      <h1 className="h2 mt-4">{getDict(lang).catalog.title}</h1>
      <Suspense fallback={<div className="mt-10 h-96 animate-pulse rounded-[28px] bg-sky-50" />}>
        <CatalogView lang={lang} products={products} categories={categories} />
      </Suspense>
    </section>
  );
}
