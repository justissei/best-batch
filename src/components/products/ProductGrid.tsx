"use client";

import React, { useState } from "react";
import { products } from "@/data/products";
import { ProductCategory } from "@/types/product";
import { ProductCard } from "./ProductCard";
import { ProductFilter } from "./ProductFilter";

interface ProductGridProps {
  locale: "id" | "en";
  dict: {
    tabs: Record<string, string>;
    actions: {
      inStore: string;
      whatsapp: string;
      ecommerce: string;
    };
    availableAt: string;
    selectBranchFirst: string;
  };
  onlyEcommerce?: boolean;
  limit?: number;
}

/**
 * Grid katalog produk interaktif dengan filter kategori.
 * Digunakan oleh: OurProducts (Homepage), ProductsPage, ShopPage.
 */
export function ProductGrid({
  locale,
  dict,
  onlyEcommerce = false,
  limit,
}: ProductGridProps) {
  const [activeCategory, setActiveCategory] = useState<"all" | ProductCategory>("all");

  const filtered = products.filter((item) => {
    if (!item.isActive) return false;
    if (onlyEcommerce && item.purchaseType !== "ecommerce") return false;
    if (activeCategory !== "all" && item.category !== activeCategory) return false;
    return true;
  });

  const displayed = limit ? filtered.slice(0, limit) : filtered;

  return (
    <div className="space-y-8">
      {!onlyEcommerce && (
        <ProductFilter
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          tabLabels={dict.tabs}
        />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayed.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            locale={locale}
            dict={dict}
          />
        ))}
      </div>
    </div>
  );
}