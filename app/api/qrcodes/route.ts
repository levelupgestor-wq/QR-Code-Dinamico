import { NextResponse } from "next/server";
import { customAlphabet, nanoid } from "nanoid";
import { requireApiUser } from "@/lib/auth";
import { db, listQrs } from "@/lib/db";
import { qrSchema } from "@/lib/validation";

const createSlug = customAlphabet(
  "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz",
  7,
);

function validLogo(value?: string | null) {
  return (
    !value ||
    /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
  );
}

export async function GET() {
  const user = await requireApiUser();
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  return NextResponse.json({ qrcodes: listQrs(user.id) });
}

export async function POST(request: Request) {
  const user = await requireApiUser();
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  try {
    const input = qrSchema.parse(await request.json());
    if (!validLogo(input.logo_data)) {
      return NextResponse.json(
        { error: "Logo inválido. Use PNG, JPG ou WebP." },
        { status: 400 },
      );
    }

    let slug = createSlug();
    while (db.prepare("SELECT 1 FROM qr_codes WHERE slug = ?").get(slug)) {
      slug = createSlug();
    }

    const id = nanoid();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO qr_codes (
        id, user_id, name, slug, type, destination, config_json, is_active,
        color, background_color, logo_data, expires_at, category, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      user.id,
      input.name,
      slug,
      input.type,
      input.destination,
      JSON.stringify(input.config || {}),
      input.is_active ? 1 : 0,
      input.color,
      input.background_color,
      input.logo_data || null,
      input.expires_at || null,
      input.category || null,
      now,
      now,
    );

    return NextResponse.json({ id, slug }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Não foi possível criar o QR Code.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
