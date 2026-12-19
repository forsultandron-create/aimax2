"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Logo } from "./Logo";
import { useCart } from "./CartProvider";
import { getDict } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function Header({ lang, shopName }: { lang: Lang; shopName: string }) {
  const t = getDict(lang);
  const { count, setOpen } = useCart();
  const pathname = usePathname() || `/${lang}`;
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => setMenu(false), [pathname]);

  const switchTo = (l: Lang) => pathname.replace(/^\/(ru|ky)(?=\/|$)/, `/${l}`);
  const links = [
    { href: `/${lang}/catalog`, label: t.nav.catalog },
    { href: `/${lang}#materials`, label: t.nav.materials },
    { href: `/${lang}#delivery`, label: t.nav.delivery },
    { href: `/${lang}#faq`, label: t.nav.faq },
  ];

  return (
    <header className={`sticky top-0 z-40 border-b transition ${scrolled ? "border-line bg-white/90 backdrop-blur-md" : "border-transparent bg-white"}`}>
      <div className="container-x flex h-[68px] items-center justify-between gap-4">
        <Link href={`/${lang}`} aria-label={shopName}>
          <Logo name={shopName} />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-[15px] font-semibold text-ink/70 transition hover:text-ink">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full border border-line p-0.5 text-xs font-bold">
            {(["ru", "ky"] as Lang[]).map((l) => (
              <Link
                key={l}
                href={switchTo(l)}
                className={`rounded-full px-2.5 py-1.5 transition ${l === lang ? "bg-ink text-white" : "text-ink/60 hover:text-ink"}`}
              >
                {getDict(l).langShort}
              </Link>
            ))}
          </div>
          <button
            onClick={() => setOpen(true)}
            className="relative grid h-11 w-11 place-items-center rounded-full bg-sky-50 text-ink transition hover:bg-sky-100"
            aria-label={t.cart.title}
          >
            <ShoppingBag className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
          <button className="grid h-11 w-11 place-items-center rounded-full md:hidden" onClick={() => setMenu((v) => !v)} aria-label="Menu">
            {menu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {menu && (
        <nav className="border-t border-line bg-white md:hidden">
          <div className="container-x flex flex-col py-3">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="py-3 font-display text-lg font-semibold text-ink" onClick={() => setMenu(false)}>
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
