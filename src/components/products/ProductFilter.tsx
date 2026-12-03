"use client";

import { ProductCategory } from "@/types/product";
import { cn } from "@/lib/utils";

interface ProductFilterProps {
  activeCategory: "all" | ProductCategory;
  onSelectCategory: (cat: "all" | ProductCategory) => void;
  tabLabels: Record<string, string>;
}

const CATEGORIES: ("all" | ProductCategory)[] = [
  "all",
  "coffee-menu",
  "coffee-beans",
  "pastry",
  "merch",
];

/**
 * Tab filter kategori produk sesuai Section 04:
 * All | Coffee Menu | Coffee Beans | Pastries & Baked Goods | Merchandise
 * Digunakan oleh: ProductGrid, ProductsPage, ShopPage.
 */
export function ProductFilter({
  activeCategory,
  onSelectCategory,
  tabLabels,
}: ProductFilterProps) {
  return (
    <div className="flex flex-wrap gap-2 border-b border-[#232322]/15 pb-4" role="tablist">
      {CATEGORIES.map((cat) => {
        const active = activeCategory === cat;
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelectCategory(cat)}
            className={cn(
              "font-mono-code text-xs tracking-[0.08em] uppercase px-4 py-2 rounded-full border transition-all",
              active
                ? "bg-[#232322] border-[#232322] text-white"
                : "bg-white border-[#d8d6d0] text-[#3a3a38] hover:border-[#232322]"
            )}
          >
            {tabLabels[cat] || cat}
          </button>
        );
      })}
    </div>
  );
}