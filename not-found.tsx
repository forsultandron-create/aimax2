import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[70vh] place-items-center px-6 text-center">
      <div>
        <p className="font-display text-7xl font-extrabold text-azure">404</p>
        <p className="mt-4 text-lg text-ink/60">Страница не найдена · Барак табылган жок</p>
        <Link href="/ru" className="btn btn-primary mt-8">
          <span>На главную</span>
        </Link>
      </div>
    </div>
  );
}
