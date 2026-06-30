"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle } from "lucide-react";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const body = Object.fromEntries(form.entries());

    const response = await fetch(`/api/auth/${mode}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) {
      setError(result.error || "Não foi possível continuar.");
      setLoading(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form className="auth-form" onSubmit={submit}>
      {mode === "register" && (
        <label>
          Seu nome
          <input name="name" autoComplete="name" placeholder="Como podemos chamar você?" required />
        </label>
      )}
      <label>
        E-mail
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="voce@empresa.com"
          required
        />
      </label>
      <label>
        Senha
        <input
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          placeholder="Mínimo de 6 caracteres"
          minLength={6}
          required
        />
      </label>
      {error && <p className="form-error">{error}</p>}
      <button className="button button-primary button-wide" disabled={loading}>
        {loading ? <LoaderCircle className="spin" size={19} /> : null}
        {mode === "login" ? "Entrar no painel" : "Criar minha conta"}
        {!loading && <ArrowRight size={18} />}
      </button>
      <p className="auth-switch">
        {mode === "login" ? "Ainda não tem uma conta?" : "Já tem uma conta?"}{" "}
        <Link href={mode === "login" ? "/register" : "/login"}>
          {mode === "login" ? "Começar agora" : "Fazer login"}
        </Link>
      </p>
    </form>
  );
}
