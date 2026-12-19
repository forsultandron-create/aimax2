import type { Metadata } from "next";
import { CheckoutForm } from "@/components/shop/CheckoutForm";
import { getSettings } from "@/lib/data";
import { getDict, isLang } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export const metadata: Metadata = { title: "Заказ", robots: { index: false } };

export default async function CheckoutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: l } = await params;
  const lang = (isLang(l) ? l : "ru") as Lang;
  const settings = await getSettings();
  return (
    <section className="container-x pt-10">
      <h1 className="h2">{getDict(lang).checkout.title}</h1>
      <CheckoutForm settings={settings} />
    </section>
  );
}
