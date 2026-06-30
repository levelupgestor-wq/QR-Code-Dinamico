import { NextRequest, NextResponse } from "next/server";
import QRCode from "qrcode";
import sharp from "sharp";
import { requireApiUser } from "@/lib/auth";
import { getQrById } from "@/lib/db";
import { publicQrUrl } from "@/lib/destination";

type Context = { params: Promise<{ id: string }> };

function logoBuffer(data: string) {
  return Buffer.from(data.split(",")[1], "base64");
}

export async function GET(request: NextRequest, { params }: Context) {
  const user = await requireApiUser();
  if (!user) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const { id } = await params;
  const qr = getQrById(id, user.id);
  if (!qr) return NextResponse.json({ error: "QR Code não encontrado" }, { status: 404 });

  const format = request.nextUrl.searchParams.get("format") === "svg" ? "svg" : "png";
  const target = publicQrUrl(qr.slug, request.nextUrl.origin);
  const options = {
    errorCorrectionLevel: "H" as const,
    margin: 2,
    width: 1200,
    color: { dark: qr.color, light: qr.background_color },
  };

  if (format === "svg") {
    let svg = await QRCode.toString(target, { ...options, type: "svg" });
    if (qr.logo_data) {
      const logo = `
        <rect x="39%" y="39%" width="22%" height="22%" rx="3%" fill="${qr.background_color}"/>
        <image href="${qr.logo_data}" x="41%" y="41%" width="18%" height="18%" preserveAspectRatio="xMidYMid meet"/>
      `;
      svg = svg.replace("</svg>", `${logo}</svg>`);
    }
    return new NextResponse(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Content-Disposition": `attachment; filename="${qr.slug}.svg"`,
        "Cache-Control": "private, no-store",
      },
    });
  }

  const png = await QRCode.toBuffer(target, { ...options, type: "png" });
  let output = png;
  if (qr.logo_data) {
    const logo = await sharp(logoBuffer(qr.logo_data))
      .resize(190, 190, { fit: "contain" })
      .extend({
        top: 25,
        right: 25,
        bottom: 25,
        left: 25,
        background: qr.background_color,
      })
      .png()
      .toBuffer();
    output = await sharp(png)
      .composite([{ input: logo, gravity: "center" }])
      .png()
      .toBuffer();
  }

  return new NextResponse(new Uint8Array(output), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="${qr.slug}.png"`,
      "Cache-Control": "private, no-store",
    },
  });
}
