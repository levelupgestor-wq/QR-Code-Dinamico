import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Criar conta" };

export default async function RegisterPage() {
  if (await getSessionUser()) redirect("/dashboard");
  return (
    <div className="auth-box">
      <span className="eyebrow">COMECE EM MENOS DE 1 MINUTO</span>
      <h2>Seu primeiro QR dinâmico começa aqui.</h2>
      <p className="muted">Sem cartão. Sem configuração complicada.</p>
      <AuthForm mode="register" />
    </div>
  );
}
