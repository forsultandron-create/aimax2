/** Заголовок секции: последнее слово выделено цветом, как на kinetik.kg */
export function SectionTitle({ label, title, sub, center = false }: { label?: string; title: string; sub?: string; center?: boolean }) {
  const words = title.trim().split(" ");
  const last = words.pop();
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {label && <span className="section-label">{label}</span>}
      <h2 className="h2 mt-4">
        {words.join(" ")} <span className="text-azure">{last}</span>
      </h2>
      {sub && <p className="mt-4 text-lg text-ink/60">{sub}</p>}
    </div>
  );
}
