/** Card shell used by every block on the analytics page. */

export default function Panel({
  title,
  children,
  className = "",
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`card p-5 ${className}`}>
      <h2 className="mb-4 text-sm font-extrabold text-slate-800">{title}</h2>
      {children}
    </div>
  );
}
