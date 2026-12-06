import React from "react";
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "light";
  fullWidth?: boolean;
}

/**
 * Tombol standar BEST BATCH dengan tipografi monospace uppercase dan transisi presisi.
 * Digunakan oleh: Hero, ReservationForm, ProductCard, CheckoutPage, Modal,
 * halaman Pengaturan Akun, WriteReviewPage.
 */
export function Button({
  variant = "primary",
  fullWidth = false,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2.5 font-mono-code text-xs tracking-[0.1em] uppercase px-7 py-3.5 border rounded-[3px] transition-all duration-200 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap",
        variant === "primary" &&
          "border-[#232322] bg-[#232322] text-white hover:bg-white hover:text-[#232322]",
        variant === "ghost" &&
          "border-[#232322] bg-transparent text-[#232322] hover:bg-[#232322] hover:text-white",
        variant === "light" &&
          "border-white bg-transparent text-white hover:bg-white hover:text-[#232322]",
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}