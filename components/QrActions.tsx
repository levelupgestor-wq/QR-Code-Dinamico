"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, LoaderCircle, Power, Trash2 } from "lucide-react";

export function QrActions({
  id,
  active,
  compact = false,
}: {
  id: string;
  active: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState("");

  async function run(kind: "duplicate" | "toggle" | "delete") {
    if (kind === "delete" && !window.confirm("Excluir este QR Code e todo o histórico de scans?")) {
      return;
    }
    setBusy(kind);
    const url =
      kind === "duplicate"
        ? `/api/qrcodes/${id}/duplicate`
        : `/api/qrcodes/${id}`;
    const response = await fetch(url, {
      method: kind === "delete" ? "DELETE" : kind === "toggle" ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: kind === "toggle" ? JSON.stringify({ is_active: !active }) : undefined,
    });
    setBusy("");
    if (response.ok) router.refresh();
  }

  if (busy) return <LoaderCircle className="spin muted-icon" size={18} />;
  return (
    <div className={`row-actions ${compact ? "compact" : ""}`}>
      <button onClick={() => run("duplicate")} title="Duplicar">
        <Copy size={17} /> {!compact && "Duplicar"}
      </button>
      <button onClick={() => run("toggle")} title={active ? "Desativar" : "Ativar"}>
        <Power size={17} /> {!compact && (active ? "Desativar" : "Ativar")}
      </button>
      <button className="danger" onClick={() => run("delete")} title="Excluir">
        <Trash2 size={17} /> {!compact && "Excluir"}
      </button>
    </div>
  );
}
