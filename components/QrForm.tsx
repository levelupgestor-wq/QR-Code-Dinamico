"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check,
  Globe2,
  ImagePlus,
  LoaderCircle,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  QrCode as QrIcon,
  Share2,
  Type,
  WalletCards,
  X,
} from "lucide-react";
import type { QrCode, QrType } from "@/lib/types";
import { TYPE_LABELS } from "@/lib/types";
import { QrPreview } from "@/components/QrPreview";

const types: { value: QrType; icon: typeof Globe2 }[] = [
  { value: "link", icon: Globe2 },
  { value: "whatsapp", icon: MessageCircle },
  { value: "pix", icon: WalletCards },
  { value: "email", icon: Mail },
  { value: "phone", icon: Phone },
  { value: "location", icon: MapPin },
  { value: "text", icon: Type },
  { value: "social", icon: Share2 },
];

const fieldHelp: Record<QrType, { label: string; placeholder: string; help: string }> = {
  link: {
    label: "Endereço do site",
    placeholder: "https://seusite.com.br/pagina",
    help: "Você poderá trocar este link depois, sem alterar o QR impresso.",
  },
  whatsapp: {
    label: "Número com DDD e país",
    placeholder: "5511999999999",
    help: "Use somente números. Exemplo: 55 + DDD + telefone.",
  },
  pix: {
    label: "Código Pix copia e cola",
    placeholder: "00020126...",
    help: "Ao escanear, a pessoa verá uma tela segura para copiar o código.",
  },
  email: {
    label: "Endereço de e-mail",
    placeholder: "contato@empresa.com",
    help: "Abrirá o aplicativo de e-mail do visitante.",
  },
  phone: {
    label: "Número de telefone",
    placeholder: "+55 11 99999-9999",
    help: "No celular, abrirá a opção de chamada.",
  },
  location: {
    label: "Endereço ou link do Google Maps",
    placeholder: "Av. Paulista, 1000, São Paulo",
    help: "Aceita um endereço escrito ou um link do Maps.",
  },
  text: {
    label: "Texto exibido",
    placeholder: "Digite aqui o conteúdo que será compartilhado...",
    help: "O visitante verá uma página rápida com opção de copiar.",
  },
  social: {
    label: "Link do perfil ou publicação",
    placeholder: "instagram.com/suaempresa",
    help: "Instagram, Facebook, TikTok, LinkedIn, YouTube e outras redes.",
  },
};

function parseConfig(initial?: QrCode | null) {
  try {
    return initial?.config_json ? JSON.parse(initial.config_json) : {};
  } catch {
    return {};
  }
}

