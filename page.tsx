"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, MapPin, Phone, RefreshCw, Trash2, Store, MessageSquare } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { useToast } from "@/components/admin/AdminShell";
import { WhatsAppIcon } from "@/components/shop/Icons";
import { assetUrl, money, telLink } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const STATUSES: { id: OrderStatus; label: string; cls: string }[] = [
  { id: "new", label: "Новый", cls: "bg-coral text-white" },
  { id: "confirmed", label: "Подтверждён", cls: "bg-azure text-white" },
  { id: "shipped", label: "Отправлен", cls: "bg-amber-400 text-ink" },
  { id: "done", label: "Выполнен", cls: "bg-emerald-500 text-white" },
  { id: "cancelled", label: "Отменён", cls: "bg-slate-300 text-ink" },
];

function waNumber(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("996")) return d;
  if (d.startsWith("0")) return "996" + d.slice(1);
  return d.length === 9 ? "996" + d : d;
}

export default function AdminOrders() {
  const toast = useToast();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setOrders(await adminApi.listOrders());
    } catch (e: any) {
      toast(e.message, "err");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
    const id = setInterval(load, 60_000); // обновляем список раз в минуту
    return () => clearInterval(id);
  }, []);

  const list = useMemo(() => (orders ?? []).filter((o) => filter === "all" || o.status === filter), [orders, filter]);

  const setStatus = async (o: Order, status: OrderStatus) => {
    try {
      await adminApi.setOrderStatus(o.id, status);
      setOrders((x) => x!.map((y) => (y.id === o.id ? { ...y, status } : y)));
      toast(`Заказ №${o.number}: ${STATUSES.find((s) => s.id === status)?.label}`);
    } catch (e: any) {
      toast(e.message, "err");
    }
  };

  const remove = async (o: Order) => {
    if (!confirm(`Удалить заказ №${o.number}? Лучше поставить статус «Отменён».`)) return;
    try {
      await adminApi.deleteOrder(o.id);
      setOrders((x) => x!.filter((y) => y.id !== o.id));
    } catch (e: any) {
      toast(e.message, "err");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-semibold">Заказы</h1>
        <button onClick={load} className="chip">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} /> Обновить
        </button>
      </div>

      <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto">
        <button onClick={() => setFilter("all")} className={`chip shrink-0 ${filter === "all" ? "chip-active" : ""}`}>
          Все {orders ? `(${orders.length})` : ""}
        </button>
        {STATUSES.map((s) => {
          const n = (orders ?? []).filter((o) => o.status === s.id).length;
          return (
            <button key={s.id} onClick={() => setFilter(s.id)} className={`chip shrink-0 ${filter === s.id ? "chip-active" : ""}`}>
              {s.label} {n ? `(${n})` : ""}
            </button>
          );
        })}
      </div>

      {!orders ? (
        <Loader2 className="mx-auto mt-16 h-8 w-8 animate-spin text-azure" />
      ) : list.length === 0 ? (
        <div className="mt-8 rounded-[28px] bg-white p-12 text-center text-ink/60">Заказов нет. Когда покупатель оформит заказ на сайте, он появится здесь.</div>
      ) : (
        <ul className="mt-6 grid gap-4 lg:grid-cols-2">
          {list.map((o) => {
            const st = STATUSES.find((s) => s.id === o.status) ?? STATUSES[0];
            return (
              <li key={o.id} className="rounded-[28px] border border-line bg-white p-5 md:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-xl font-semibold">№{o.number}</p>
                    <p className="text-sm text-ink/50">{new Date(o.created_at).toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}</p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${st.cls}`}>{st.label}</span>
                </div>

                <div className="mt-4 space-y-1.5 text-[15px]">
                  <p className="font-bold">{o.customer_name}</p>
                  <div className="flex flex-wrap gap-2">
                    <a href={telLink(o.phone)} className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1.5 text-sm font-semibold hover:bg-sky-100">
                      <Phone className="h-3.5 w-3.5" /> {o.phone}
                    </a>
                    <a href={`https://wa.me/${waNumber(o.phone)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/10 px-3 py-1.5 text-sm font-semibold text-[#128C4A] hover:bg-[#25D366]/20">
                      <WhatsAppIcon className="h-3.5 w-3.5" /> WhatsApp
                    </a>
                  </div>
                  <p className="flex items-start gap-1.5 text-ink/70">
                    {o.delivery === "pickup" ? <Store className="mt-0.5 h-4 w-4 shrink-0" /> : <MapPin className="mt-0.5 h-4 w-4 shrink-0" />}
                    {o.delivery === "pickup" ? "Самовывоз" : `Доставка${o.address ? `: ${o.address}` : " (адрес не указан)"}`}
                  </p>
                  {o.comment && (
                    <p className="flex items-start gap-1.5 text-ink/70">
                      <MessageSquare className="mt-0.5 h-4 w-4 shrink-0" /> {o.comment}
                    </p>
                  )}
                </div>

                <ul className="mt-4 space-y-2 rounded-2xl bg-cream p-3">
                  {o.items.map((it, i) => (
                    <li key={i} className="flex items-center gap-3 text-sm">
                      {it.image ? <img src={assetUrl(it.image)} alt="" className="h-10 w-10 rounded-lg object-cover" /> : <span className="h-10 w-10 rounded-lg bg-sky-50" />}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{it.name}</span>
                        <span className="text-ink/50">
                          {it.size} × {it.qty}
                        </span>
                      </span>
                      <span className="font-bold">{money(Number(it.price) * it.qty)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="font-display text-2xl font-bold">{money(Number(o.total))}</span>
                  <div className="flex items-center gap-2">
                    <select value={o.status} onChange={(e) => setStatus(o, e.target.value as OrderStatus)} className="input !w-auto !py-2.5 text-sm font-semibold">
                      {STATUSES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <button onClick={() => remove(o)} className="grid h-10 w-10 place-items-center rounded-full text-ink/40 hover:bg-coral-50 hover:text-coral" aria-label="Удалить заказ">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
