"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  LayoutDashboard,
  LogOut,
  Plus,
  QrCode,
  Sparkles,
} from "lucide-react";
import { Brand } from "@/components/Brand";

const links = [
  { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/qrcodes", label: "Meus QR Codes", icon: QrCode },
  { href: "/dashboard/analytics", label: "Estatísticas", icon: BarChart3 },
];

export function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname();
  return (
    <aside className="sidebar">
      <Brand />
      <Link href="/dashboard/qrcodes/new" className="button button-accent new-qr">
        <Plus size={18} /> Novo QR Code
      </Link>
      <nav>
        <span className="nav-label">ESPAÇO DE TRABALHO</span>
        {links.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link key={href} href={href} className={active ? "active" : ""}>
              <Icon size={19} />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-insight">
        <Sparkles size={19} />
        <strong>QR inteligente</strong>
        <p>Troque o destino sem trocar o impresso.</p>
      </div>
      <div className="sidebar-user">
        <span>{userName.slice(0, 1).toUpperCase()}</span>
        <div>
          <strong>{userName}</strong>
          <small>Administrador</small>
        </div>
        <form action="/api/auth/logout" method="post">
          <button title="Sair" aria-label="Sair">
            <LogOut size={18} />
          </button>
        </form>
      </div>
    </aside>
  );
}
