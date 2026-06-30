import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { db, getQrBySlug } from "@/lib/db";
import { resolveDestination } from "@/lib/destination";

type Context = { params: Promise<{ slug: string }> };

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function parseAgent(userAgent: string) {
  let browser = "Outro";
  if (/Edg\//i.test(userAgent)) browser = "Edge";
  else if (/Chrome\//i.test(userAgent)) browser = "Chrome";
  else if (/Firefox\//i.test(userAgent)) browser = "Firefox";
  else if (/Safari\//i.test(userAgent)) browser = "Safari";

  let device = "Desktop";
  if (/tablet|ipad/i.test(userAgent)) device = "Tablet";
  else if (/mobile|iphone|android/i.test(userAgent)) device = "Celular";
  return { browser, device };
}

function publicContentPage(title: string, value: string, label: string) {
  const safeValue = escapeHtml(value);
  const safeTitle = escapeHtml(title);
  return `<!doctype html>
  <html lang="pt-BR">
    <head>
      <meta charset="utf-8"/>
      <meta name="viewport" content="width=device-width,initial-scale=1"/>
      <meta name="robots" content="noindex,nofollow"/>
      <title>${safeTitle}</title>
      <style>
        *{box-sizing:border-box} body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f2efe5;color:#102f2a;font-family:ui-sans-serif,system-ui;padding:24px}
        main{width:min(620px,100%);background:#fff;border:1px solid #d8d8ca;border-radius:24px;padding:32px;box-shadow:0 24px 70px #102f2a1a}
        .mark{width:44px;height:44px;display:grid;place-items:center;border-radius:14px;background:#d9ff5b;font-weight:900;margin-bottom:28px}
        h1{font-family:Georgia,serif;font-size:clamp(30px,7vw,48px);line-height:1;margin:0 0 12px}
        p{color:#61706c;margin:0 0 24px}.value{white-space:pre-wrap;overflow-wrap:anywhere;background:#f5f5ef;border:1px solid #deded2;border-radius:16px;padding:20px;line-height:1.6}
        button{margin-top:18px;width:100%;border:0;border-radius:14px;padding:15px;background:#102f2a;color:#fff;font:700 15px inherit;cursor:pointer}
        small{display:block;text-align:center;margin-top:20px;color:#82908c}
      </style>
    </head>
    <body><main><div class="mark">QR</div><h1>${safeTitle}</h1><p>${escapeHtml(label)}</p><div class="value" id="value">${safeValue}</div><button id="copy">Copiar conteúdo</button><small>Destino dinâmico protegido</small></main>
    <script>document.getElementById("copy").addEventListener("click",async()=>{const b=document.getElementById("copy");await navigator.clipboard.writeText(document.getElementById("value").textContent);b.textContent="Copiado ✓"})</script>
    </body></html>`;
}

function unavailable(message: string, status = 410) {
  return new NextResponse(
    publicContentPage("QR Code indisponível", message, "Este acesso não pode continuar."),
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    },
  );
}

export async function GET(request: NextRequest, { params }: Context) {
  const { slug } = await params;
  const qr = getQrBySlug(slug);
  if (!qr) return unavailable("O código informado não existe.", 404);
  if (!qr.is_active) return unavailable("Este QR Code foi desativado pelo responsável.");
  if (qr.expires_at && new Date(qr.expires_at).getTime() < Date.now()) {
    return unavailable("A validade deste QR Code terminou.");
  }

  const now = new Date().toISOString();
  const userAgent = request.headers.get("user-agent") || "";
  const { browser, device } = parseAgent(userAgent);
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "local";
  const ipHash = createHash("sha256")
    .update(`${ip}:${process.env.AUTH_SECRET || "dev"}`)
    .digest("hex");

  db.transaction(() => {
    db.prepare(
      "UPDATE qr_codes SET scan_count = scan_count + 1, last_scan_at = ? WHERE id = ?",
    ).run(now, qr.id);
    db.prepare(`
      INSERT INTO scans (qr_code_id, created_at, user_agent, browser, device, ip_hash, referer)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      qr.id,
      now,
      userAgent.slice(0, 1000),
      browser,
      device,
      ipHash,
      request.headers.get("referer"),
    );
  })();

  if (qr.type === "pix") {
    return new NextResponse(
      publicContentPage(qr.name, qr.destination, "Use o botão para copiar o código Pix."),
      {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      },
    );
  }

  if (qr.type === "text") {
    return new NextResponse(
      publicContentPage(qr.name, qr.destination, "Conteúdo compartilhado por QR Code."),
      {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Robots-Tag": "noindex, nofollow",
        },
      },
    );
  }

  try {
    const destination = resolveDestination(qr);
    if (!destination) return unavailable("O destino não pôde ser interpretado.", 400);
    return NextResponse.redirect(destination, { status: 307 });
  } catch {
    return unavailable("O endereço configurado é inválido.", 400);
  }
}
