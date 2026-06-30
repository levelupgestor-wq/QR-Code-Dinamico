import { z } from "zod";
import { QR_TYPES } from "@/lib/types";

export const authSchema = z.object({
  email: z.string().email("Informe um e-mail válido").transform((v) => v.toLowerCase()),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
});

export const registerSchema = authSchema.extend({
  name: z.string().trim().min(2, "Informe seu nome"),
});

export const qrSchema = z.object({
  name: z.string().trim().min(2, "Dê um nome ao QR Code").max(80),
  type: z.enum(QR_TYPES),
  destination: z.string().trim().min(1, "Informe o destino").max(5000),
  is_active: z.boolean().default(true),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#102F2A"),
  background_color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default("#FFFFFF"),
  logo_data: z
    .string()
    .max(1_500_000, "A imagem deve ter no máximo 1 MB")
    .nullable()
    .optional(),
  expires_at: z.string().nullable().optional(),
  category: z.string().trim().max(50).nullable().optional(),
  config: z
    .object({
      message: z.string().max(1000).optional(),
      subject: z.string().max(200).optional(),
      body: z.string().max(2000).optional(),
    })
    .optional(),
});
