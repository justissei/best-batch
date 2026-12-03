"use client";

import { useCallback, useEffect, useState } from "react";
import { branches } from "@/data/branches";
import { Branch } from "@/types/branch";

const BRANCH_STORAGE_KEY = "bestbatch_selected_branch_id";

/**
 * Hook pengelolaan cabang aktif untuk sistem Multi-Branch.
 * Aturan sistem (Section 3):
 * - Menyimpan preferensi di localStorage, namun menyediakan flag `isConfirmedInSession`
 *   agar pengguna selalu memverifikasi cabang sebelum mengirim reservasi/order WhatsApp.
 *
 * Digunakan oleh: BranchSelector, ReservationForm, ProductCard, ContactPage.
 */
export function useBranch(initialBranchId?: string) {
  const [selectedBranchId, setSelectedBranchId] = useState<string>(initialBranchId ?? "");
  const [isConfirmedInSession, setIsConfirmedInSession] = useState<boolean>(Boolean(initialBranchId));

  useEffect(() => {
    if (initialBranchId) {
      setSelectedBranchId(initialBranchId);
      setIsConfirmedInSession(true);
      return;
    }
    try {
      const saved = window.localStorage.getItem(BRANCH_STORAGE_KEY);
      if (saved && branches.some((b) => b.id === saved)) {
        setSelectedBranchId(saved);
        // Tetap false pada sesi baru agar user sadar cabang mana yang sedang terpasang
        setIsConfirmedInSession(false);
      }
    } catch {
      // Abaikan jika storage diblokir browser
    }
  }, [initialBranchId]);

  const selectBranch = useCallback((branchId: string) => {
    setSelectedBranchId(branchId);
    setIsConfirmedInSession(true);
    try {
      window.localStorage.setItem(BRANCH_STORAGE_KEY, branchId);
    } catch {
      // Abaikan error storage
    }
  }, []);

  const selectedBranch: Branch | undefined = branches.find(
    (b) => b.id === selectedBranchId
  );

  return {
    branches,
    selectedBranchId,
    selectedBranch,
    isConfirmedInSession,
    selectBranch,
  };
}