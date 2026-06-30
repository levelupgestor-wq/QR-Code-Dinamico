import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <span className="eyebrow">ERRO 404</span>
      <h1>Este quadradinho saiu do lugar.</h1>
      <p>A página que você procura não existe ou não está mais disponível.</p>
      <Link href="/dashboard" className="button button-primary">Voltar ao painel</Link>
    </main>
  );
}
