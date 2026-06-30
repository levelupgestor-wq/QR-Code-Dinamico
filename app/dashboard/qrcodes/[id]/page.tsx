import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarClock,
  Download,
  ExternalLink,
  Pencil,
  RadioTower,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db, getQrById, listScans } from "@/lib/db";
import { TYPE_LABELS } from "@/lib/types";
import { formatDate } from "@/lib/format";
import { PageHeader } from "@/components/PageHeader";
import { QrPreview } from "@/components/QrPreview";
import { QrActions } from "@/components/QrActions";
import { CopyLinkButton } from "@/components/CopyLinkButton";

type Props = { params: Promise<{ id: string }> };
type Group = { label: string; total: number };

export const dynamic = "force-dynamic";

export default async function QrDetailPage({ params }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const qr = getQrById(id, user.id);
  if (!qr) notFound();

  const scans = listScans(qr.id, 12);
  const browsers = db
    .prepare(
      "SELECT browser as label, COUNT(*) as total FROM scans WHERE qr_code_id = ? GROUP BY browser ORDER BY total DESC LIMIT 4",
    )
    .all(qr.id) as Group[];
  const devices = db
    .prepare(
      "SELECT device as label, COUNT(*) as total FROM scans WHERE qr_code_id = ? GROUP BY device ORDER BY total DESC LIMIT 4",
    )
    .all(qr.id) as Group[];

  return (
    <>
      <PageHeader
        eyebrow={TYPE_LABELS[qr.type].toUpperCase()}
        title={qr.name}
        description={`Criado em ${formatDate(qr.created_at)} · /q/${qr.slug}`}
        action={
          <Link href={`/dashboard/qrcodes/${qr.id}/edit`} className="button button-primary">
            <Pencil size={17} /> Editar destino
          </Link>
        }
      />

      <section className="detail-grid">
        <article className="qr-download-card">
          <span className={`status ${qr.is_active ? "active" : "inactive"}`}>
            {qr.is_active ? "Ativo" : "Inativo"}
          </span>
          <div className="detail-qr-plate" style={{ background: qr.background_color }}>
            <QrPreview
              slug={qr.slug}
              color={qr.color}
              background={qr.background_color}
              logo={qr.logo_data}
            />
          </div>
          <div className="short-url">
            <code>/q/{qr.slug}</code>
            <CopyLinkButton path={`/q/${qr.slug}`} />
            <a href={`/q/${qr.slug}`} target="_blank" title="Testar link">
              <ExternalLink size={17} />
            </a>
          </div>
          <div className="download-buttons">
            <a className="button button-primary" href={`/api/qrcodes/${qr.id}/download?format=png`}>
              <Download size={17} /> Baixar PNG
            </a>
            <a className="button button-ghost" href={`/api/qrcodes/${qr.id}/download?format=svg`}>
              <Download size={17} /> SVG
            </a>
          </div>
          <QrActions id={qr.id} active={Boolean(qr.is_active)} />
        </article>

        <div className="detail-main">
          <section className="mini-metrics">
            <article>
              <RadioTower size={20} />
              <span>Total de scans</span>
              <strong>{qr.scan_count.toLocaleString("pt-BR")}</strong>
            </article>
            <article>
              <CalendarClock size={20} />
              <span>Último scan</span>
              <strong>{formatDate(qr.last_scan_at, true)}</strong>
            </article>
          </section>

          <section className="content-card destination-card">
            <span className="eyebrow">DESTINO ATUAL</span>
            <h2>{TYPE_LABELS[qr.type]}</h2>
            <p>{qr.destination}</p>
            {qr.expires_at && <small>Expira em {formatDate(qr.expires_at, true)}</small>}
          </section>

          <section className="breakdown-grid">
            <Breakdown title="Navegadores" data={browsers} total={qr.scan_count} />
            <Breakdown title="Dispositivos" data={devices} total={qr.scan_count} />
          </section>
        </div>
      </section>

      <section className="content-card scans-card">
        <div className="section-heading">
          <div><span className="eyebrow">HISTÓRICO</span><h2>Scans recentes</h2></div>
        </div>
        {scans.length ? (
          <div className="scan-list">
            {scans.map((scan) => (
              <div key={scan.id}>
                <span className="scan-dot" />
                <strong>{scan.device}</strong>
                <span>{scan.browser}</span>
                <time>{formatDate(scan.created_at, true)}</time>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted empty-copy">Os primeiros scans aparecerão aqui.</p>
        )}
      </section>
    </>
  );
}

function Breakdown({
  title,
  data,
  total,
}: {
  title: string;
  data: Group[];
  total: number;
}) {
  return (
    <article className="content-card breakdown">
      <span className="eyebrow">{title.toUpperCase()}</span>
      {data.length ? (
        data.map((item) => {
          const percent = total ? Math.round((item.total / total) * 100) : 0;
          return (
            <div className="breakdown-row" key={item.label}>
              <div><span>{item.label}</span><b>{percent}%</b></div>
              <i><span style={{ width: `${percent}%` }} /></i>
            </div>
          );
        })
      ) : (
        <p className="muted">Sem dados ainda.</p>
      )}
    </article>
  );
}
