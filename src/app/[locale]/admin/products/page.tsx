"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { branches } from "@/data/branches";
import { AdminShell } from "@/components/layout/AdminShell";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency } from "@/lib/currency";
import { ProductRow } from "@/lib/products";
import { getSupabase } from "@/lib/supabase";
import { cn, getDictionary } from "@/lib/utils";
import { LocalizedText, ProductCategory, ProductIconType, PurchaseType } from "@/types/product";

const CATEGORIES: ProductCategory[] = ["coffee-menu", "coffee-beans", "pastry", "merch"];
const PURCHASE_TYPES: PurchaseType[] = ["in-store", "whatsapp", "ecommerce"];
const ICONS: ProductIconType[] = ["cup", "pastry", "tool", "bag"];
const DEFAULT_TYPE: Record<ProductCategory, PurchaseType> = {
  "coffee-menu": "in-store",
  pastry: "whatsapp",
  "coffee-beans": "ecommerce",
  merch: "ecommerce",
};
const BUCKET = "product-images";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ID_PATTERN = /^[a-z0-9-]+$/;

/** Nilai formulir: angka disimpan sebagai string agar input bisa dikosongkan saat mengetik. */
interface FormState {
  id: string;
  name: string;
  category: ProductCategory;
  purchaseType: PurchaseType;
  price: string;
  stock: string;
  sortOrder: string;
  unit: LocalizedText;
  stamp: LocalizedText;
  description: LocalizedText;
  icon: ProductIconType;
  availableBranches: string[];
  isActive: boolean;
  isBestSeller: boolean;
  image: string | null;
}

const emptyForm = (): FormState => ({
  id: "",
  name: "",
  category: "coffee-beans",
  purchaseType: "ecommerce",
  price: "",
  stock: "0",
  sortOrder: "0",
  unit: { id: "", en: "" },
  stamp: { id: "", en: "" },
  description: { id: "", en: "" },
  icon: "cup",
  availableBranches: branches.map((b) => b.id),
  isActive: true,
  isBestSeller: false,
  image: null,
});

const rowToForm = (row: ProductRow): FormState => ({
  id: row.id,
  name: row.name,
  category: row.category,
  purchaseType: row.purchase_type,
  price: String(row.price),
  stock: String(row.stock),
  sortOrder: String(row.sort_order),
  unit: row.unit,
  stamp: row.stamp,
  description: row.description,
  icon: row.icon,
  availableBranches: row.available_branches,
  isActive: row.is_active,
  isBestSeller: row.is_best_seller,
  image: row.image,
});

const slugify = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

/** Path objek Storage dari URL publik, atau null bila gambar bukan milik bucket ini. */
function storagePath(url: string | null): string | null {
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const i = url?.indexOf(marker) ?? -1;
  return url && i >= 0 ? decodeURIComponent(url.slice(i + marker.length)) : null;
}

/**
 * Dashboard Admin — Kelola Produk (`/admin/products`):
 * tambah, edit, hapus produk/menu; atur stok (+/− atomik lewat RPC `adjust_stock`);
 * unggah foto ke Supabase Storage; aktif/nonaktifkan produk.
 */
export default function AdminProductsPage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  return (
    <AdminShell locale={locale} active="products">
      <ProductManager locale={locale} />
    </AdminShell>
  );
}

