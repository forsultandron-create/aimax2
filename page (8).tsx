import Link from "next/link";
import { ArrowRight, Boxes, MessageCircle, Truck, Store, Wallet } from "lucide-react";
import { Hero } from "@/components/shop/Hero";
import { ProductCard } from "@/components/shop/ProductCard";
import { SectionTitle } from "@/components/shop/SectionTitle";
import { Materials } from "@/components/shop/Materials";
import { Faq } from "@/components/shop/Faq";
import { WhatsAppIcon } from "@/components/shop/Icons";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { getDict, isLang, tr } from "@/lib/i18n";
import { mainImage, waLink } from "@/lib/format";
import type { Lang } from "@/lib/types";

export const revalidate = 30;

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: l } = await params;
  const lang = (isLang(l) ? l : "ru") as Lang;
  const t = getDict(lang);
  const [products, categories, settings] = await Promise.all([getProducts(), getCategories(), getSettings()]);
  const featured = products.filter((p) => p.is_featured);
  const heroProducts = (featured.length ? featured : products).slice(0, 6);
  const perkIcons = [Boxes, Truck, MessageCircle];

  return (
    <>
      <Hero lang={lang} products={heroProducts} settings={settings} />

      {/* Преимущества */}
      <section className="container-x">
        <div className="grid gap-4 rounded-[32px] bg-ink p-6 text-white md:grid-cols-3 md:p-8">
          {t.perks.map((p, i) => {
            const Icon = perkIcons[i];
            return (
              <div key={i} className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/10">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-display font-semibold">{p.t}</p>
                  <p className="mt-1 text-sm text-white/65">{p.d}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Категории */}
      <section className="container-x mt-24">
        <SectionTitle label={t.nav.catalog} title={t.categoriesTitle} sub={t.categoriesSub} />
        <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {categories.map((c, i) => {
            const first = products.find((p) => p.category_id === c.id);
            const count = products.filter((p) => p.category_id === c.id).length;
            return (
              <Link
                key={c.id}
                href={`/${lang}/catalog?cat=${c.slug}`}
                className={`group relative overflow-hidden rounded-[28px] bg-sky-50 ${i === 0 ? "col-span-2 md:col-span-1" : ""}`}
              >
                <div className="aspect-[4/5]">
                  {first && <img src={mainImage(first)} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-ink-900/80 via-ink-900/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-5 text-white">
                  <div>
                    <p className="font-display text-lg font-semibold leading-tight">{tr(c, "name", lang)}</p>
                    <p className="mt-1 text-xs text-white/70">{t.catalog.count(count)}</p>
                  </div>
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/15 backdrop-blur transition group-hover:bg-white group-hover:text-ink">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Популярные */}
      {featured.length > 0 && (
        <section className="container-x mt-24">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionTitle label={t.featuredLabel} title={t.featuredTitle} sub={t.featuredSub} />
            <Link href={`/${lang}/catalog`} className="btn btn-outline self-start md:self-auto">
              <span className="flex items-center gap-2">
                {t.allProducts} <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.slice(0, 6).map((p) => (
              <ProductCard key={p.id} p={p} lang={lang} />
            ))}
          </div>
        </section>
      )}

      {/* Материалы */}
      <section id="materials" className="container-x mt-24 scroll-mt-24">
        <SectionTitle label={t.materials.label} title={t.materials.title} sub={t.materials.sub} />
        <Materials lang={lang} />
      </section>

      {/* Доставка */}
      <section id="delivery" className="container-x mt-24 scroll-mt-24">
        <SectionTitle label={t.deliveryLabel} title={t.deliveryTitle} />
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { icon: Truck, title: t.delivery.courier, text: lang === "ky" ? settings.delivery_ky || settings.delivery_ru : settings.delivery_ru },
            {
              icon: Store,
              title: t.delivery.pickup,
              text: `${lang === "ky" ? settings.address_ky || settings.address_ru : settings.address_ru}. ${lang === "ky" ? settings.hours_ky || settings.hours_ru : settings.hours_ru}`,
            },
            { icon: Wallet, title: t.delivery.payment, text: lang === "ky" ? settings.payment_ky || settings.payment_ru : settings.payment_ru },
          ].map((c, i) => (
            <div key={i} className="rounded-[28px] border border-line p-7">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-50 text-azure">
                <c.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold">{c.title}</h3>
              <p className="mt-2 leading-relaxed text-ink/65">{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="container-x mt-24 grid scroll-mt-24 gap-10 lg:grid-cols-[.8fr_1.2fr]">
        <SectionTitle label={t.faqLabel} title={t.faqTitle} />
        <Faq lang={lang} />
      </section>

      {/* CTA */}
      <section className="container-x mt-24">
        <div className="relative overflow-hidden rounded-[36px] bg-azure px-7 py-12 text-white md:px-14 md:py-16">
          <div className="outline-word pointer-events-none absolute -bottom-10 right-0 select-none font-display text-[160px] font-extrabold leading-none [-webkit-text-stroke:1.5px_rgba(255,255,255,.18)]">
            {settings.shop_name}
          </div>
          <div className="relative max-w-xl">
            <h2 className="font-display text-3xl font-semibold leading-tight md:text-4xl">{t.perks[2].t}</h2>
            <p className="mt-3 text-lg text-white/80">{t.perks[2].d}</p>
            <a href={waLink(settings, "")} target="_blank" rel="noreferrer" className="btn btn-light mt-8">
              <span className="flex items-center gap-2">
                <WhatsAppIcon className="h-4 w-4" /> {t.hero.whatsapp}
              </span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
