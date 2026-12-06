"use client";

import { branches } from "@/data/branches";
import { cn } from "@/lib/utils";

interface BranchSelectorProps {
  selectedBranchId: string;
  onSelectBranch: (branchId: string) => void;
  label?: string;
  warningText?: string;
}

/**
 * Pemilih Cabang Wajib (Section 3 — Branch Selection System):
 * Mencegah pelanggan salah menghubungi cabang sebelum reservasi, order pastry WA,
 * atau kontak gerai.
 * Digunakan oleh: ReservationForm, ProductCard (modal WA), ContactPage, SpacePage, WriteReviewPage.
 */
export function BranchSelector({
  selectedBranchId,
  onSelectBranch,
  label = "Pilih Cabang Tujuan",
  warningText,
}: BranchSelectorProps) {
  return (
    <div className="space-y-2.5">
      <label className="block font-mono-code text-[11px] tracking-[0.1em] uppercase text-[#3a3a38]">
        {label} <span className="text-red-600">*</span>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" role="radiogroup" aria-label={label}>
        {branches.map((branch) => {
          const active = branch.id === selectedBranchId;
          return (
            <button
              key={branch.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onSelectBranch(branch.id)}
              className={cn(
                "text-left p-3.5 border rounded-[3px] transition-all",
                active
                  ? "border-[#232322] bg-[#232322] text-white"
                  : "border-[#d8d6d0] bg-white text-[#232322] hover:border-[#232322]"
              )}
            >
              <div className="font-display text-sm font-semibold tracking-wide uppercase">
                {branch.name}
              </div>
              <div
                className={cn(
                  "mt-1 font-mono-code text-[10px]",
                  active ? "text-[#d8d6d0]" : "text-[#8b8c8e]"
                )}
              >
                {branch.openingHours}
              </div>
            </button>
          );
        })}
      </div>

      {warningText && (
        <p className="font-mono-code text-[11px] text-[#8b8c8e]">{warningText}</p>
      )}
    </div>
  );
}