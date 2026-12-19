import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Если ключи Supabase не заданы — сайт работает в демо-режиме на примерах товаров. */
export const isDemo = !url || !anon;

export const supabase: SupabaseClient | null = isDemo ? null : createClient(url!, anon!);

export const PHOTO_BUCKET = "products";
