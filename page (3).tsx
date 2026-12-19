"use client";

import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { useToast } from "@/components/admin/AdminShell";
import type { Settings } from "@/lib/types";

const FIELDS: { key: keyof Settings; label: string; hint?: string; textarea?: boolean; pair?: keyof Settings }[] = [
  { key: "shop_name", label: "Название магазина" },
  { key: "phone", label: "Телефон (как показывать на сайте)", hint: "Например: 0700 123 456" },
  { key: "whatsapp", label: "Номер WhatsApp", hint: "Только цифры с кодом страны: 996700123456" },
  { key: "instagram", label: "Instagram", hint: "Имя без @, например bulut.kg. Пусто — не показывать" },
  { key: "telegram", label: "Telegram", hint: "Имя без @. Пусто — не показывать" },
  { key: "promo_ru", label: "Плашка на главной", pair: "promo_ky", hint: "Короткое объявление рядом с фото, например про скидку" },
  { key: "address_ru", label: "Адрес / самовывоз", pair: "address_ky" },
  { key: "hours_ru", label: "Режим работы", pair: "hours_ky" },
  { key: "delivery_ru", label: "Доставка", pair: "delivery_ky", textarea: true },
  { key: "payment_ru", label: "Оплата", pair: "payment_ky", textarea: true },
];

export default function AdminSettings() {
  const toast = useToast();
  const [s, setS] = useState<Settings | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    adminApi.getSettings().then(setS).catch((e) => toast(e.message, "err"));
  }, []);

  const save = async () => {
    if (!s) return;
    setBusy(true);
    try {
      await adminApi.saveSettings({ ...s, whatsapp: s.whatsapp.replace(/\D/g, ""), instagram: s.instagram.replace(/^@/, ""), telegram: s.telegram.replace(/^@/, "") });
      toast("Настройки сохранены");
    } catch (e: any) {
      toast(e.message, "err");
    } finally {
      setBusy(false);
    }
  };

  if (!s) return <Loader2 className="mx-auto mt-16 h-8 w-8 animate-spin text-azure" />;

  return (
    <div className="max-w-4xl pb-10">
      <h1 className="font-display text-3xl font-semibold">Настройки магазина</h1>
      <p className="mt-2 text-ink/60">Контакты, адрес и тексты о доставке. Они показываются на всех страницах сайта.</p>
      <div className="mt-6 space-y-4 rounded-[28px] border border-line bg-white p-5 md:p-7">
        {FIELDS.map((f) => {
          const Input = f.textarea ? "textarea" : "input";
          return (
            <div key={f.key} className={f.pair ? "grid gap-3 md:grid-cols-2" : ""}>
              <label className="block">
                <span className="label">
                  {f.label}
                  {f.pair ? " — рус." : ""}
                </span>
                <Input className={`input ${f.textarea ? "min-h-[84px]" : ""}`} value={s[f.key]} onChange={(e: any) => setS({ ...s, [f.key]: e.target.value })} />
                {f.hint && <span className="mt-1 block text-xs text-ink/45">{f.hint}</span>}
              </label>
              {f.pair && (
                <label className="block">
                  <span className="label">{f.label} — кырг.</span>
                  <Input className={`input ${f.textarea ? "min-h-[84px]" : ""}`} value={s[f.pair]} onChange={(e: any) => setS({ ...s, [f.pair!]: e.target.value })} />
                </label>
              )}
            </div>
          );
        })}
        <button onClick={save} disabled={busy} className="btn btn-primary">
          <span className="flex items-center gap-2">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Сохранить</span>
        </button>
      </div>
      {adminApi.isDemo && (
        <button
          onClick={() => {
            if (confirm("Сбросить демо-данные в этом браузере?")) {
              adminApi.resetDemo();
              location.reload();
            }
          }}
          className="mt-6 text-sm font-semibold text-coral hover:underline"
        >
          Сбросить демо-данные
        </button>
      )}
    </div>
  );
}
