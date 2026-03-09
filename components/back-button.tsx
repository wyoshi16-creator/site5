"use client";

import { useRouter } from "next/navigation";

export function BackButton({ label = "← BACK" }: { label?: string }) {
  const router = useRouter();
  return (
    <button
      onClick={() => router.back()}
      style={{
        background: "none",
        border: "none",
        cursor: "pointer",
        fontSize: "10px",
        letterSpacing: "0.25em",
        color: "rgba(100,180,220,0.55)",
        fontFamily: "monospace",
        padding: "4px 0",
      }}
    >
      {label}
    </button>
  );
}

