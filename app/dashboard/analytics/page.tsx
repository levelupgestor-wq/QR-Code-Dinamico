import { BarChart3, MousePointerClick, Smartphone } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";

export const dynamic = "force-dynamic";

type Day = { day: string; total: number };
type Group = { label: string; total: number };
type Totals = { scans: number; unique_qrs: number; mobile: number };

export default async function AnalyticsPage() {
  const user = await requireUser();
  const totals = db.prepare(`
    SELECT
      COUNT(s.id) as scans,
      COUNT(DISTINCT s.qr_code_id) as unique_qrs,
      COALESCE(SUM(CASE WHEN s.device = 'Celular' THEN 1 ELSE 0 END), 0) as mobile
    FROM scans s JOIN qr_codes q ON q.id = s.qr_code_id
    WHERE q.user_id = ?
  `).get(user.id) as Totals;

  const rawDays = db.prepare(`
    SELECT date(s.created_at) as day, COUNT(*) as total
    FROM scans s JOIN qr_codes q ON q.id = s.qr_code_id
    WHERE q.user_id = ? AND datetime(s.created_at) >= datetime('now', '-13 days')
    GROUP BY date(s.created_at) ORDER BY day
  `).all(user.id) as Day[];

  const lookup = new Map(rawDays.map((item) => [item.day, item.total]));
  const days = Array.from({ length: 14 }).map((_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - index));
    const day = date.toISOString().slice(0, 10);
    return { day, total: lookup.get(day) || 0 };
  });
  const max = Math.max(1, ...days.map((day) => day.total));

  const topQrs = db.prepare(`
    SELECT q.name as label, q.scan_count as total
    FROM qr_codes q WHERE q.user_id = ?
    ORDER BY q.scan_count DESC LIMIT 5
  `).all(user.id) as Group[];

  return (
    <>
      <PageHeader
        eyebrow="DESEMPENHO"
        title="Estatísticas"
        description="Uma leitura direta de como as pessoas encontram seus destinos."
      />
      <section className="analytics-metrics">
        <article><MousePointerClick size={21} /><span>Scans registrados</span><strong>{totals.scans}</strong></article>
        <article><BarChart3 size={21} /><span>QR Codes acessados</span><strong>{totals.unique_qrs}</strong></article>
        <article><Smartphone size={21} /><span>Acessos pelo celular</span><strong>{totals.scans ? Math.round((totals.mobile / totals.scans) * 100) : 0}%</strong></article>
      </section>

      <section className="content-card chart-card">
        <div className="section-heading">
          <div><span className="eyebrow">ÚLTIMOS 14 DIAS</span><h2>Ritmo de scans</h2></div>
        </div>
        <div className="bar-chart">
          {days.map((item) => (
            <div key={item.day}>
              <span className="bar-value">{item.total || ""}</span>
              <i style={{ height: `${Math.max(4, (item.total / max) * 100)}%` }} />
              <small>{new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(new Date(`${item.day}T12:00:00`))}</small>
            </div>
          ))}
        </div>
      </section>

      <section className="content-card ranking-card">
        <div className="section-heading">
          <div><span className="eyebrow">RANKING</span><h2>QR Codes mais acessados</h2></div>
        </div>
        {topQrs.length ? topQrs.map((item, index) => (
          <div className="ranking-row" key={item.label}>
            <b>{String(index + 1).padStart(2, "0")}</b>
            <span>{item.label}</span>
            <i><span style={{ width: `${topQrs[0].total ? (item.total / topQrs[0].total) * 100 : 0}%` }} /></i>
            <strong>{item.total}</strong>
          </div>
        )) : <p className="muted">Crie e divulgue um QR Code para começar.</p>}
      </section>
    </>
  );
}
