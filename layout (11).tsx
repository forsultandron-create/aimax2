import { notFound } from "next/navigation";
import { CartProvider } from "@/components/shop/CartProvider";
import { Header } from "@/components/shop/Header";
import { Footer } from "@/components/shop/Footer";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { getCategories, getSettings } from "@/lib/data";
import { getDict, isLang, LANGS } from "@/lib/i18n";
import { isDemo } from "@/lib/supabase";

export const revalidate = 30;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function ShopLayout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  return (
    <CartProvider lang={lang}>
      {isDemo && <div className="bg-coral px-4 py-2 text-center text-xs font-semibold text-white">{getDict(lang).demo}</div>}
      <Header lang={lang} shopName={settings.shop_name} />
      <main>{children}</main>
      <Footer lang={lang} settings={settings} categories={categories} />
      <CartDrawer />
    </CartProvider>
  );
}
