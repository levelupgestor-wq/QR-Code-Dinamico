import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/auth";
import { db, getQrById } from "@/lib/db";
import { qrSchema } from "@/lib/validation";

type Context = { params: Promise<{ id: string }> };

function validLogo(value?: string | null) {
  return (
    !value ||
    /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(value)
  );
}

export async function GET(_: Request, { params }: Context) {
  const user = await requireApiUser();
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await params;
  const qr = getQrById(id, user.id);
  if (!qr) return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 });
  return NextResponse.json({ qr });
}

export async function PATCH(request: Request, { params }: Context) {
  const user = await requireApiUser();
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });

  const { id } = await params;
  const existing = getQrById(id, user.id);
  if (!existing) {
    return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 });
  }

  try {
    const raw = await request.json();
    const merged = {
      name: raw.name ?? existing.name,
      type: raw.type ?? existing.type,
      destination: raw.destination ?? existing.destination,
      is_active: raw.is_active ?? Boolean(existing.is_active),
      color: raw.color ?? existing.color,
      background_color: raw.background_color ?? existing.background_color,
      logo_data:
        raw.logo_data === undefined ? existing.logo_data : raw.logo_data || null,
      expires_at:
        raw.expires_at === undefined ? existing.expires_at : raw.expires_at || null,
      category:
        raw.category === undefined ? existing.category : raw.category || null,
      config:
        raw.config ??
        (() => {
          try {
            return JSON.parse(existing.config_json || "{}");
          } catch {
            return {};
          }
        })(),
    };
    const input = qrSchema.parse(merged);
    if (!validLogo(input.logo_data)) {
      return NextResponse.json({ error: "Logo inválido." }, { status: 400 });
    }

    db.prepare(`
      UPDATE qr_codes SET
        name = ?, type = ?, destination = ?, config_json = ?, is_active = ?,
        color = ?, background_color = ?, logo_data = ?, expires_at = ?,
        category = ?, updated_at = ?
      WHERE id = ? AND user_id = ?
    `).run(
      input.name,
      input.type,
      input.destination,
      JSON.stringify(input.config || {}),
      input.is_active ? 1 : 0,
      input.color,
      input.background_color,
      input.logo_data || null,
      input.expires_at || null,
      input.category || null,
      new Date().toISOString(),
      id,
      user.id,
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Não foi possível salvar.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(_: Request, { params }: Context) {
  const user = await requireApiUser();
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await params;
  const result = db
    .prepare("DELETE FROM qr_codes WHERE id = ? AND user_id = ?")
    .run(id, user.id);
  if (!result.changes) {
    return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
