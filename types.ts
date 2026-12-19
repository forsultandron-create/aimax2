export type Lang = "ru" | "ky";

export type Category = {
  id: string;
  slug: string;
  name_ru: string;
  name_ky: string | null;
  sort: number;
};

export type SizeOption = {
  label: string; // "50×70", "1,5-спальное 140×205", "Набор"
  price: number; // сом
  old_price?: number | null; // зачёркнутая цена
};

export type Spec = {
  label_ru: string;
  label_ky?: string | null;
  value: string;
};

export type Product = {
  id: string;
  slug: string;
  category_id: string | null;
  name_ru: string;
  name_ky: string | null;
  tagline_ru: string | null;
  tagline_ky: string | null;
  description_ru: string | null;
  description_ky: string | null;
  benefits_ru: string[];
  benefits_ky: string[];
  filling_ru: string | null; // наполнитель / состав
  filling_ky: string | null;
  cover_ru: string | null; // ткань, чехол
  cover_ky: string | null;
  care_ru: string | null;
  care_ky: string | null;
  firmness: number | null; // 1..5, только для подушек
  color: string; // цвет-образец модели
  images: string[]; // первая — главная
  sizes: SizeOption[];
  specs: Spec[];
  is_active: boolean;
  is_featured: boolean;
  is_new: boolean;
  sort: number;
  created_at?: string;
};

export type OrderItem = {
  product_id: string;
  name: string;
  size: string;
  price: number;
  qty: number;
  image?: string | null;
};

export type OrderStatus = "new" | "confirmed" | "shipped" | "done" | "cancelled";

export type Order = {
  id: string;
  number: number;
  customer_name: string;
  phone: string;
  address: string | null;
  delivery: "courier" | "pickup" | string | null;
  comment: string | null;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  lang: string | null;
  created_at: string;
};

export type Settings = {
  shop_name: string;
  phone: string; // для звонков, как показывать: "0700 123 456"
  whatsapp: string; // только цифры с кодом: 996700123456
  instagram: string; // имя без @
  telegram: string; // имя без @
  address_ru: string;
  address_ky: string;
  hours_ru: string;
  hours_ky: string;
  delivery_ru: string;
  delivery_ky: string;
  payment_ru: string;
  payment_ky: string;
  promo_ru: string; // плашка на главной
  promo_ky: string;
};

export type CartItem = {
  key: string; // productId + size
  product_id: string;
  slug: string;
  name_ru: string;
  name_ky: string | null;
  size: string;
  price: number;
  qty: number;
  image: string | null;
};
