import Link from "next/link";

export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/dashboard" className="brand" aria-label="MudaQR">
      <span className="brand-mark">
        <i />
        <i />
        <i />
      </span>
      {!compact && <span>MudaQR</span>}
    </Link>
  );
}
