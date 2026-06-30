export const QR_TYPES = [
  "link",
  "whatsapp",
  "pix",
  "email",
  "phone",
  "location",
  "text",
  "social",
] as const;

export type QrType = (typeof QR_TYPES)[number];

export type User = {
  id: string;
  name: string;
  email: string;
  created_at: string;
};

export type QrCode = {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  type: QrType;
  destination: string;
  config_json: string | null;
  is_active: number;
  scan_count: number;
  last_scan_at: string | null;
  color: string;
  background_color: string;
  logo_data: string | null;
  expires_at: string | null;
  category: string | null;
  created_at: string;
  updated_at: string;
};

export type Scan = {
  id: number;
  qr_code_id: string;
  created_at: string;
  browser: string;
  device: string;
  referer: string | null;
};

export const TYPE_LABELS: Record<QrType, string> = {
  link: "Link / site",
  whatsapp: "WhatsApp",
  pix: "Pix copia e cola",
  email: "E-mail",
  phone: "Telefone",
  location: "Localização",
  text: "Texto simples",
  social: "Rede social",
};
