"use client";

import React, { useState } from "react";
import { dictionaries } from "@/lib/utils";
import { ProductCategory } from "@/types/product";
import { ProductCard } from "./ProductCard";
import { ProductFilter } from "./ProductFilter";
import { useProducts } from "./ProductsProvider";

interface ProductGridProps {
  locale: "id" | "en";
  dict: (typeof dictionaries)["id"]["products"];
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
  const products = useProducts();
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