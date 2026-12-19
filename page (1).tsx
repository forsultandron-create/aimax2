"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ClipboardList, Package, Plus, Settings } from "lucide-react";
import { adminApi } from "@/lib/admin-api";
import { money } from "@/lib/format";
import type { Order, Product } from "@/lib/types";

export default function AdminHome() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  useEffect(() => {
    adminApi.listOrders().then(setOrders).catch(() => {});
    adminApi.listProducts().then(setProducts).catch(() => {});
  }, []);
  const fresh = orders.filter((o) => o.status === "new");
  const cards = [
    { href: "/admin/orders", icon: ClipboardList, title: "Новые заказы", value: fresh.length, sub: fresh.length ? `на ${money(fresh.reduce((s, o) => s + Number(o.total), 0))}` : "пока нет" },
    { href: "/admin/products", icon: Package, title: "Товаров на сайте", value: products.filter((p) => p.is_active).length, sub: `всего ${products.length}` },
    { href: "/admin/settings", icon: Settings, title: "Контакты и доставка", value: "→", sub: "телефон, WhatsApp, адрес" },
  ];
  return (
    <div>
      <h1 className="font-display text-3xl font-semibold">Здравствуйте! 👋</h1>
      <p className="mt-2 text-ink/60">Здесь вы добавляете товары, смотрите заказы и меняете контакты магазина.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="rounded-[28px] border border-line bg-white p-6 transition hover:shadow-card">
            <c.icon className="h-6 w-6 text-azure" />
            <p className="mt-4 text-sm font-semibold text-ink/60">{c.title}</p>
            <p className="mt-1 font-display text-4xl font-bold">{c.value}</p>
            <p className="mt-1 text-sm text-ink/50">{c.sub}</p>
          </Link>
        ))}
      </div>
      <Link href="/admin/products/edit" className="btn btn-primary mt-8">
        <span className="flex items-center gap-2">
          <Plus className="h-4 w-4" /> Добавить товар
        </span>
      </Link>
    </div>
  );
}
