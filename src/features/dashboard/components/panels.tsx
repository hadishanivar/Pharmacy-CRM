/** Small presentational blocks shared by the dashboard sections. */

import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";

export function Kpi({
  title,
  value,
  sub,
  icon,
  tone,
  href,
}: {
  title: string;
  value: string;
  sub: string;
  icon: IconName;
  tone: string;
  href: string;
}) {
  return (
    <Link href={href} className="card group p-5 transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-800">{value}</p>
          <p className="mt-1 text-[11px] text-slate-400">{sub}</p>
        </div>
        <span className={`grid h-11 w-11 place-items-center rounded-2xl text-xl ${tone}`}>
          <Icon name={icon} size={22} />
        </span>
      </div>
    </Link>
  );
}

export function Section({
  title,
  action,
  children,
  className = "",
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`card p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-extrabold text-slate-800">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}
