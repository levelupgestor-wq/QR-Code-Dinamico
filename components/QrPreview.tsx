"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function QrPreview({
  slug,
  color = "#102F2A",
  background = "#FFFFFF",
  logo,
  size = "large",
}: {
  slug: string;
  color?: string;
  background?: string;
  logo?: string | null;
  size?: "small" | "large";
}) {
  const [src, setSrc] = useState("");

  useEffect(() => {
    const origin = typeof window === "undefined" ? "" : window.location.origin;
    QRCode.toDataURL(`${origin}/q/${slug}`, {
      errorCorrectionLevel: "H",
      margin: 2,
      width: size === "small" ? 160 : 640,
      color: { dark: color, light: background },
    }).then(setSrc);
  }, [slug, color, background, size]);

  return (
    <div className={`qr-preview ${size}`}>
      {src ? <img src={src} alt={`QR Code ${slug}`} /> : <span className="qr-loading" />}
      {logo && <img className="qr-logo" src={logo} alt="" />}
    </div>
  );
}
