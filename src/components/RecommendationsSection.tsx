import React, { useState, useMemo } from "react";
import { RoomName, TileProduct } from "../types/tile";
import { ProductCard } from "./ProductCard";

interface RecommendationsSectionProps {
  products: TileProduct[];
  recentlyViewedIds: string[];
  wishlistIds: string[];
  compareIds: string[];
  onViewDetails: (tile: TileProduct) => void;
  onToggleWishlist: (tileId: string) => void;
  onToggleCompare: (tileId: string) => void;
}

const ROOM_OPTIONS: RoomName[] = [
  "Living Room",
  "Kitchen",
  "Bathroom",
  "Bedroom",
  "Outdoor & Balcony",
  "Commercial Spaces",
];

const STYLE_OPTIONS = ["All", "Marble", "Stone", "Wood", "Terrazzo", "Concrete", "Mosaic", "Decorative"];
const COLOR_OPTIONS = ["All", "Warm Cream", "Beige", "White", "Grey", "Charcoal", "Warm Oak", "Sage"];

export const RecommendationsSection: React.FC<RecommendationsSectionProps> = ({
  products,
  recentlyViewedIds,
  wishlistIds,
  compareIds,
  onViewDetails,
  onToggleWishlist,
  onToggleCompare,
}) => {
  const [selectedRoom, setSelectedRoom] = useState<RoomName>("Living Room");
  const [preferredStyle, setPreferredStyle] = useState<string>("All");
  const [preferredColor, setPreferredColor] = useState<string>("All");
  const [budgetMax, setBudgetMax] = useState<number>(130);

  const recentlyViewed = useMemo(
    () => products.filter((p) => recentlyViewedIds.includes(p.id)),
    [products, recentlyViewedIds]
  );

  const recommendations = useMemo(() => {
    const viewedCategories = new Set(recentlyViewed.map((r) => r.category));
    const viewedColors = new Set(recentlyViewed.map((r) => r.color));

    return products
      .map((tile) => {
        let score = 0;
        const reasons: string[] = [];

        if (tile.rooms.includes(selectedRoom)) {
          score += 35;
          reasons.push(`suited for ${selectedRoom.toLowerCase()} traffic & finish needs`);
        }
        if (tile.price <= budgetMax) {
          score += 20;
          reasons.push(`within your ₹${budgetMax}/sq. ft. budget`);
        } else {
          score -= 20;
        }
        if (preferredStyle !== "All" && tile.category === preferredStyle) {
          score += 25;
          reasons.push(`matches your ${preferredStyle.toLowerCase()} design preference`);
        }
        if (preferredColor !== "All" && tile.color === preferredColor) {
          score += 20;
          reasons.push(`features your preferred ${preferredColor.toLowerCase()} tone`);
        }
        if (viewedCategories.has(tile.category) && !recentlyViewedIds.includes(tile.id)) {
          score += 12;
          reasons.push(`echoes the ${tile.category.toLowerCase()} surfaces you viewed recently`);
        } else if (viewedColors.has(tile.color) && !recentlyViewedIds.includes(tile.id)) {
          score += 8;
          reasons.push(`coordinates with your recently viewed ${tile.color.toLowerCase()} palette`);
        }

        const explanation =
          reasons.length > 0
            ? `Recommended because it is ${reasons.slice(0, 2).join(" and ")}.`
            : `Recommended for its ${tile.rating.toFixed(1)}★ rating and ${tile.finish.toLowerCase()} durability.`;

        return { tile, score, explanation };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
  }, [products, selectedRoom, preferredStyle, preferredColor, budgetMax, recentlyViewed, recentlyViewedIds]);

  return (
    <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
            Personalized Surface Guidance
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#292827] mt-1">
            Recommended for Your Project
          </h2>
          <p className="text-sm text-[#292827]/75 mt-1.5 max-w-2xl">
            Tailored suggestions combining your room choice, preferred material style, colour tone, budget ceiling, and recently viewed tiles.
          </p>
        </div>

        {/* Interactive Preference Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#FAF6EE] border border-[#D8C9AE] rounded-xl p-3">
          <div>
            <label className="block text-[11px] font-semibold text-[#8F8C83] mb-1">Room</label>
            <select
              value={selectedRoom}
              onChange={(e) => setSelectedRoom(e.target.value as RoomName)}
              className="w-full rounded-md border border-[#D8C9AE] bg-[#F4EEE2] px-2.5 py-1.5 text-xs text-[#292827]"
            >
              {ROOM_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#8F8C83] mb-1">Style</label>
            <select
              value={preferredStyle}
              onChange={(e) => setPreferredStyle(e.target.value)}
              className="w-full rounded-md border border-[#D8C9AE] bg-[#F4EEE2] px-2.5 py-1.5 text-xs text-[#292827]"
            >
              {STYLE_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#8F8C83] mb-1">Colour</label>
            <select
              value={preferredColor}
              onChange={(e) => setPreferredColor(e.target.value)}
              className="w-full rounded-md border border-[#D8C9AE] bg-[#F4EEE2] px-2.5 py-1.5 text-xs text-[#292827]"
            >
              {COLOR_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-[#8F8C83] mb-1">
              Budget: <span className="font-mono tabular-nums text-[#292827]">₹{budgetMax}</span>
            </label>
            <input
              type="range"
              min={60}
              max={170}
              step={10}
              value={budgetMax}
              onChange={(e) => setBudgetMax(Number(e.target.value))}
              className="w-full accent-[#B69A63] mt-1.5"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {recommendations.map(({ tile, explanation }) => (
          <ProductCard
            key={tile.id}
            tile={tile}
            isWishlisted={wishlistIds.includes(tile.id)}
            isCompared={compareIds.includes(tile.id)}
            onViewDetails={onViewDetails}
            onToggleWishlist={onToggleWishlist}
            onToggleCompare={onToggleCompare}
            reasonText={explanation}
          />
        ))}
      </div>
    </section>
  );
};
