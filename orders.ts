"use client";

import { isDemo, supabase } from "./supabase";
import type { CartItem, Lang, Order } from "./types";

export const DEMO_ORDERS_KEY = "bulut_demo_orders";

export type NewOrder = {
  customer_name: string;
  phone: string;
  address: string;
  delivery: "courier" | "pickup";
  comment: string;
  items: CartItem[];
  lang: Lang;
};

/**
 * Создаёт заказ. В Supabase вызывается функция place_order: она сама берёт цены
 * из базы (покупатель не может подменить цену) и возвращает номер заказа.
 */
export async function placeOrder(o: NewOrder): Promise<{ number: number; total: number }> {
  if (isDemo) {
    const orders: Order[] = JSON.parse(localStorage.getItem(DEMO_ORDERS_KEY) || "[]");
    const number = (orders[0]?.number ?? 1000) + 1;
    const total = o.items.reduce((s, i) => s + i.price * i.qty, 0);
    const order: Order = {
      id: crypto.randomUUID(),
      number,
      customer_name: o.customer_name,
      phone: o.phone,
      address: o.address,
      delivery: o.delivery,
      comment: o.comment,
      items: o.items.map((i) => ({ product_id: i.product_id, name: i.name_ru, size: i.size, price: i.price, qty: i.qty, image: i.image })),
      total,
      status: "new",
      lang: o.lang,
      created_at: new Date().toISOString(),
    };
    localStorage.setItem(DEMO_ORDERS_KEY, JSON.stringify([order, ...orders]));
    return { number, total };
  }
  const { data, error } = await supabase!.rpc("place_order", {
    p_customer_name: o.customer_name,
    p_phone: o.phone,
    p_address: o.address,
    p_delivery: o.delivery,
    p_comment: o.comment,
    p_items: o.items.map((i) => ({ product_id: i.product_id, size: i.size, qty: i.qty })),
    p_lang: o.lang,
  });
  if (error) throw error;
  return data as { number: number; total: number };
}
