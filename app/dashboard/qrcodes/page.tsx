import Link from "next/link";
import { Plus } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { listQrs } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { QrTable } from "@/components/QrTable";

export const dynamic = "force-dynamic";

export default async function QrCodesPage() {
  const user = await requireUser();
  const qrs = listQrs(user.id);
  return (
    <>
      <PageHeader
        eyebrow="SUA BIBLIOTECA"
        title="Meus QR Codes"
        description={`${qrs.length} ${qrs.length === 1 ? "código criado" : "códigos criados"} neste espaço.`}
        action={
          <Link href="/dashboard/qrcodes/new" className="button button-primary">
            <Plus size={18} /> Novo QR Code
          </Link>
        }
      />
      <section className="content-card">
        <QrTable qrs={qrs} />
      </section>
    </>
  );
}
