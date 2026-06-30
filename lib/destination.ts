import type { QrCode } from "@/lib/types";

type QrConfig = {
  message?: string;
  subject?: string;
  body?: string;
};

export function readConfig(qr: Pick<QrCode, "config_json">): QrConfig {
  try {
    return qr.config_json ? JSON.parse(qr.config_json) : {};
  } catch {
    return {};
  }
}

function ensureHttp(value: string) {
  const trimmed = value.trim();
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;
  const parsed = new URL(candidate);
  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new Error("Protocolo não permitido");
  }
  return parsed.toString();
}

export function resolveDestination(qr: QrCode) {
  const config = readConfig(qr);
  const value = qr.destination.trim();

  switch (qr.type) {
    case "whatsapp": {
      const phone = value.replace(/\D/g, "");
      return `https://wa.me/${phone}${config.message ? `?text=${encodeURIComponent(config.message)}` : ""}`;
    }
    case "email": {
      const params = new URLSearchParams();
      if (config.subject) params.set("subject", config.subject);
      if (config.body) params.set("body", config.body);
      const query = params.toString();
      return `mailto:${value}${query ? `?${query}` : ""}`;
    }
    case "phone":
      return `tel:${value.replace(/[^\d+]/g, "")}`;
    case "location":
      return /^https?:\/\//i.test(value)
        ? ensureHttp(value)
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(value)}`;
    case "link":
    case "social":
      return ensureHttp(value);
    default:
      return null;
  }
}

export function publicQrUrl(slug: string, origin?: string) {
  const base = origin || process.env.APP_URL || "http://localhost:3000";
  return `${base.replace(/\/$/, "")}/q/${slug}`;
}
