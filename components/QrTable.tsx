import Link from "next/link";
import { ArrowUpRight, Pencil } from "lucide-react";
import type { QrCode } from "@/lib/types";
import { TYPE_LABELS } from "@/lib/types";
import { formatDate, truncate } from "@/lib/format";
import { QrPreview } from "@/components/QrPreview";
import { QrActions } from "@/components/QrActions";

export function QrTable({ qrs }: { qrs: QrCode[] }) {
  if (!qrs.length) {
    return (
      <div className="empty-state">
        <div className="empty-qr">+</div>
        <h3>Seu próximo QR Code mora aqui.</h3>
        <p>Crie um código dinâmico e altere o destino quando precisar.</p>
        <Link href="/dashboard/qrcodes/new" className="button button-primary">
          Criar primeiro QR Code
        </Link>
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="qr-table">
        <thead>
          <tr>
            <th>QR Code</th>
            <th>Destino</th>
            <th>Status</th>
            <th>Scans</th>
            <th>Último scan</th>
            <th aria-label="Ações" />
          </tr>
        </thead>
        <tbody>
          {qrs.map((qr) => (
            <tr key={qr.id}>
              <td>
                <div className="qr-name-cell">
                  <QrPreview
                    slug={qr.slug}
                    color={qr.color}
                    background={qr.background_color}
                    logo={qr.logo_data}
                    size="small"
                  />
                  <div>
                    <Link href={`/dashboard/qrcodes/${qr.id}`}>{qr.name}</Link>
                    <span>/q/{qr.slug}</span>
                  </div>
                </div>
              </td>
              <td>
                <span className="type-label">{TYPE_LABELS[qr.type]}</span>
                <small title={qr.destination}>{truncate(qr.destination)}</small>
              </td>
              <td>
                <span className={`status ${qr.is_active ? "active" : "inactive"}`}>
                  {qr.is_active ? "Ativo" : "Inativo"}
                </span>
              </td>
              <td>
                <strong className="scan-number">{qr.scan_count.toLocaleString("pt-BR")}</strong>
              </td>
              <td className="muted-cell">{formatDate(qr.last_scan_at, true)}</td>
              <td>
                <div className="table-buttons">
                  <Link
                    href={`/dashboard/qrcodes/${qr.id}/edit`}
                    className="icon-button"
                    title="Editar"
                  >
                    <Pencil size={17} />
                  </Link>
                  <Link
                    href={`/dashboard/qrcodes/${qr.id}`}
                    className="icon-button"
                    title="Abrir"
                  >
                    <ArrowUpRight size={17} />
                  </Link>
                  <QrActions id={qr.id} active={Boolean(qr.is_active)} compact />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
