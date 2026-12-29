"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import LogoMark from "@/components/LogoMark";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/admin/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Connexion refusée.");
        return;
      }
      router.refresh();
    } catch {
      setError("Connexion impossible.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-abyss/60 px-6 backdrop-blur-sm">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-lagoon/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-murex/20 blur-3xl" />

      <form
        onSubmit={submit}
        className="relative w-full max-w-md rounded-3xl border border-foam/12 bg-foam/5 p-8 backdrop-blur-xl lg:p-10"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-foam/10 text-foam">
            <LogoMark size={28} />
          </span>
          <div>
            <p className="font-display text-xl text-foam">Espace gestion</p>
            <p className="text-[10px] uppercase tracking-[0.24em] text-mist/60">
              Nautilus Carthage
            </p>
          </div>
        </div>

        <label className="mt-10 block">
          <span className="text-[10px] uppercase tracking-[0.2em] text-mist/70">
            Mot de passe
          </span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            className="field field-dark mt-2"
            placeholder="••••••••"
          />
        </label>

        {error && (
          <p className="mt-4 rounded-xl bg-clay/20 px-4 py-3 text-sm text-foam">{error}</p>
        )}

        <button type="submit" disabled={loading} className="btn btn-gold mt-6 w-full">
          {loading ? "Vérification…" : "Entrer"}
        </button>

        <p className="mt-6 text-xs leading-relaxed text-foam/45">
          Démonstration : le mot de passe par défaut est <code className="text-surf">nautilus</code>
          . Il se remplace par la variable d&apos;environnement <code>ADMIN_PASSWORD</code>.
        </p>
      </form>
    </div>
  );
}
