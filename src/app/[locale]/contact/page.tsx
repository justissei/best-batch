"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { useBranch } from "@/hooks/useBranch";
import { buildBranchContactUrl } from "@/lib/whatsapp";
import { getDictionary } from "@/lib/utils";
import { BranchSelector } from "@/components/branches/BranchSelector";
import { Button } from "@/components/ui/Button";

/**
 * Halaman Contact & Wholesale (`/contact`):
 * 1. Kontak langsung ke WhatsApp cabang melalui BranchSelector wajib (anti salah cabang).
 * 2. Form pengajuan kemitraan B2B Wholesale (dipindahkan dari section Wholesale).
 */
export default function ContactPage() {
  const params = useParams<{ locale: string }>();
  const locale: "id" | "en" = params?.locale === "en" ? "en" : "id";
  const dict = getDictionary(locale);

  const { selectedBranchId, selectedBranch, selectBranch } = useBranch();
  const [wholesaleRef, setWholesaleRef] = useState<string | null>(null);

  const handleWholesaleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWholesaleRef("WS-" + Math.floor(100000 + Math.random() * 899999));
  };

  return (
    <div className="pt-[76px]">
      <header className="py-16 bg-[#f6f5f2] border-b border-[#232322]/15">
        <div className="max-w-[1220px] mx-auto px-5 md:px-12">
          <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
            {dict.contact.eyebrow}
          </span>
          <h1 className="mt-3 text-4xl md:text-6xl font-bold text-[#232322]">
            {dict.contact.title}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-[#3a3a38]">
            {dict.contact.subtitle}
          </p>
        </div>
      </header>

      <div className="max-w-[1220px] mx-auto px-5 md:px-12 py-16 space-y-16">
        {/* Bagian 1: Kontak WhatsApp Cabang Terpilih */}
        <section className="p-8 border border-[#232322]/15 bg-white space-y-6 max-w-3xl">
          <h2 className="text-2xl font-bold">
            {dict.contact.directTitle}
          </h2>

          <BranchSelector
            selectedBranchId={selectedBranchId}
            onSelectBranch={selectBranch}
            label={dict.contact.selectBranchLabel}
          />

          {selectedBranch && (
            <div className="p-5 bg-[#f6f5f2] border border-[#232322]/10 space-y-3">
              <div className="font-bold text-base">{selectedBranch.name}</div>
              <p className="text-sm text-[#3a3a38]">{selectedBranch.address}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={buildBranchContactUrl(selectedBranch)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center font-mono-code text-xs uppercase tracking-widest px-5 py-3 bg-[#232322] text-white rounded-[3px]"
                >
                  {dict.contact.chatWhatsapp} ({selectedBranch.whatsapp}) →
                </a>
                <a
                  href={selectedBranch.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center font-mono-code text-xs uppercase tracking-widest px-5 py-3 border border-[#232322] text-[#232322] rounded-[3px]"
                >
                  Google Maps ↗
                </a>
              </div>
            </div>
          )}
        </section>

        {/* Bagian 2: Wholesale & B2B Partnerships */}
        <section className="p-8 bg-[#f6f5f2] border border-[#232322]/15 max-w-3xl">
          <span className="font-mono-code text-xs tracking-[0.14em] uppercase text-[#8b8c8e]">
            {dict.contact.b2bEyebrow}
          </span>
          <h2 className="mt-2 text-2xl md:text-3xl font-bold">
            {dict.contact.wholesaleTitle}
          </h2>
          <p className="mt-2 text-sm text-[#3a3a38] leading-relaxed">
            {dict.contact.wholesaleDesc}
          </p>

          {wholesaleRef ? (
            <div className="mt-6 p-6 bg-white border border-[#232322]/15 text-center space-y-3">
              <span className="stamp">{dict.contact.received}</span>
              <div className="font-mono-code font-bold text-lg">
                {wholesaleRef}
              </div>
              <Button
                type="button"
                variant="ghost"
                onClick={() => setWholesaleRef(null)}
              >
                {dict.contact.sendAnother}
              </Button>
            </div>
          ) : (
            <form onSubmit={handleWholesaleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  aria-label={dict.contact.businessName}
                  placeholder={dict.contact.businessName}
                  className="px-3.5 py-3 border border-[#d8d6d0] bg-white rounded-[3px] text-sm"
                />
                <select className="px-3.5 py-3 border border-[#d8d6d0] bg-white rounded-[3px] text-sm">
                  {Object.entries(dict.contact.businessTypes).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  aria-label={dict.contact.contactPerson}
                  placeholder={dict.contact.contactPerson}
                  className="px-3.5 py-3 border border-[#d8d6d0] bg-white rounded-[3px] text-sm"
                />
                <input
                  type="tel"
                  required
                  aria-label={dict.contact.whatsappNumber}
                  placeholder={dict.contact.whatsappNumber}
                  className="px-3.5 py-3 border border-[#d8d6d0] bg-white rounded-[3px] text-sm"
                />
              </div>
              <textarea
                rows={3}
                aria-label={dict.contact.needs}
                placeholder={dict.contact.needs}
                className="w-full px-3.5 py-3 border border-[#d8d6d0] bg-white rounded-[3px] text-sm"
              />
              <Button type="submit">{dict.contact.submit}</Button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}