export function QrForm({ initial }: { initial?: QrCode | null }) {
  const router = useRouter();
  const config = useMemo(() => parseConfig(initial), [initial]);
  const [type, setType] = useState<QrType>(initial?.type || "link");
  const [name, setName] = useState(initial?.name || "");
  const [destination, setDestination] = useState(initial?.destination || "");
  const [category, setCategory] = useState(initial?.category || "");
  const [active, setActive] = useState(initial ? Boolean(initial.is_active) : true);
  const [color, setColor] = useState(initial?.color || "#102F2A");
  const [background, setBackground] = useState(initial?.background_color || "#FFFFFF");
  const [logo, setLogo] = useState<string | null>(initial?.logo_data || null);
  const [expiresAt, setExpiresAt] = useState(initial?.expires_at?.slice(0, 16) || "");
  const [message, setMessage] = useState(config.message || "");
  const [subject, setSubject] = useState(config.subject || "");
  const [body, setBody] = useState(config.body || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const help = fieldHelp[type];

  function uploadLogo(file?: File) {
    if (!file) return;
    if (file.size > 1_000_000) {
      setError("O logo deve ter no máximo 1 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setLogo(String(reader.result));
    reader.readAsDataURL(file);
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch(
      initial ? `/api/qrcodes/${initial.id}` : "/api/qrcodes",
      {
        method: initial ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          type,
          destination,
          category: category || null,
          is_active: active,
          color,
          background_color: background,
          logo_data: logo,
          expires_at: expiresAt || null,
          config: { message, subject, body },
        }),
      },
    );
    const result = await response.json();
    if (!response.ok) {
      setError(result.error || "Não foi possível salvar.");
      setLoading(false);
      return;
    }
    router.push(`/dashboard/qrcodes/${initial?.id || result.id}`);
    router.refresh();
  }

  return (
    <form className="qr-builder" onSubmit={submit}>
      <div className="builder-form">
        <section className="form-section">
          <div className="form-section-title">
            <span>01</span>
            <div><h2>Identificação</h2><p>Organize o código dentro do seu painel.</p></div>
          </div>
          <div className="form-grid two">
            <label>
              Nome interno
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Ex: Cardápio da mesa"
                maxLength={80}
                required
              />
            </label>
            <label>
              Pasta ou categoria
              <input
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                placeholder="Ex: Restaurante"
                maxLength={50}
              />
            </label>
          </div>
        </section>

        <section className="form-section">
          <div className="form-section-title">
            <span>02</span>
            <div><h2>Tipo de destino</h2><p>Escolha o que acontece depois do scan.</p></div>
          </div>
          <div className="type-grid">
            {types.map(({ value, icon: Icon }) => (
              <button
                type="button"
                key={value}
                className={type === value ? "selected" : ""}
                onClick={() => setType(value)}
              >
                <Icon size={20} />
                <span>{TYPE_LABELS[value]}</span>
                {type === value && <Check size={15} className="type-check" />}
              </button>
            ))}
          </div>
          <label className="destination-field">
            {help.label}
            {type === "text" || type === "pix" ? (
              <textarea
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder={help.placeholder}
                rows={5}
                required
              />
            ) : (
              <input
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder={help.placeholder}
                required
              />
            )}
            <small>{help.help}</small>
          </label>
          {type === "whatsapp" && (
            <label>
              Mensagem pronta
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Olá! Vim pelo QR Code e gostaria de saber mais."
                rows={3}
              />
            </label>
          )}
          {type === "email" && (
            <div className="form-grid two">
              <label>
                Assunto
                <input value={subject} onChange={(e) => setSubject(e.target.value)} />
              </label>
              <label>
                Mensagem inicial
                <input value={body} onChange={(e) => setBody(e.target.value)} />
              </label>
            </div>
          )}
        </section>

        <section className="form-section">
          <div className="form-section-title">
            <span>03</span>
            <div><h2>Aparência e validade</h2><p>Personalize sem comprometer a leitura.</p></div>
          </div>
          <div className="customization-grid">
            <label className="color-field">
              Cor do QR
              <span><input type="color" value={color} onChange={(e) => setColor(e.target.value)} /><b>{color}</b></span>
            </label>
            <label className="color-field">
              Fundo
              <span><input type="color" value={background} onChange={(e) => setBackground(e.target.value)} /><b>{background}</b></span>
            </label>
            <label>
              Expira em
              <input
                type="datetime-local"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </label>
          </div>
          <div className="logo-upload">
            <div>
              <ImagePlus size={20} />
              <span><strong>Logo central</strong><small>PNG, JPG ou WebP de até 1 MB.</small></span>
            </div>
            {logo ? (
              <button type="button" onClick={() => setLogo(null)}><X size={16} /> Remover logo</button>
            ) : (
              <label className="button button-ghost">
                Escolher imagem
                <input
                  hidden
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => uploadLogo(e.target.files?.[0])}
                />
              </label>
            )}
          </div>
          <label className="switch-row">
            <span><strong>QR Code ativo</strong><small>Desative para interromper novos acessos.</small></span>
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            <i />
          </label>
        </section>
        {error && <p className="form-error">{error}</p>}
        <div className="form-footer">
          <button type="button" className="button button-ghost" onClick={() => router.back()}>
            Cancelar
          </button>
          <button className="button button-primary" disabled={loading}>
            {loading ? <LoaderCircle className="spin" size={18} /> : <QrIcon size={18} />}
            {initial ? "Salvar alterações" : "Criar QR Code dinâmico"}
          </button>
        </div>
      </div>

      <aside className="builder-preview">
        <span className="eyebrow light">PRÉ-VISUALIZAÇÃO</span>
        <h3>{name || "Seu QR Code"}</h3>
        <p>Este código sempre apontará para a rota interna:</p>
        <div className="preview-plate" style={{ background }}>
          <QrPreview
            slug={initial?.slug || "preview"}
            color={color}
            background={background}
            logo={logo}
          />
        </div>
        <code>/q/{initial?.slug || "gerado-ao-salvar"}</code>
        <div className="dynamic-note">
          <span className="pulse-dot" />
          <p><strong>Dinâmico por padrão</strong>O destino pode mudar; a imagem acima permanece.</p>
        </div>
      </aside>
    </form>
  );
}