function ProductManager({ locale }: { locale: "id" | "en" }) {
  const fullDict = getDictionary(locale);
  const dict = fullDict.admin;
  const router = useRouter();

  const [rows, setRows] = useState<ProductRow[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [editing, setEditing] = useState<{ mode: "create" | "edit"; form: FormState; original: string | null } | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await getSupabase()
      .from("products")
      .select("*")
      .order("sort_order")
      .order("created_at");
    setLoadError(Boolean(error));
    setRows((data as ProductRow[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  // Katalog publik diambil di server (layout) → minta Next memuat ulang setelah data berubah.
  const afterChange = async (message: string) => {
    await load();
    router.refresh();
    setNotice(message);
  };

  const openCreate = () => {
    setEditing({ mode: "create", form: emptyForm(), original: null });
    setFile(null);
    setFormError(null);
  };

  const openEdit = (row: ProductRow) => {
    setEditing({ mode: "edit", form: rowToForm(row), original: row.image });
    setFile(null);
    setFormError(null);
  };

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setEditing((prev) => (prev ? { ...prev, form: { ...prev.form, [key]: value } } : prev));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const { form, mode, original } = editing;
    const price = Number(form.price);
    const stock = Number(form.stock);
    const sortOrder = Number(form.sortOrder || 0);

    if (!ID_PATTERN.test(form.id)) return setFormError(dict.errId);
    if (!form.name.trim()) return setFormError(dict.errName);
    if (!Number.isInteger(price) || price < 0) return setFormError(dict.errPrice);
    if (!Number.isInteger(stock) || stock < 0) return setFormError(dict.errStock);
    if (form.availableBranches.length === 0) return setFormError(dict.errBranches);
    if (file && (!file.type.startsWith("image/") || file.size > MAX_IMAGE_BYTES)) return setFormError(dict.errImage);

    setSaving(true);
    setFormError(null);
    const supabase = getSupabase();
    let image = form.image;

    if (file) {
      const path = `${form.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
      const { error } = await supabase.storage.from(BUCKET).upload(path, file, { contentType: file.type });
      if (error) {
        setSaving(false);
        return setFormError(`${dict.errUpload} (${error.message})`);
      }
      image = supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    }

    const row = {
      name: form.name.trim(),
      category: form.category,
      purchase_type: form.purchaseType,
      price,
      stock,
      sort_order: sortOrder,
      unit: form.unit,
      stamp: form.stamp,
      description: form.description,
      icon: form.icon,
      available_branches: form.availableBranches,
      is_active: form.isActive,
      is_best_seller: form.isBestSeller,
      image,
      updated_at: new Date().toISOString(),
    };

    const { error } =
      mode === "create"
        ? await supabase.from("products").insert({ id: form.id, ...row })
        : await supabase.from("products").update(row).eq("id", form.id);

    if (error) {
      // Foto baru sudah terunggah tapi data gagal disimpan → hapus agar tidak jadi file yatim.
      const uploaded = file ? storagePath(image) : null;
      if (uploaded) await supabase.storage.from(BUCKET).remove([uploaded]);
      setSaving(false);
      return setFormError(error.code === "23505" ? dict.errDuplicate : `${dict.errSave} (${error.message})`);
    }

    // Foto lama diganti/dihapus → bersihkan dari Storage (gagal di sini tidak membatalkan penyimpanan).
    const oldPath = original !== image ? storagePath(original) : null;
    if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath]);

    setSaving(false);
    setEditing(null);
    setFile(null);
    await afterChange(mode === "create" ? dict.created : dict.updated);
  };

  const handleDelete = async (row: ProductRow) => {
    if (!window.confirm(dict.confirmDelete.replace("{name}", row.name))) return;
    setBusyId(row.id);
    const supabase = getSupabase();
    const { error } = await supabase.from("products").delete().eq("id", row.id);
    if (error) {
      setBusyId(null);
      return setNotice(`${dict.errDelete} (${error.message})`);
    }
    const path = storagePath(row.image);
    if (path) await supabase.storage.from(BUCKET).remove([path]);
    setBusyId(null);
    await afterChange(dict.deleted);
  };

  const handleAdjust = async (row: ProductRow, delta: number) => {
    setBusyId(row.id);
    const { data, error } = await getSupabase().rpc("adjust_stock", { p_product_id: row.id, p_delta: delta });
    setBusyId(null);
    if (error) return setNotice(`${dict.errSave} (${error.message})`);
    setRows((prev) => prev?.map((r) => (r.id === row.id ? { ...r, stock: data as number } : r)) ?? prev);
    router.refresh();
  };

  const handleToggleActive = async (row: ProductRow) => {
    setBusyId(row.id);
    const { error } = await getSupabase()
      .from("products")
      .update({ is_active: !row.is_active, updated_at: new Date().toISOString() })
      .eq("id", row.id);
    setBusyId(null);
    if (error) return setNotice(`${dict.errSave} (${error.message})`);
    await afterChange(dict.updated);
  };

  if (rows === null) return <p className="text-sm text-[#8b8c8e]">{dict.loading}</p>;
  if (loadError) return <p role="alert" className="text-sm text-[#232322]">{dict.loadFailed}</p>;

  const inputClass =
    "w-full px-3 py-2.5 border border-[#d8d6d0] rounded-[3px] text-sm bg-white focus:outline-none focus:border-[#232322]";
  const labelClass = "block font-mono-code text-[10px] uppercase tracking-[0.1em] text-[#3a3a38] mb-1";
  const form = editing?.form;
  const shownImage = preview ?? form?.image ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#3a3a38]">{dict.productCount.replace("{n}", String(rows.length))}</p>
        <Button type="button" onClick={openCreate}>
          + {dict.addProduct}
        </Button>
      </div>

      {notice && (
        <p role="status" className="text-sm p-3 border border-[#d8d6d0] bg-[#f6f5f2] flex justify-between gap-4">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label={dict.close} className="text-[#8b8c8e]">
            ✕
          </button>
        </p>
      )}

      <div className="border border-[#232322]/15 bg-white overflow-x-auto">
        <table className="w-full text-sm min-w-[860px]">
          <thead>
            <tr className="font-mono-code text-[10px] uppercase tracking-wider text-[#8b8c8e] text-left border-b border-[#232322]/15">
              <th className="p-3 font-normal">{dict.photo}</th>
              <th className="p-3 font-normal">{dict.product}</th>
              <th className="p-3 font-normal">{dict.type}</th>
              <th className="p-3 font-normal text-right">{dict.price}</th>
              <th className="p-3 font-normal text-center">{dict.stock}</th>
              <th className="p-3 font-normal">{dict.status}</th>
              <th className="p-3 font-normal text-right">{dict.actions}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const busy = busyId === row.id;
              return (
                <tr key={row.id} className={cn("border-t border-[#232322]/10", !row.is_active && "text-[#8b8c8e]")}>
                  <td className="p-3">
                    <div className="relative w-16 aspect-[4/3] bg-[#ecece8] overflow-hidden">
                      {row.image && <Image src={row.image} alt={row.name} fill sizes="64px" className="object-cover" />}
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="font-semibold">{row.name}</div>
                    <div className="font-mono-code text-[10px] text-[#8b8c8e]">
                      {row.id} · {fullDict.products.tabs[row.category]}
                    </div>
                  </td>
                  <td className="p-3 font-mono-code text-xs">{dict.typeLabels[row.purchase_type]}</td>
                  <td className="p-3 text-right font-mono-code">{formatCurrency(row.price)}</td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        disabled={busy || row.stock === 0}
                        onClick={() => handleAdjust(row, -1)}
                        aria-label={`${dict.decreaseStock} ${row.name}`}
                        className="w-7 h-7 border border-[#d8d6d0] rounded-full font-mono-code disabled:opacity-30"
                      >
                        –
                      </button>
                      <span className={cn("w-10 text-center font-mono-code font-bold", row.stock === 0 && "underline")}>
                        {row.stock}
                      </span>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleAdjust(row, 1)}
                        aria-label={`${dict.increaseStock} ${row.name}`}
                        className="w-7 h-7 border border-[#d8d6d0] rounded-full font-mono-code disabled:opacity-30"
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className="p-3">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleToggleActive(row)}
                      aria-pressed={row.is_active}
                      className={cn(
                        "font-mono-code text-[10px] uppercase tracking-wider px-2.5 py-1 border rounded-[3px]",
                        row.is_active ? "border-[#232322] text-[#232322]" : "border-[#d8d6d0] text-[#8b8c8e]"
                      )}
                    >
                      {row.is_active ? dict.active : dict.inactive}
                    </button>
                  </td>
                  <td className="p-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEdit(row)}
                      className="font-mono-code text-[11px] uppercase border-b border-[#232322] mr-4"
                    >
                      {dict.edit}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDelete(row)}
                      className="font-mono-code text-[11px] uppercase text-[#8b8c8e] hover:text-[#232322]"
                    >
                      {dict.delete}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => !saving && setEditing(null)}
        title={editing?.mode === "create" ? dict.addProduct : dict.editProduct}
        closeLabel={dict.close}
        size="lg"
      >
        {form && (
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="sm:col-span-2">
                <span className={labelClass}>{dict.fieldName} *</span>
                <input
                  required
                  value={form.name}
                  onChange={(e) => {
                    setField("name", e.target.value);
                    if (editing?.mode === "create") setField("id", slugify(e.target.value));
                  }}
                  className={inputClass}
                />
              </label>
              <label>
                <span className={labelClass}>{dict.fieldId} *</span>
                <input
                  required
                  value={form.id}
                  disabled={editing?.mode === "edit"}
                  onChange={(e) => setField("id", e.target.value)}
                  className={cn(inputClass, "font-mono-code disabled:bg-[#f6f5f2]")}
                />
              </label>
              <label>
                <span className={labelClass}>{dict.fieldCategory}</span>
                <select
                  value={form.category}
                  onChange={(e) => {
                    const category = e.target.value as ProductCategory;
                    setField("category", category);
                    setField("purchaseType", DEFAULT_TYPE[category]);
                  }}
                  className={inputClass}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {fullDict.products.tabs[c]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className={labelClass}>{dict.type}</span>
                <select
                  value={form.purchaseType}
                  onChange={(e) => setField("purchaseType", e.target.value as PurchaseType)}
                  className={inputClass}
                >
                  {PURCHASE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {dict.typeLabels[t]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className={labelClass}>{dict.fieldIcon}</span>
                <select
                  value={form.icon}
                  onChange={(e) => setField("icon", e.target.value as ProductIconType)}
                  className={inputClass}
                >
                  {ICONS.map((i) => (
                    <option key={i} value={i}>
                      {dict.iconLabels[i]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className={labelClass}>{dict.price} (Rp) *</span>
                <input
                  required
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={form.price}
                  onChange={(e) => setField("price", e.target.value)}
                  className={cn(inputClass, "font-mono-code")}
                />
              </label>
              <label>
                <span className={labelClass}>{dict.stock} *</span>
                <input
                  required
                  type="number"
                  min={0}
                  step={1}
                  inputMode="numeric"
                  value={form.stock}
                  onChange={(e) => setField("stock", e.target.value)}
                  className={cn(inputClass, "font-mono-code")}
                />
              </label>
              {(["unit", "stamp"] as const).map((field) =>
                (["id", "en"] as const).map((lang) => (
                  <label key={`${field}-${lang}`}>
                    <span className={labelClass}>
                      {field === "unit" ? dict.fieldUnit : dict.fieldStamp} ({lang.toUpperCase()})
                    </span>
                    <input
                      value={form[field][lang]}
                      onChange={(e) => setField(field, { ...form[field], [lang]: e.target.value })}
                      className={inputClass}
                    />
                  </label>
                ))
              )}
              {(["id", "en"] as const).map((lang) => (
                <label key={`desc-${lang}`} className="sm:col-span-2">
                  <span className={labelClass}>
                    {dict.fieldDescription} ({lang.toUpperCase()})
                  </span>
                  <textarea
                    rows={2}
                    value={form.description[lang]}
                    onChange={(e) => setField("description", { ...form.description, [lang]: e.target.value })}
                    className={inputClass}
                  />
                </label>
              ))}
            </div>

            <fieldset>
              <legend className={labelClass}>{dict.fieldBranches} *</legend>
              <div className="flex flex-wrap gap-4 text-sm">
                {branches.map((b) => (
                  <label key={b.id} className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      className="accent-[#232322]"
                      checked={form.availableBranches.includes(b.id)}
                      onChange={(e) =>
                        setField(
                          "availableBranches",
                          e.target.checked
                            ? [...form.availableBranches, b.id]
                            : form.availableBranches.filter((id) => id !== b.id)
                        )
                      }
                    />
                    {b.name}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  className="accent-[#232322]"
                  checked={form.isActive}
                  onChange={(e) => setField("isActive", e.target.checked)}
                />
                {dict.fieldActive}
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  className="accent-[#232322]"
                  checked={form.isBestSeller}
                  onChange={(e) => setField("isBestSeller", e.target.checked)}
                />
                {dict.fieldBestSeller}
              </label>
              <label className="inline-flex items-center gap-2">
                {dict.fieldSortOrder}
                <input
                  type="number"
                  step={1}
                  value={form.sortOrder}
                  onChange={(e) => setField("sortOrder", e.target.value)}
                  className={cn(inputClass, "w-20 py-1.5 font-mono-code")}
                />
              </label>
            </div>

            <div>
              <span className={labelClass}>{dict.photo}</span>
              <div className="flex items-start gap-4">
                <div className="relative w-32 aspect-[4/3] bg-[#ecece8] border border-[#d8d6d0] overflow-hidden shrink-0">
                  {shownImage && (
                    // eslint-disable-next-line @next/next/no-img-element -- pratinjau blob lokal, bukan aset situs
                    <img src={shownImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
                  )}
                </div>
                <div className="space-y-2 text-sm">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    aria-label={dict.photo}
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="block text-xs"
                  />
                  <p className="font-mono-code text-[10px] text-[#8b8c8e]">{dict.photoHint}</p>
                  {(form.image || file) && (
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null);
                        setField("image", null);
                      }}
                      className="font-mono-code text-[11px] uppercase border-b border-[#232322]"
                    >
                      {dict.removePhoto}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {formError && (
              <p role="alert" className="text-sm p-3 border border-[#232322]">
                {formError}
              </p>
            )}

            <div className="flex gap-3 justify-end">
              <Button type="button" variant="ghost" disabled={saving} onClick={() => setEditing(null)}>
                {dict.cancel}
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? dict.saving : dict.save}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
