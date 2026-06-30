import { NextResponse } from "next/server";
import { customAlphabet, nanoid } from "nanoid";
import { requireApiUser } from "@/lib/auth";
import { db, getQrById } from "@/lib/db";

const createSlug = customAlphabet(
  "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz",
  7,
);
type Context = { params: Promise<{ id: string }> };

export async function POST(_: Request, { params }: Context) {
  const user = await requireApiUser();
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await params;
  const source = getQrById(id, user.id);
  if (!source) {
    return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 });
  }

  let slug = createSlug();
  while (db.prepare("SELECT 1 FROM qr_codes WHERE slug = ?").get(slug)) {
    slug = createSlug();
  }

  const newId = nanoid();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO qr_codes (
      id, user_id, name, slug, type, destination, config_json, is_active,
      color, background_color, logo_data, expires_at, category, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    newId,
    user.id,
    `${source.name} — cópia`,
    slug,
    source.type,
    source.destination,
    source.config_json,
    source.is_active,
    source.color,
    source.background_color,
    source.logo_data,
    source.expires_at,
    source.category,
    now,
    now,
  );

  return NextResponse.json({ id: newId, slug }, { status: 201 });
}
