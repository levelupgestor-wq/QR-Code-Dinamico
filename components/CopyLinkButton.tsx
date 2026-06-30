"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export function CopyLinkButton({ path }: { path: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }
  return (
    <button className="icon-button" onClick={copy} title="Copiar link">
      {copied ? <Check size={17} /> : <Copy size={17} />}
    </button>
  );
}
