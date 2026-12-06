"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getDictionary, cn } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Notice, SettingsNotice, SettingsShell, settingsInputClass } from "@/components/layout/SettingsShell";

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

/**
 * Alamat Saya (`/account/settings/addresses`): maks. 5 alamat, satu alamat utama (dipakai otomatis di checkout),
 * label rumah/kantor/lainnya.
 */
export default function AddressesPage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const t = getDictionary(locale).settings;
  const { user } = useAuth();
  const userId = user?.id;

  const [addresses, setAddresses] = useState<AddressRow[] | null>(null);
  const [editing, setEditing] = useState<{ id: string | null; draft: AddressDraft } | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const loadAddresses = useCallback(async () => {
    const { data, error } = await getSupabase()
      .from("addresses")
      .select("id, label, full_name, phone, address, city, postal_code, is_primary")
      .order("is_primary", { ascending: false })
      .order("created_at");
    if (error) setNotice({ type: "error", msg: error.message });
    setAddresses((data as AddressRow[]) ?? []);
  }, []);

  useEffect(() => {
    if (userId) loadAddresses();
  }, [userId, loadAddresses]);

  const run = async (key: string, fn: () => Promise<string | void>) => {
    setBusy(key);
    setNotice(null);
    try {
      const ok = await fn();
      if (ok) setNotice({ type: "info", msg: ok });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      setNotice({
        type: "error",
        msg: msg.includes("ADDRESS_LIMIT") ? t.limitReached.replace("{max}", String(MAX_ADDRESSES)) : msg || t.error,
      });
    } finally {
      setBusy(null);
    }
  };

  const saveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    run("address", async () => {
      const table = getSupabase().from("addresses");
      const { error } = editing.id
        ? await table.update(editing.draft).eq("id", editing.id)
        : await table.insert(editing.draft);
      if (error) throw error;
      setEditing(null);
      await loadAddresses();
      return t.saved;
    });
  };

  const makePrimary = (id: string) =>
    run(id, async () => {
      const { error } = await getSupabase().rpc("set_primary_address", { p_id: id });
      if (error) throw error;
      await loadAddresses();
    });

  const deleteAddress = (id: string) => {
    if (!window.confirm(t.confirmDelete)) return;
    run(id, async () => {
      const { error } = await getSupabase().from("addresses").delete().eq("id", id);
      if (error) throw error;
      await loadAddresses();
    });
  };

  const linkButton =
    "font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#3a3a38] hover:text-[#232322] underline underline-offset-4 disabled:opacity-40";

  const draftField = (
    name: Exclude<keyof AddressDraft, "label">,
    placeholder: string,
    opts: { type?: string; autoComplete: string; wide?: boolean }
  ) =>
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
          className={settingsInputClass}
        />
      </label>
    );

  return (
    <SettingsShell locale={locale} title={t.addressesMenu} backHref="/account/settings" backLabel={t.back} loadingLabel={t.loading}>
      {() => (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <p className="text-xs text-[#8b8c8e]">{t.addressesHint.replace("{max}", String(MAX_ADDRESSES))}</p>
            {addresses && !editing && addresses.length < MAX_ADDRESSES && (
              <Button
                type="button"
                variant="ghost"
                onClick={() =>
                  setEditing({ id: null, draft: { ...EMPTY_DRAFT, full_name: (user?.user_metadata?.full_name as string) || "" } })
                }
              >
                {t.addAddress}
              </Button>
            )}
          </div>

          <SettingsNotice notice={notice} />
          {addresses && addresses.length >= MAX_ADDRESSES && !editing && (
            <p className="text-xs text-[#8b8c8e]">{t.limitReached.replace("{max}", String(MAX_ADDRESSES))}</p>
          )}

          {editing && (
            <form onSubmit={saveAddress} className="border border-[#232322] p-5 space-y-4 bg-white">
              <h2 className="font-bold text-sm">{editing.id ? t.editAddress : t.newAddress}</h2>
              <fieldset>
                <legend className="font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#8b8c8e] mb-2">
                  {t.labelField}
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
                      {t.labels[l]}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {draftField("full_name", t.recipient, { autoComplete: "name" })}
                {draftField("phone", t.phone, { type: "tel", autoComplete: "tel" })}
                {draftField("address", t.address, { autoComplete: "street-address", wide: true })}
                {draftField("city", t.city, { autoComplete: "address-level2" })}
                {draftField("postal_code", t.postalCode, { autoComplete: "postal-code" })}
              </div>
              <div className="flex gap-3">
                <Button type="submit" disabled={busy === "address"}>{t.save}</Button>
                <Button type="button" variant="ghost" onClick={() => setEditing(null)}>{t.cancel}</Button>
              </div>
            </form>
          )}

          {addresses === null ? (
            <p className="text-sm text-[#8b8c8e]">{t.loading}</p>
          ) : addresses.length === 0 && !editing ? (
            <div className="p-10 border border-[#232322]/15 text-center text-sm text-[#3a3a38]">{t.noAddresses}</div>
          ) : (
            <ul className="divide-y divide-[#232322]/15 border border-[#232322]/15 bg-white">
              {addresses.map((a) => (
                <li key={a.id} className="p-5 flex flex-wrap justify-between gap-4">
                  <div className="text-sm text-[#3a3a38]">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="stamp">{a.is_primary ? t.primary : t.other}</span>
                      <span className="font-mono-code text-[11px] uppercase tracking-[0.08em] text-[#8b8c8e]">
                        {t.labels[a.label]}
                      </span>
                    </div>
                    <div className="font-semibold text-[#232322]">{a.full_name} · {a.phone}</div>
                    <div>{a.address}</div>
                    <div>{a.city} {a.postal_code}</div>
                  </div>
                  <div className="flex flex-wrap items-start gap-4">
                    {!a.is_primary && (
                      <button type="button" disabled={busy === a.id} onClick={() => makePrimary(a.id)} className={linkButton}>
                        {t.makePrimary}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          id: a.id,
                          draft: { label: a.label, full_name: a.full_name, phone: a.phone, address: a.address, city: a.city, postal_code: a.postal_code },
                        })
                      }
                      className={linkButton}
                    >
                      {t.edit}
                    </button>
                    <button type="button" disabled={busy === a.id} onClick={() => deleteAddress(a.id)} className={linkButton}>
                      {t.delete}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </SettingsShell>
  );
}
