import Link from "next/link";
import { Phone, MapPin, Clock } from "lucide-react";
import { Logo } from "./Logo";
import { InstagramIcon, TelegramIcon, WhatsAppIcon } from "./Icons";
import { getDict } from "@/lib/i18n";
import { telLink } from "@/lib/format";
import type { Category, Lang, Settings } from "@/lib/types";

export function Footer({ lang, settings, categories }: { lang: Lang; settings: Settings; categories: Category[] }) {
  const t = getDict(lang);
  const wa = settings.whatsapp?.replace(/\D/g, "");
  return (
    <footer id="contacts" className="mt-24 bg-ink-900 text-white">
      <div className="container-x grid gap-12 py-16 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo name={settings.shop_name} light />
          <p className="mt-4 font-display text-xl font-semibold">
            {t.tagline}
            <span className="text-coral">.</span>
          </p>
          <div className="mt-6 flex gap-2">
            {wa && (
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition hover:bg-[#25D366]" aria-label="WhatsApp">
                <WhatsAppIcon />
              </a>
            )}
            {settings.instagram && (
              <a href={`https://instagram.com/${settings.instagram}`} target="_blank" rel="noreferrer" className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition hover:bg-white/20" aria-label="Instagram">
                <InstagramIcon />
              </a>
            )}
            {settings.telegram && (
              <a href={`https://t.me/${settings.telegram}`} target="_blank" rel="noreferrer" className="grid h-11 w-11 place-items-center rounded-full bg-white/10 transition hover:bg-white/20" aria-label="Telegram">
                <TelegramIcon />
              </a>
            )}
          </div>
        </div>

        <div>
          <h4 className="mb-4 text-xs font-bold uppercase tracking-[.14em] text-white/50">{t.footer.contacts}</h4>
          {settings.phone && (
            <a href={telLink(settings.phone)} className="flex items-center gap-2 font-display text-lg font-semibold hover:text-sky">
              <Phone className="h-4 w-4" /> {settings.phone}
            </a>
          )}
          {wa && (
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer" className="mt-3 flex items-center gap-2 text-white/80 hover:text-white">
              <WhatsAppIcon className="h-4 w-4" /> WhatsApp
            </a>
          )}
        </div>

        <div>
          <h4 className="mb-4 text-xs font-bold uppercase tracking-[.14em] text-white/50">{t.footer.buyers}</h4>
          <ul className="space-y-2.5 text-white/80">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/${lang}/catalog?cat=${c.slug}`} className="hover:text-white">
                  {(lang === "ky" && c.name_ky) || c.name_ru}
                </Link>
              </li>
            ))}
            <li>
              <Link href={`/${lang}#faq`} className="hover:text-white">{t.nav.faq}</Link>
            </li>
          </ul>
        </div>

        <div className="space-y-5 text-white/80">
          <div>
            <h4 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-white/50">
              <MapPin className="h-3.5 w-3.5" /> {t.footer.address}
            </h4>
            <p>{lang === "ky" ? settings.address_ky || settings.address_ru : settings.address_ru}</p>
          </div>
          <div>
            <h4 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-white/50">
              <Clock className="h-3.5 w-3.5" /> {t.footer.hours}
            </h4>
            <p>{lang === "ky" ? settings.hours_ky || settings.hours_ru : settings.hours_ru}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col justify-between gap-2 py-6 text-sm text-white/50 md:flex-row">
          <span>
            © {new Date().getFullYear()} {settings.shop_name}. {t.footer.rights}
          </span>
          <span>Бишкек · KG</span>
        </div>
      </div>
    </footer>
  );
}
