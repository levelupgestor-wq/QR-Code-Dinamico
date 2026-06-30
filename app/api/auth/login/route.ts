import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createSession } from "@/lib/auth";
import { getUserByEmail } from "@/lib/db";
import { authSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const input = authSchema.parse(await request.json());
    const user = getUserByEmail(input.email);
    const valid = user && (await bcrypt.compare(input.password, user.password_hash));

    if (!valid) {
      return NextResponse.json(
        { error: "E-mail ou senha incorretos." },
        { status: 401 },
      );
    }

    await createSession(user.id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Confira os dados e tente novamente." },
      { status: 400 },
    );
  }
}
