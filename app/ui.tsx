import Link from "next/link";
import { REASONS, isReason } from "@/lib/reasons";

export function ReasonChip({ r }: { r: string }) {
  return (
    <Link href={`/?reason=${r}`} className="rounded-full bg-red-50 px-2 py-0.5 text-xs text-red-800 ring-1 ring-red-200 hover:bg-red-100">
      {isReason(r) ? REASONS[r] : r}
    </Link>
  );
}

export function money(n: number | null) {
  if (n === null) return null;
  if (n >= 1e9) return `$${+(n / 1e9).toFixed(1)}B`;
  if (n >= 1e6) return `$${+(n / 1e6).toFixed(1)}M`;
  if (n >= 1e3) return `$${+(n / 1e3).toFixed(0)}K`;
  return `$${n}`;
}

export const years = (a: number | null, b: number | null) => `${a ?? "?"}–${b ?? "?"}`;
