"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { getDictionary, cn } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import {
  Notice,
  SettingsNotice,
  SettingsShell,
  settingsInputClass,
} from "@/components/layout/SettingsShell";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // sama dengan batas bucket `avatars`
const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"];
const GENDERS = ["male", "female", "other"] as const;
const PHONE_PATTERN = /^\+?[0-9 -]{6,20}$/; // sama dengan check `profiles_phone_check`

interface ProfileForm {
  full_name: string;
  bio: string;
  gender: "" | (typeof GENDERS)[number];
  birth_date: string;
  phone: string;
  avatar_url: string | null;
}

/**
 * Profil Saya (`/account/settings/profile`): foto, nama, bio, jenis kelamin, tanggal lahir, no. HP, email (baca saja).
 * Nama disimpan di auth `user_metadata.full_name`, sisanya di tabel `profiles`, foto di bucket `avatars/<user_id>/`.
 * No. HP hanya bisa diisi sekali (trigger `profiles_phone_lock`); setelahnya lewat CS.
 */
export default function ProfilePage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const t = getDictionary(locale).settings;
  const { user } = useAuth();
  const userId = user?.id;

  const [form, setForm] = useState<ProfileForm | null>(null);
  const [phoneLocked, setPhoneLocked] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!userId) return;
    getSupabase()
      .from("profiles")
      .select("bio, gender, birth_date, phone, avatar_url")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data }) => {
        setPhoneLocked(Boolean(data?.phone));
        setForm({
          full_name: (user?.user_metadata?.full_name as string) || "",
          bio: data?.bio ?? "",
          gender: data?.gender ?? "",
          birth_date: data?.birth_date ?? "",
          phone: data?.phone ?? "",
          avatar_url: data?.avatar_url ?? null,
        });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- muat sekali per akun
  }, [userId]);

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const pickAvatar = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > MAX_AVATAR_BYTES || !AVATAR_TYPES.includes(file.type)) {
      setNotice({ type: "error", msg: t.photoTooLarge });
      return;
    }
    setNotice(null);
    setAvatarFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form || !userId) return;
    if (!phoneLocked && form.phone && !PHONE_PATTERN.test(form.phone.trim())) {
      setNotice({ type: "error", msg: t.invalidPhone });
      return;
    }
    setBusy(true);
    setNotice(null);
    const supabase = getSupabase();
    let uploadedPath: string | null = null;
    try {
      let avatarUrl = form.avatar_url;
      if (avatarFile) {
        uploadedPath = `${userId}/${Date.now()}.${avatarFile.type.split("/")[1]}`;
        const { error } = await supabase.storage.from("avatars").upload(uploadedPath, avatarFile, { contentType: avatarFile.type });
        if (error) throw error;
        avatarUrl = supabase.storage.from("avatars").getPublicUrl(uploadedPath).data.publicUrl;
      }

      const row: Record<string, unknown> = {
        id: userId,
        bio: form.bio.trim() || null,
        gender: form.gender || null,
        birth_date: form.birth_date || null,
        avatar_url: avatarUrl,
        updated_at: new Date().toISOString(),
      };
      if (!phoneLocked) row.phone = form.phone.trim() || null;
      const { error } = await supabase.from("profiles").upsert(row);
      if (error) throw error;

      if (form.full_name.trim() !== ((user?.user_metadata?.full_name as string) || "")) {
        const { error: nameError } = await supabase.auth.updateUser({ data: { full_name: form.full_name.trim() } });
        if (nameError) throw nameError;
      }

      // Foto lama dihapus setelah profil tersimpan (path diambil dari URL publik).
      const oldPath = form.avatar_url?.split("/avatars/")[1];
      if (uploadedPath && oldPath) await supabase.storage.from("avatars").remove([oldPath]);
      uploadedPath = null;

      setForm({ ...form, avatar_url: avatarUrl });
      setAvatarFile(null);
      setPhoneLocked(Boolean(row.phone ?? form.phone));
      setNotice({ type: "info", msg: t.profileSaved });
    } catch (err) {
      if (uploadedPath) await supabase.storage.from("avatars").remove([uploadedPath]); // jangan tinggalkan file yatim
      const msg = err instanceof Error ? err.message : "";
      setNotice({ type: "error", msg: msg.includes("PHONE_LOCKED") ? t.phoneLocked : msg || t.error });
    } finally {
      setBusy(false);
    }
  };

  const set = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => form && setForm({ ...form, [key]: value });
  const labelCls = "block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#8b8c8e] mb-2";
  const avatarSrc = preview ?? form?.avatar_url;

  return (
    <SettingsShell locale={locale} title={t.profile} backHref="/account/settings/account" backLabel={t.back} loadingLabel={t.loading}>
      {(u) =>
        !form ? (
          <p className="text-sm text-[#8b8c8e]">{t.loading}</p>
        ) : (
          <form onSubmit={save} className="space-y-6">
            <div className="flex items-center gap-5">
              <div className="relative w-24 h-24 rounded-full overflow-hidden border border-[#232322]/15 bg-[#efeeea] flex items-center justify-center">
                {avatarSrc ? (
                  <Image src={avatarSrc} alt={t.photo} fill sizes="96px" className="object-cover" unoptimized={Boolean(preview)} />
                ) : (
                  <span aria-hidden="true" className="font-display text-3xl font-bold text-[#8b8c8e]">
                    {(form.full_name || u.email || "?").charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <label className="cursor-pointer font-mono-code text-xs tracking-[0.1em] uppercase px-5 py-3 border border-[#232322] rounded-[3px] hover:bg-[#232322] hover:text-white transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2">
                {t.changePhoto}
                <input type="file" accept={AVATAR_TYPES.join(",")} onChange={pickAvatar} className="sr-only" />
              </label>
            </div>

            <label className="block">
              <span className={labelCls}>{t.fullName}</span>
              <input required maxLength={120} autoComplete="name" value={form.full_name} onChange={(e) => set("full_name", e.target.value)} className={settingsInputClass} />
            </label>

            <label className="block">
              <span className={labelCls}>{t.bio}</span>
              <textarea
                maxLength={160}
                rows={3}
                placeholder={t.bioPlaceholder}
                value={form.bio}
                onChange={(e) => set("bio", e.target.value)}
                className={settingsInputClass}
              />
              <span className="block mt-1 text-right font-mono-code text-[10px] text-[#8b8c8e]">{form.bio.length}/160</span>
            </label>

            <fieldset>
              <legend className={labelCls}>{t.gender}</legend>
              <div className="flex flex-wrap gap-2">
                {GENDERS.map((g) => (
                  <label
                    key={g}
                    className={cn(
                      "cursor-pointer px-4 py-2 border text-xs font-mono-code uppercase tracking-[0.08em] rounded-[3px] has-[:focus-visible]:outline has-[:focus-visible]:outline-2",
                      form.gender === g ? "bg-[#232322] text-white border-[#232322]" : "border-[#d8d6d0] text-[#3a3a38]"
                    )}
                  >
                    <input type="radio" name="gender" value={g} checked={form.gender === g} onChange={() => set("gender", g)} className="sr-only" />
                    {t.genders[g]}
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="block">
              <span className={labelCls}>{t.birthDate}</span>
              <input
                type="date"
                min="1900-01-01"
                max={new Date().toISOString().slice(0, 10)}
                value={form.birth_date}
                onChange={(e) => set("birth_date", e.target.value)}
                className={settingsInputClass}
              />
            </label>

            <label className="block">
              <span className={labelCls}>{t.phone}</span>
              <input
                type="tel"
                autoComplete="tel"
                disabled={phoneLocked}
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                className={settingsInputClass}
              />
              {phoneLocked && <span className="block mt-1 text-xs text-[#8b8c8e]">{t.phoneLocked}</span>}
            </label>

            <label className="block">
              <span className={labelCls}>{t.email}</span>
              <input type="email" disabled value={u.email ?? ""} className={settingsInputClass} />
            </label>

            <SettingsNotice notice={notice} />
            <Button type="submit" disabled={busy}>{t.saveProfile}</Button>
          </form>
        )
      }
    </SettingsShell>
  );
}
