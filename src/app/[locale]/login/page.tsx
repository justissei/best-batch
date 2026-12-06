"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getDictionary, cn } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";

/**
 * Halaman Masuk / Daftar akun (Supabase Auth, email + kata sandi).
 * Mendukung `?next=/<locale>/...` untuk kembali ke halaman asal (mis. checkout) setelah login.
 * Mode "lupa kata sandi" mengirim email reset; tautannya membuka `/account/settings/password?recovery=1`.
 */
export default function LoginPage() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const dict = getDictionary(locale).auth;
  const { user } = useAuth();

  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ type: "error" | "info"; msg: string } | null>(null);

  // Sudah/berhasil login → kembali ke `next` (hanya path internal ber-locale, cegah open redirect).
  useEffect(() => {
    if (!user) return;
    const next = new URLSearchParams(window.location.search).get("next");
    const safe = next && next.startsWith(`/${locale}/`) && !next.startsWith("//");
    router.replace(safe ? next : `/${locale}/account`);
  }, [user, locale, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setStatus(null);
    try {
      const auth = getSupabase().auth;
      if (mode === "forgot") {
        const { error } = await auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/${locale}/account/settings/password?recovery=1`,
        });
        if (error) throw error;
        setStatus({ type: "info", msg: dict.resetSent });
      } else if (mode === "login") {
        const { error } = await auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { data, error } = await auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/${locale}/login`,
          },
        });
        if (error) throw error;
        if (!data.session) setStatus({ type: "info", msg: dict.checkEmail });
      }
    } catch (err) {
      setStatus({ type: "error", msg: err instanceof Error ? err.message : dict.genericError });
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    "w-full px-3.5 py-3 border border-[#d8d6d0] rounded-[3px] text-sm focus:outline-none focus:border-[#232322]";

  return (
    <div className="pt-[76px]">
      <section className="py-16 md:py-24 bg-[#f6f5f2] min-h-[80vh]">
        <div className="max-w-md mx-auto px-5">
          <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
            {dict.eyebrow}
          </span>
          <h1 className="mt-3 text-3xl md:text-4xl font-bold text-[#232322]">
            {mode === "login" ? dict.titleLogin : mode === "register" ? dict.titleRegister : dict.titleForgot}
          </h1>
          <p className="mt-3 text-sm text-[#3a3a38]">{dict.subtitle}</p>

          <div className="mt-8 bg-white border border-[#232322]/15 p-7">
            {mode === "forgot" ? (
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setStatus(null);
                }}
                className="mb-6 font-mono-code text-xs tracking-[0.08em] uppercase text-[#3a3a38] hover:text-[#232322] underline underline-offset-4"
              >
                {dict.backToLogin}
              </button>
            ) : (
            <div role="tablist" className="grid grid-cols-2 border border-[#232322]/15 mb-6">
              {(["login", "register"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => {
                    setMode(m);
                    setStatus(null);
                  }}
                  className={cn(
                    "font-mono-code text-xs tracking-[0.1em] uppercase py-3 transition-colors",
                    mode === m ? "bg-[#232322] text-white" : "text-[#3a3a38] hover:bg-[#f6f5f2]"
                  )}
                >
                  {m === "login" ? dict.tabLogin : dict.tabRegister}
                </button>
              ))}
            </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "register" && (
                <label className="block">
                  <span className="sr-only">{dict.fullName}</span>
                  <input
                    type="text"
                    required
                    autoComplete="name"
                    placeholder={dict.fullName}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className={inputClass}
                  />
                </label>
              )}
              <label className="block">
                <span className="sr-only">{dict.email}</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder={dict.email}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={inputClass}
                />
              </label>
              {mode !== "forgot" && (
              <label className="block">
                <span className="sr-only">{dict.password}</span>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  placeholder={dict.password}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </label>
              )}

              {mode === "login" && (
                <button
                  type="button"
                  onClick={() => {
                    setMode("forgot");
                    setStatus(null);
                  }}
                  className="text-xs text-[#3a3a38] hover:text-[#232322] underline underline-offset-4"
                >
                  {dict.forgotPassword}
                </button>
              )}

              {status && (
                <p
                  role={status.type === "error" ? "alert" : "status"}
                  className={cn(
                    "text-sm p-3 border",
                    status.type === "error"
                      ? "border-[#232322] text-[#232322]"
                      : "border-[#d8d6d0] bg-[#f6f5f2] text-[#3a3a38]"
                  )}
                >
                  {status.msg}
                </p>
              )}

              <Button type="submit" fullWidth disabled={busy}>
                {busy
                  ? dict.processing
                  : mode === "login"
                    ? dict.submitLogin
                    : mode === "register"
                      ? dict.submitRegister
                      : dict.submitForgot}
              </Button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
