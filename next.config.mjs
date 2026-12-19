/**
 * Обычный режим (Vercel, npm run dev / start) — полноценный сайт с обновлением товаров из Supabase.
 * STATIC_EXPORT=1 — статическая версия для GitHub Pages (демо-просмотр), собирается в папку out/.
 */
const isExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  basePath,
  ...(isExport ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
};

export default nextConfig;
