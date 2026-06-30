import { PageHeader } from "@/components/PageHeader";
import { QrForm } from "@/components/QrForm";

export default function NewQrPage() {
  return (
    <>
      <PageHeader
        eyebrow="NOVO CÓDIGO"
        title="Crie algo que pode mudar."
        description="O QR permanece igual. Você controla o destino pelo painel."
      />
      <QrForm />
    </>
  );
}
