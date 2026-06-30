import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/AuthForm";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage() {
  if (await getSessionUser()) redirect("/dashboard");
  return (
    <div className="auth-box">
      <span className="eyebrow">BEM-VINDO DE VOLTA</span>
      <h2>Seus códigos continuam trabalhando.</h2>
      <p className="muted">Entre para acompanhar os scans e editar destinos.</p>
      <AuthForm mode="login" />
    </div>
  );
}
