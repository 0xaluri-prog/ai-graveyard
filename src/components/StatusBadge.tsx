import type { CompanyStatus } from "@/types/company";
import { STATUS_LABELS } from "@/lib/format";

const STATUS_STYLES: Record<CompanyStatus, string> = {
  dead: "border-red-900/70 bg-red-950/30 text-red-300",
  zombie: "border-amber-900/70 bg-amber-950/30 text-amber-300",
  pivoted: "border-zinc-700 bg-zinc-900 text-zinc-300",
  acquired: "border-zinc-700 bg-zinc-900/80 text-zinc-400",
};

export function StatusBadge({
  status,
  verified = true,
}: {
  status: CompanyStatus;
  verified?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2">
      <span
        className={`inline-flex items-center border px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] uppercase ${STATUS_STYLES[status]}`}
      >
        {STATUS_LABELS[status]}
      </span>
      {!verified && (
        <span className="inline-flex items-center border border-amber-800/80 bg-amber-950/40 px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] uppercase text-amber-200">
          Unverified
        </span>
      )}
    </div>
  );
}
