"use client";

import React, { useState } from "react";
import { useBranch } from "@/hooks/useBranch";
import { buildReservationWhatsAppUrl } from "@/lib/whatsapp";
import { BranchSelector } from "@/components/branches/BranchSelector";
import { Button } from "@/components/ui/Button";

interface ReservationFormProps {
  dict: {
    eyebrow: string;
    title: string;
    subtitle: string;
    branchLabel: string;
    nameLabel: string;
    dateLabel: string;
    timeLabel: string;
    guestsLabel: string;
    notesLabel: string;
    submitButton: string;
    branchGuardNote: string;
  };
}

/**
 * Formulir Reservasi Meja (Section 06):
 * Alur wajib: Pilih Cabang (Aloha PIK 2 / Golf Island PIK 2 / Sunter) -> Isi Data ->
 * Buka WhatsApp cabang terpilih dengan format pesan otomatis untuk dikonfirmasi staf.
 * Digunakan oleh: src/app/[locale]/space/page.tsx, src/app/[locale]/contact/page.tsx
 */
export function ReservationForm({ dict }: ReservationFormProps) {
  const { selectedBranchId, selectedBranch, selectBranch } = useBranch();
  const [customerName, setCustomerName] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [guests, setGuests] = useState("2");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBranch) {
      setErrorMsg("Silakan pilih salah satu cabang tujuan terlebih dahulu.");
      return;
    }
    setErrorMsg("");

    const waUrl = buildReservationWhatsAppUrl({
      branch: selectedBranch,
      customerName,
      date,
      time,
      guests,
      notes,
    });

    window.open(waUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div id="reservation-section" className="bg-[#f6f5f2] border border-[#232322]/15 p-6 md:p-10 scroll-mt-24">
      <div className="max-w-2xl">
        <span className="font-mono-code text-xs tracking-[0.16em] uppercase text-[#8b8c8e]">
          {dict.eyebrow}
        </span>
        <h2 className="mt-2 text-2xl md:text-3xl font-bold text-[#232322]">
          {dict.title}
        </h2>
        <p className="mt-2 text-sm text-[#3a3a38] leading-relaxed">
          {dict.subtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6 max-w-2xl">
        {/* Langkah 1: Pemilihan Cabang Wajib */}
        <BranchSelector
          selectedBranchId={selectedBranchId}
          onSelectBranch={(id) => {
            selectBranch(id);
            setErrorMsg("");
          }}
          label={dict.branchLabel}
          warningText={dict.branchGuardNote}
        />

        {errorMsg && (
          <p className="font-mono-code text-xs text-red-600">{errorMsg}</p>
        )}

        {/* Langkah 2: Detail Reservasi */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#3a3a38] mb-1.5">
              {dict.nameLabel} *
            </label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nama lengkap"
              className="w-full px-3.5 py-3 border border-[#d8d6d0] bg-white rounded-[3px] text-sm focus:border-[#232322] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#3a3a38] mb-1.5">
              {dict.guestsLabel} *
            </label>
            <select
              value={guests}
              onChange={(e) => setGuests(e.target.value)}
              className="w-full px-3.5 py-3 border border-[#d8d6d0] bg-white rounded-[3px] text-sm focus:border-[#232322] focus:outline-none"
            >
              <option value="1">1 Orang</option>
              <option value="2">2 Orang</option>
              <option value="3-4">3 – 4 Orang</option>
              <option value="5-8">5 – 8 Orang</option>
              <option value="8+">Lebih dari 8 Orang</option>
            </select>
          </div>

          <div>
            <label className="block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#3a3a38] mb-1.5">
              {dict.dateLabel} *
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-3 border border-[#d8d6d0] bg-white rounded-[3px] text-sm focus:border-[#232322] focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#3a3a38] mb-1.5">
              {dict.timeLabel} *
            </label>
            <input
              type="time"
              required
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className="w-full px-3.5 py-3 border border-[#d8d6d0] bg-white rounded-[3px] text-sm focus:border-[#232322] focus:outline-none"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-mono-code text-[11px] tracking-[0.08em] uppercase text-[#3a3a38] mb-1.5">
              {dict.notesLabel}
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Area indoor / outdoor, baby chair, dsb."
              className="w-full px-3.5 py-3 border border-[#d8d6d0] bg-white rounded-[3px] text-sm focus:border-[#232322] focus:outline-none"
            />
          </div>
        </div>

        <Button type="submit" disabled={!selectedBranch}>
          {selectedBranch
            ? `${dict.submitButton} (${selectedBranch.name}) →`
            : dict.submitButton}
        </Button>
      </form>
    </div>
  );
}