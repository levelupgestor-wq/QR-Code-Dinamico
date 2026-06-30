import { Brand } from "@/components/Brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-shell">
      <section className="auth-story">
        <Brand />
        <div className="story-copy">
          <span className="eyebrow light">QR CODE, SEM DATA DE VALIDADE</span>
          <h1>
            Imprima uma vez.
            <br />
            <em>Mude quando quiser.</em>
          </h1>
          <p>
            O mesmo código na placa, no cardápio ou na embalagem. Um novo destino
            sempre que o seu negócio precisar.
          </p>
        </div>
        <div className="story-visual" aria-hidden="true">
          <div className="orbit orbit-a" />
          <div className="orbit orbit-b" />
          <div className="qr-sculpture">
            {Array.from({ length: 49 }).map((_, index) => (
              <span key={index} className={`pixel p-${index}`} />
            ))}
          </div>
          <div className="floating-note">
            <span>DESTINO ATUALIZADO</span>
            <strong>Sem reimprimir ✓</strong>
          </div>
        </div>
      </section>
      <section className="auth-panel">{children}</section>
    </main>
  );
}
