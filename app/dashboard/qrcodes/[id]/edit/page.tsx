import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getQrById } from "@/lib/db";
import { PageHeader } from "@/components/PageHeader";
import { QrForm } from "@/components/QrForm";

type Props = { params: Promise<{ id: string }> };

export default async function EditQrPage({ params }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const qr = getQrById(id, user.id);
  if (!qr) notFound();
  return (
    <>
      <PageHeader
        eyebrow="EDITAR DESTINO"
        title={qr.name}
        description="Ao salvar, o QR Code já impresso passa a usar a nova configuração."
      />
      <QrForm initial={qr} />
    </>
  );
}
