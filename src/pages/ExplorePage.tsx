import React, { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { FilterState, TileProduct } from "../types/tile";
import { ProductCard } from "../components/ProductCard";
import { ProductFilters } from "../components/ProductFilters";
import { RecommendationsSection } from "../components/RecommendationsSection";

interface ExplorePageProps {
  products: TileProduct[];
  filters: FilterState;
  onFiltersChange: (next: FilterState) => void;
  onResetFilters: () => void;
  wishlistIds: string[];
  compareIds: string[];
  recentlyViewedIds: string[];
  onViewDetails: (tile: TileProduct) => void;
  onToggleWishlist: (tileId: string) => void;
  onToggleCompare: (tileId: string) => void;
}

export const ExplorePage: React.FC<ExplorePageProps> = ({
  products,
  filters,
  onFiltersChange,
  onResetFilters,
  wishlistIds,
  compareIds,
  recentlyViewedIds,
  onViewDetails,
  onToggleWishlist,
  onToggleCompare,
}) => {
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const uniqueBrands = useMemo(() => [...new Set(products.map((p) => p.brand))], [products]);
  const uniqueMaterials = useMemo(() => [...new Set(products.map((p) => p.material))], [products]);
  const uniqueSizes = useMemo(() => [...new Set(products.map((p) => p.size))], [products]);
  const uniqueFinishes = useMemo(() => [...new Set(products.map((p) => p.finish))], [products]);
  const uniqueRooms = useMemo(() => {
    const base = [
      "Kitchen",
      "Bathroom",
      "Living Room",
      "Bedroom",
      "Outdoor & Balcony",
      "Commercial Spaces",
    ];
    const extra = products.flatMap((p) => p.rooms).filter((r) => !base.includes(r));
    return [...base, ...new Set(extra)];
  }, [products]);
  const uniqueColors = useMemo(() => {
    const map = new Map<string, string>();
    products.forEach((p) => {
      if (!map.has(p.color)) map.set(p.color, p.colorHex);
    });
    return Array.from(map.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const categories = ["All", "Marble", "Stone", "Wood", "Terrazzo", "Concrete", "Mosaic", "Decorative"];

  const filteredProducts = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (filters.brand !== "All" && p.brand !== filters.brand) return false;
      if (filters.category !== "All" && p.category !== filters.category) return false;
      if (filters.color !== "All" && p.color !== filters.color) return false;
      if (filters.material !== "All" && p.material !== filters.material) return false;
      if (filters.size !== "All" && p.size !== filters.size) return false;
      if (filters.finish !== "All" && p.finish !== filters.finish) return false;
      if (filters.application !== "All" && !p.application.includes(filters.application)) return false;
      if (filters.room !== "All" && !p.rooms.includes(filters.room)) {
        return false;
      }
      if (p.price > filters.maxPrice) return false;

      if (q) {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.material} ${p.color} ${p.finish} ${p.size} ${p.rooms.join(
          " "
        )} ${p.description}`.toLowerCase();
        const terms = q.split(/\s+/).filter((w) => w.length > 2 && !["under", "tiles", "tile", "for"].includes(w));
        if (terms.length > 0 && !terms.some((t) => hay.includes(t))) {
          return false;
        }
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (filters.sortBy) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "newest":
          return (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0) || b.popularity - a.popularity;
        default:
          return b.popularity - a.popularity;
      }
    });
  }, [products, filters]);

  return (
    <div>
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Header & Search */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#D8C9AE]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
              Multi-Brand Surface Library
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#292827] mt-1">
              Curated Architectural Tile Catalogue
            </h1>
            <p className="text-sm text-[#292827]/75 mt-2 leading-relaxed">
              Filter by atelier, stone look, finish sheen, calibrated dimensions, and room application to pinpoint surfaces built for your project’s light and traffic.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              placeholder="Search name, material, room…"
              aria-label="Filter catalogue by keyword"
              className="rounded-xl border border-[#D8C9AE] bg-[#FAF6EE] px-4 py-2.5 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63] w-full sm:w-64"
            />

            <select
              value={filters.sortBy}
              onChange={(e) =>
                onFiltersChange({ ...filters, sortBy: e.target.value as FilterState["sortBy"] })
              }
              aria-label="Sort products"
              className="rounded-xl border border-[#D8C9AE] bg-[#FAF6EE] px-3.5 py-2.5 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
            >
              <option value="popularity">Sort: Popularity</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Sort: New Arrivals</option>
            </select>

            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D8C9AE] bg-[#FAF6EE] text-sm font-semibold text-[#292827]"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>Filters</span>
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => onFiltersChange({ ...filters, category: cat })}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  filters.category === cat
                    ? "bg-[#292827] text-[#F4EEE2]"
                    : "bg-[#FAF6EE] text-[#292827] border border-[#D8C9AE] hover:border-[#B69A63]"
                }`}
              >
                {cat === "All" ? "All Categories" : cat}
              </button>
            ))}
          </div>

          <span className="text-xs font-mono text-[#8F8C83] tabular-nums">
            Showing {filteredProducts.length} of {products.length} tiles
          </span>
        </div>

        {/* Grid + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="hidden lg:block lg:col-span-3">
            <ProductFilters
              filters={filters}
              onChange={onFiltersChange}
              onReset={onResetFilters}
              brands={uniqueBrands}
              colors={uniqueColors}
              materials={uniqueMaterials}
              sizes={uniqueSizes}
              finishes={uniqueFinishes}
              rooms={uniqueRooms}
            />
          </div>

          <div className="lg:col-span-9">
            {filteredProducts.length === 0 ? (
              <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-12 text-center space-y-3">
                <h2 className="font-display text-2xl font-semibold text-[#292827]">
                  No Matching Tiles Found
                </h2>
                <p className="text-sm text-[#8F8C83]">
                  Try adjusting your price ceiling or resetting active material and room filters.
                </p>
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="px-5 py-2.5 rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((tile) => (
                  <ProductCard
                    key={tile.id}
                    tile={tile}
                    isWishlisted={wishlistIds.includes(tile.id)}
                    isCompared={compareIds.includes(tile.id)}
                    onViewDetails={onViewDetails}
                    onToggleWishlist={onToggleWishlist}
                    onToggleCompare={onToggleCompare}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#292827]/70 flex justify-end lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileFilterOpen(false);
          }}
        >
          <div className="w-full max-w-sm bg-[#F4EEE2] h-full flex flex-col">
            <div className="flex items-center justify-between p-5 pb-3 border-b border-[#D8C9AE]">
              <span className="font-display text-2xl font-semibold text-[#292827]">
                Filter Catalogue
              </span>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setMobileFilterOpen(false)}
                className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg border border-[#D8C9AE]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <ProductFilters
                filters={filters}
                onChange={onFiltersChange}
                onReset={onResetFilters}
                brands={uniqueBrands}
                colors={uniqueColors}
                materials={uniqueMaterials}
                sizes={uniqueSizes}
                finishes={uniqueFinishes}
                rooms={uniqueRooms}
              />
            </div>
            <div className="p-4 border-t border-[#D8C9AE] bg-[#FAF6EE]">
              <button
                type="button"
                onClick={() => setMobileFilterOpen(false)}
                className="w-full py-3 min-h-[44px] rounded-xl bg-[#292827] text-[#F4EEE2] text-sm font-semibold cursor-pointer"
              >
                Show {filteredProducts.length} Matching Tiles
              </button>
            </div>
          </div>
        </div>
      )}

      <RecommendationsSection
        products={products}
        recentlyViewedIds={recentlyViewedIds}
        wishlistIds={wishlistIds}
        compareIds={compareIds}
        onViewDetails={onViewDetails}
        onToggleWishlist={onToggleWishlist}
        onToggleCompare={onToggleCompare}
      />
    </div>
  );
};
