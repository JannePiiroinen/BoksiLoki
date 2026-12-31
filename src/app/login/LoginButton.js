"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { primaryBtn } from "@/components/ui";

export default function LoginButton({ callbackUrl }) {
  const [loading, setLoading] = useState(false);

  async function login() {
    setLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setLoading(false);
    }
  }

  return (
    <button className="bl-press" onClick={login} disabled={loading} style={{ ...primaryBtn, width: "100%", opacity: loading ? 0.7 : 1 }}>
      {loading ? "ODOTA…" : "Kirjaudu Googlella"}
    </button>
  );
}
