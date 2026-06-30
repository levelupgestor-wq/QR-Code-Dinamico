import Link from "next/link";
import { ArrowRight, Eye, Plus, QrCode, RadioTower } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db, listQrs } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { QrTable } from "@/components/QrTable";

export const dynamic = "force-dynamic";

type Summary = {
  total: number;
  active: number;
  scans: number;
  scans_week: number;
};

export default async function DashboardPage() {
  const user = await requireUser();
  const summary = db
    .prepare(`
      SELECT
        COUNT(*) as total,
        COALESCE(SUM(is_active), 0) as active,
        COALESCE(SUM(scan_count), 0) as scans,
        (SELECT COUNT(*) FROM scans s
          JOIN qr_codes q2 ON q2.id = s.qr_code_id
          WHERE q2.user_id = ? AND datetime(s.created_at) >= datetime('now', '-7 days')
        ) as scans_week
      FROM qr_codes WHERE user_id = ?
    `)
    .get(user.id, user.id) as Summary;
  const recent = listQrs(user.id, 5);

  return (
    <>
      <PageHeader
        eyebrow="PAINEL DE CONTROLE"
        title={`Olá, ${user.name.split(" ")[0]}.`}
        description="Seus QR Codes continuam em movimento — acompanhe tudo daqui."
        action={
          <Link href="/dashboard/qrcodes/new" className="button button-primary">
            <Plus size={18} /> Criar QR Code
          </Link>
        }
      />

      <section className="metric-grid">
        <article className="metric-card hero-metric">
          <div className="metric-icon"><Eye size={21} /></div>
          <span>Total de scans</span>
          <strong>{summary.scans.toLocaleString("pt-BR")}</strong>
          <p><b>+{summary.scans_week}</b> nos últimos 7 dias</p>
          <div className="metric-bars" aria-hidden="true">
            {[26, 42, 32, 58, 46, 74, 88, 65, 94].map((height, index) => (
              <i key={index} style={{ height: `${height}%` }} />
            ))}
          </div>
        </article>
        <article className="metric-card">
          <div className="metric-icon lime"><QrCode size={21} /></div>
          <span>QR Codes criados</span>
          <strong>{summary.total}</strong>
          <p>Biblioteca completa</p>
        </article>
        <article className="metric-card">
          <div className="metric-icon amber"><RadioTower size={21} /></div>
          <span>Códigos ativos</span>
          <strong>{summary.active}</strong>
          <p>{summary.total ? Math.round((summary.active / summary.total) * 100) : 0}% da sua base</p>
        </article>
      </section>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <span className="eyebrow">ATIVIDADE RECENTE</span>
            <h2>QR Codes mais recentes</h2>
          </div>
          <Link href="/dashboard/qrcodes">
            Ver todos <ArrowRight size={16} />
          </Link>
        </div>
        <QrTable qrs={recent} />
      </section>
    </>
  );
}
