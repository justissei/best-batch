"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { getDictionary, cn } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";

const MAX_ADDRESSES = 5; // dijaga juga oleh trigger `addresses_before_insert` di database

const ADDRESS_LABELS = ["home", "office", "other"] as const;

interface AddressRow {
  id: string;
  label: (typeof ADDRESS_LABELS)[number];
  full_name: string;
  phone: string;
  address: string;
  city: string;
  postal_code: string;
  is_primary: boolean;
}

type AddressDraft = Omit<AddressRow, "id" | "is_primary">;
const EMPTY_DRAFT: AddressDraft = { label: "home", full_name: "", phone: "", address: "", city: "", postal_code: "" };

type Notice = { type: "error" | "info"; msg: string } | null;

/**
 * Halaman Pengaturan Akun (`/account/settings`): ubah nama, kelola maks. 5 alamat pengiriman
 * (satu alamat utama, label rumah/kantor/lainnya) dan ubah kata sandi.
 * `?recovery=1` = dibuka dari tautan email "lupa kata sandi" (sesi pemulihan Supabase).
 */
export default function AccountSettingsPage() {
  const params = useParams<{ locale: string }>();
  const router = useRouter();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const dict = getDictionary(locale).settings;
  const { user, loading } = useAuth();

  const [recovery, setRecovery] = useState(false);
  const passwordRef = useRef<HTMLElement>(null);

  const [fullName, setFullName] = useState("");
  const [nameNotice, setNameNotice] = useState<Notice>(null);

  const [addresses, setAddresses] = useState<AddressRow[] | null>(null);
  const [editing, setEditing] = useState<{ id: string | null; draft: AddressDraft } | null>(null);
  const [addressNotice, setAddressNotice] = useState<Notice>(null);

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [passwordNotice, setPasswordNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const loadAddresses = useCallback(async () => {
    const { data, error } = await getSupabase()
      .from("addresses")
      .select("id, label, full_name, phone, address, city, postal_code, is_primary")
      .order("is_primary", { ascending: false })
      .order("created_at");
    if (error) setAddressNotice({ type: "error", msg: error.message });
    setAddresses((data as AddressRow[]) ?? []);
  }, []);

  // Sesi pemulihan dari tautan email baru terbentuk setelah supabase-js membaca URL, jadi tunggu `loading` selesai.
  // Bergantung pada `userId` (bukan objek `user`) agar updateUser() tidak memicu muat ulang/reset form.
  const userId = user?.id;
  useEffect(() => {
    if (loading) return;
    if (!userId) {
      router.replace(`/${locale}/login?next=/${locale}/account/settings`);
      return;
    }
    setFullName((user?.user_metadata?.full_name as string) || "");
    loadAddresses();
    if (new URLSearchParams(window.location.search).get("recovery") === "1") {
      setRecovery(true);
      setTimeout(() => passwordRef.current?.scrollIntoView({ behavior: "smooth" }), 300);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sengaja hanya saat akun berganti
  }, [userId, loading, locale, router, loadAddresses]);

  const run = async (key: string, setNotice: (n: Notice) => void, fn: () => Promise<string | void>) => {
    setBusy(key);
    setNotice(null);
    try {
      const ok = await fn();
      if (ok) setNotice({ type: "info", msg: ok });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setNotice({
        type: "error",
        msg: msg.includes("ADDRESS_LIMIT") ? dict.limitReached.replace("{max}", String(MAX_ADDRESSES)) : msg || dict.error,
      });
    } finally {
      setBusy(null);
    }
  };

  const saveName = (e: React.FormEvent) => {
    e.preventDefault();
    run("name", setNameNotice, async () => {
      const { error } = await getSupabase().auth.updateUser({ data: { full_name: fullName.trim() } });
      if (error) throw error;
      return dict.nameSaved;
    });
  };

  const saveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    run("address", setAddressNotice, async () => {
      const table = getSupabase().from("addresses");
      const { error } = editing.id
        ? await table.update(editing.draft).eq("id", editing.id)
        : await table.insert(editing.draft);
      if (error) throw error;
      setEditing(null);
      await loadAddresses();
      return dict.saved;
    });
  };

  const makePrimary = (id: string) =>
    run(id, setAddressNotice, async () => {
      const { error } = await getSupabase().rpc("set_primary_address", { p_id: id });
      if (error) throw error;
      await loadAddresses();
    });

  const deleteAddress = (id: string) => {
    if (!window.confirm(dict.confirmDelete)) return;
    run(id, setAddressNotice, async () => {
      const { error } = await getSupabase().from("addresses").delete().eq("id", id);
      if (error) throw error;
      await loadAddresses();
    });
  };

  const savePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setPasswordNotice({ type: "error", msg: dict.passwordMismatch });
      return;
    }
    run("password", setPasswordNotice, async () => {
      const { error } = await getSupabase().auth.updateUser({ password });
      if (error) throw error;
      setPassword("");
      setConfirm("");
      setRecovery(false);
      return dict.passwordSaved;
    });
  };

  const inputClass =
    "w-full px-3.5 py-3 border border-[#d8d6d0] rounded-[3px] text-sm bg-white focus:outline-none focus:border-[#232322]";
  const linkButton =
    "font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#3a3a38] hover:text-[#232322] underline underline-offset-4 disabled:opacity-40";

  const noticeEl = (n: Notice) =>
    n && (
      <p
        role={n.type === "error" ? "alert" : "status"}
        className={cn(
          "text-sm p-3 border",
          n.type === "error" ? "border-[#232322] text-[#232322]" : "border-[#d8d6d0] bg-[#f6f5f2] text-[#3a3a38]"
        )}
      >
        {n.msg}
      </p>
    );

  const draftField = (name: Exclude<keyof AddressDraft, "label">, placeholder: string, opts: { type?: string; autoComplete: string; wide?: boolean }) =>
    editing && (
      <label className={cn("block", opts.wide && "sm:col-span-2")}>
        <span className="sr-only">{placeholder}</span>
        <input
          type={opts.type ?? "text"}
          required
          autoComplete={opts.autoComplete}
          placeholder={placeholder}
          value={editing.draft[name]}
          onChange={(e) => setEditing({ ...editing, draft: { ...editing.draft, [name]: e.target.value } })}
          className={inputClass}
        />
      </label>
    );

  if (!user) {
    return (
      <div className="pt-[76px] py-24 text-center text-sm text-[#8b8c8e]">{dict.loading}</div>
    );
  }

  return (
    <div className="pt-[76px]">
      <header className="py-14 bg-[#f6f5f2] border-b border-[#232322]/15">
        <div className="max-w-[1220px] mx-auto px-5 md:px-12">
          <Link href={`/${locale}/account`} className={linkButton}>
            {dict.back}
          </Link>
          <span className="block mt-6 font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
            {dict.eyebrow}
          </span>
          <h1 className="mt-3 text-3xl md:text-5xl font-bold text-[#232322]">{dict.title}</h1>
          <p className="mt-3 text-sm text-[#3a3a38]">{user.email}</p>
        </div>
      </header>

      <div className="max-w-[820px] mx-auto px-5 md:px-12 py-14 space-y-14">
        {recovery && noticeEl({ type: "info", msg: dict.recoveryNotice })}

        {/* Profil */}
        <section>
          <h2 className="text-lg font-bold mb-4">{dict.profileTitle}</h2>
          <form onSubmit={saveName} className="space-y-4">
            <label className="block">
              <span className="sr-only">{dict.fullName}</span>
              <input
                type="text"
                required
                maxLength={120}
                autoComplete="name"
                placeholder={dict.fullName}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={inputClass}
              />
            </label>
            {noticeEl(nameNotice)}
            <Button type="submit" disabled={busy === "name"}>{dict.saveName}</Button>
          </form>
        </section>

        {/* Alamat */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
            <div>
              <h2 className="text-lg font-bold">{dict.addressesTitle}</h2>
              <p className="mt-1 text-xs text-[#8b8c8e]">
                {dict.addressesHint.replace("{max}", String(MAX_ADDRESSES))}
              </p>
            </div>
            {addresses && !editing && addresses.length < MAX_ADDRESSES && (
              <Button type="button" variant="ghost" onClick={() => setEditing({ id: null, draft: { ...EMPTY_DRAFT, full_name: fullName } })}>
                {dict.addAddress}
              </Button>
            )}
          </div>

          <div className="space-y-4">
            {noticeEl(addressNotice)}
            {addresses && addresses.length >= MAX_ADDRESSES && !editing && (
              <p className="text-xs text-[#8b8c8e]">{dict.limitReached.replace("{max}", String(MAX_ADDRESSES))}</p>
            )}

            {editing && (
              <form onSubmit={saveAddress} className="border border-[#232322] p-5 space-y-4 bg-white">
                <h3 className="font-bold text-sm">{editing.id ? dict.editAddress : dict.newAddress}</h3>
                <fieldset>
                  <legend className="font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#8b8c8e] mb-2">
                    {dict.labelField}
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {ADDRESS_LABELS.map((l) => (
                      <label
                        key={l}
                        className={cn(
                          "cursor-pointer px-4 py-2 border text-xs font-mono-code uppercase tracking-[0.08em] rounded-[3px] has-[:focus-visible]:outline has-[:focus-visible]:outline-2",
                          editing.draft.label === l ? "bg-[#232322] text-white border-[#232322]" : "border-[#d8d6d0] text-[#3a3a38]"
                        )}
                      >
                        <input
                          type="radio"
                          name="address-label"
                          value={l}
                          checked={editing.draft.label === l}
                          onChange={() => setEditing({ ...editing, draft: { ...editing.draft, label: l } })}
                          className="sr-only"
                        />
                        {dict.labels[l]}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {draftField("full_name", dict.recipient, { autoComplete: "name" })}
                  {draftField("phone", dict.phone, { type: "tel", autoComplete: "tel" })}
                  {draftField("address", dict.address, { autoComplete: "street-address", wide: true })}
                  {draftField("city", dict.city, { autoComplete: "address-level2" })}
                  {draftField("postal_code", dict.postalCode, { autoComplete: "postal-code" })}
                </div>
                <div className="flex gap-3">
                  <Button type="submit" disabled={busy === "address"}>{dict.save}</Button>
                  <Button type="button" variant="ghost" onClick={() => setEditing(null)}>{dict.cancel}</Button>
                </div>
              </form>
            )}

            {addresses === null ? (
              <p className="text-sm text-[#8b8c8e]">{dict.loading}</p>
            ) : addresses.length === 0 && !editing ? (
              <div className="p-10 border border-[#232322]/15 text-center text-sm text-[#3a3a38]">{dict.noAddresses}</div>
            ) : (
              <ul className="divide-y divide-[#232322]/15 border border-[#232322]/15">
                {addresses.map((a) => (
                  <li key={a.id} className="p-5 flex flex-wrap justify-between gap-4">
                    <div className="text-sm text-[#3a3a38]">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="stamp">{a.is_primary ? dict.primary : dict.other}</span>
                        <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#8b8c8e]">
                          {dict.labels[a.label]}
                        </span>
                      </div>
                      <div className="font-semibold text-[#232322]">{a.full_name} · {a.phone}</div>
                      <div>{a.address}</div>
                      <div>{a.city} {a.postal_code}</div>
                    </div>
                    <div className="flex flex-wrap items-start gap-4">
                      {!a.is_primary && (
                        <button type="button" disabled={busy === a.id} onClick={() => makePrimary(a.id)} className={linkButton}>
                          {dict.makePrimary}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditing({
                            id: a.id,
                            draft: { label: a.label, full_name: a.full_name, phone: a.phone, address: a.address, city: a.city, postal_code: a.postal_code },
                          });
                        }}
                        className={linkButton}
                      >
                        {dict.edit}
                      </button>
                      <button type="button" disabled={busy === a.id} onClick={() => deleteAddress(a.id)} className={linkButton}>
                        {dict.delete}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Kata sandi */}
        <section ref={passwordRef} className="scroll-mt-[96px]">
          <h2 className="text-lg font-bold mb-4">{dict.passwordTitle}</h2>
          <form onSubmit={savePassword} className="space-y-4">
            <input type="email" hidden readOnly autoComplete="username" value={user.email ?? ""} />
            <label className="block">
              <span className="sr-only">{dict.newPassword}</span>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder={dict.newPassword}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClass}
              />
            </label>
            <label className="block">
              <span className="sr-only">{dict.confirmPassword}</span>
              <input
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder={dict.confirmPassword}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={inputClass}
              />
            </label>
            {noticeEl(passwordNotice)}
            <Button type="submit" disabled={busy === "password"}>{dict.savePassword}</Button>
          </form>
        </section>
      </div>
    </div>
  );
}
