import React, { useMemo, useState, useEffect } from "react";
import { X, Heart, GitCompareArrows, Sparkles, Check, Calculator } from "lucide-react";
import { TileProduct } from "../types/tile";
import { getTileTextureDataUrl } from "../utils/tileTexture";

interface ProductDetailModalProps {
  tile: TileProduct | null;
  isWishlisted: boolean;
  isCompared: boolean;
  onClose: () => void;
  onToggleWishlist: (tileId: string) => void;
  onToggleCompare: (tileId: string) => void;
  onVisualize: (tile: TileProduct) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  tile,
  isWishlisted,
  isCompared,
  onClose,
  onToggleWishlist,
  onToggleCompare,
  onVisualize,
}) => {
  const [areaSqFt, setAreaSqFt] = useState<number>(180);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const textureUrl = useMemo(() => (tile ? getTileTextureDataUrl(tile) : ""), [tile]);

  if (!tile) return null;

  const totalWithWastage = Math.ceil(areaSqFt * 1.1);
  const estimatedCost = totalWithWastage * tile.price;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#292827]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl my-auto">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Texture Showcase */}
          <div className="md:col-span-5 bg-[#F4EEE2] p-6 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#D8C9AE]">
            <div className="aspect-square rounded-xl overflow-hidden border border-[#D8C9AE] bg-[#D8C9AE]">
              {textureUrl && (
                <img
                  src={textureUrl}
                  alt={tile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}
            </div>

            <div className="mt-5 bg-[#FAF6EE] border border-[#D8C9AE] rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#292827]">
                <Calculator className="w-4 h-4 text-[#B69A63]" />
                <span>Quick Surface Cost Estimator (incl. 10% wastage)</span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  min={10}
                  max={25000}
                  value={areaSqFt}
                  onChange={(e) => setAreaSqFt(Math.max(10, Number(e.target.value) || 0))}
                  aria-label="Room area in square feet"
                  className="w-28 rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-1.5 text-sm font-mono tabular-nums text-[#292827]"
                />
                <span className="text-xs text-[#8F8C83]">sq. ft. net area</span>
              </div>
              <div className="flex items-center justify-between text-xs pt-1 border-t border-[#D8C9AE]/60">
                <span className="text-[#8F8C83]">Order Quantity: {totalWithWastage} sq. ft.</span>
                <span className="font-mono font-semibold text-[#292827] tabular-nums">
                  Est. ₹{estimatedCost.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>

          {/* Technical Specification & Actions */}
          <div className="md:col-span-7 p-6 sm:p-8 relative flex flex-col">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute top-5 right-5 w-10 h-10 rounded-full border border-[#D8C9AE] flex items-center justify-center text-[#292827] hover:bg-[#F4EEE2] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <p className="text-xs font-semibold uppercase tracking-wider text-[#8F8C83]">
              {tile.brand} · SKU {tile.sku}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#292827] mt-1 pr-10">
              {tile.name}
            </h2>

            <div className="mt-3 flex items-baseline gap-2">
              <span className="font-mono text-2xl font-semibold text-[#292827] tabular-nums">
                ₹{tile.price}
              </span>
              <span className="text-sm text-[#8F8C83]">/ sq. ft.</span>
              <span className="text-xs text-[#8F8C83] ml-3 tabular-nums">
                ★ {tile.rating.toFixed(1)} ({tile.reviewsCount} reviews)
              </span>
            </div>

            <p className="text-sm text-[#292827]/80 leading-relaxed mt-4">{tile.description}</p>

            {/* Technical Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 mt-6 py-4 border-y border-[#D8C9AE]/70 text-xs">
              <div>
                <p className="text-[#8F8C83]">Category</p>
                <p className="font-semibold text-[#292827] mt-0.5">{tile.category}</p>
              </div>
              <div>
                <p className="text-[#8F8C83]">Material</p>
                <p className="font-semibold text-[#292827] mt-0.5">{tile.material}</p>
              </div>
              <div>
                <p className="text-[#8F8C83]">Dimensions</p>
                <p className="font-semibold text-[#292827] mt-0.5 font-mono tabular-nums">{tile.size}</p>
              </div>
              <div>
                <p className="text-[#8F8C83]">Finish</p>
                <p className="font-semibold text-[#292827] mt-0.5">{tile.finish}</p>
              </div>
              <div>
                <p className="text-[#8F8C83]">Application</p>
                <p className="font-semibold text-[#292827] mt-0.5">{tile.application}</p>
              </div>
              <div>
                <p className="text-[#8F8C83]">Slip & Porosity</p>
                <p className="font-semibold text-[#292827] mt-0.5">
                  {tile.slipResistance} · {tile.waterAbsorption}
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-xs font-semibold text-[#292827]">
                Suitable Rooms: <span className="font-normal text-[#8F8C83]">{tile.rooms.join(" · ")}</span>
              </p>
              <ul className="space-y-1.5 pt-1">
                {tile.advantages.map((adv) => (
                  <li key={adv} className="flex items-center gap-2 text-xs text-[#292827]/85">
                    <Check className="w-3.5 h-3.5 text-[#B69A63] shrink-0" />
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-auto pt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onVisualize(tile)}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#292827] text-[#F4EEE2] text-sm font-semibold hover:bg-[#3a3836] transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#B69A63]" />
                <span>Try in Virtual Visualizer</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleCompare(tile.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                  isCompared
                    ? "bg-[#292827] text-[#F4EEE2] border-[#292827]"
                    : "bg-[#F4EEE2] text-[#292827] border-[#D8C9AE] hover:border-[#B69A63]"
                }`}
              >
                <GitCompareArrows className="w-4 h-4" />
                <span>{isCompared ? "In Compare" : "Compare"}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(tile.id)}
                className={`inline-flex items-center gap-2 px-4 py-3 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${
                  isWishlisted
                    ? "bg-[#B69A63]/20 text-[#292827] border-[#B69A63]"
                    : "bg-[#F4EEE2] text-[#292827] border-[#D8C9AE] hover:border-[#B69A63]"
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? "fill-[#B69A63] text-[#B69A63]" : ""}`} />
                <span>{isWishlisted ? "Saved" : "Wishlist"}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
