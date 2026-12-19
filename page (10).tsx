import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight } from "lucide-react";
import { ProductView } from "@/components/shop/ProductView";
import { ProductTabs } from "@/components/shop/ProductTabs";
import { ProductCard } from "@/components/shop/ProductCard";
import { getCategories, getProduct, getProducts, getSettings } from "@/lib/data";
import { getDict, isLang, tr } from "@/lib/i18n";
import { mainImage } from "@/lib/format";
import type { Lang } from "@/lib/types";

export const revalidate = 30;

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang: l, slug } = await params;
  const lang = (isLang(l) ? l : "ru") as Lang;
  const p = await getProduct(decodeURIComponent(slug));
  if (!p) return {};
  return {
    title: tr(p, "name", lang),
    description: tr(p, "tagline", lang) || tr(p, "description", lang)?.slice(0, 160),
    openGraph: { images: [mainImage(p)] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang: l, slug } = await params;
  const lang = (isLang(l) ? l : "ru") as Lang;
  const t = getDict(lang);
  const [p, categories, settings, all] = await Promise.all([getProduct(decodeURIComponent(slug)), getCategories(), getSettings(), getProducts()]);
  if (!p) notFound();
  const category = categories.find((c) => c.id === p.category_id);
  const related = all.filter((x) => x.id !== p.id && x.category_id === p.category_id).slice(0, 4);
  const more = related.length ? related : all.filter((x) => x.id !== p.id).slice(0, 4);

  return (
    <div className="container-x pt-6">
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-ink/50">
        <Link href={`/${lang}`} className="hover:text-ink">{t.nav.home}</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/${lang}/catalog`} className="hover:text-ink">{t.nav.catalog}</Link>
        {category && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/${lang}/catalog?cat=${category.slug}`} className="hover:text-ink">{tr(category, "name", lang)}</Link>
          </>
        )}
      </nav>

      <ProductView lang={lang} p={p} category={category} settings={settings} />
      <ProductTabs lang={lang} p={p} />

      {more.length > 0 && (
        <section className="mt-20">
          <h2 className="h2 !text-3xl">{t.product.related}</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {more.map((x) => (
              <ProductCard key={x.id} p={x} lang={lang} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
