import React, { useMemo } from "react";
import { Heart, GitCompareArrows, Star, Eye } from "lucide-react";
import { TileProduct } from "../types/tile";
import { getTileTextureDataUrl } from "../utils/tileTexture";

interface ProductCardProps {
  tile: TileProduct;
  isWishlisted: boolean;
  isCompared: boolean;
  onViewDetails: (tile: TileProduct) => void;
  onToggleWishlist: (tileId: string) => void;
  onToggleCompare: (tileId: string) => void;
  reasonText?: string;
  similarityScore?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  tile,
  isWishlisted,
  isCompared,
  onViewDetails,
  onToggleWishlist,
  onToggleCompare,
  reasonText,
  similarityScore,
}) => {
  const textureUrl = useMemo(() => getTileTextureDataUrl(tile), [tile]);

  return (
    <article className="group bg-[#FAF6EE] border border-[#D8C9AE]/80 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Tile Texture Preview */}
      <div
        onClick={() => onViewDetails(tile)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#D8C9AE] cursor-pointer"
      >
        {textureUrl ? (
          <img
            src={textureUrl}
            alt={`${tile.name} ${tile.category} tile texture`}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            className="w-full h-full flex items-center justify-center text-xs text-[#292827]/70"
            style={{ backgroundColor: tile.colorHex }}
          >
            {tile.name}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleWishlist(tile.id);
          }}
          aria-label={isWishlisted ? `Remove ${tile.name} from wishlist` : `Save ${tile.name} to wishlist`}
          className={`absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
            isWishlisted
              ? "bg-[#292827] border-[#292827] text-[#B69A63]"
              : "bg-[#FAF6EE]/90 border-[#D8C9AE] text-[#292827] hover:bg-[#FAF6EE]"
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? "fill-[#B69A63]" : ""}`} />
        </button>
      </div>

      {/* Content */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8F8C83]">
          <span className="truncate">
            {tile.brand} · {tile.category}
          </span>
          <span className="inline-flex items-center gap-1 text-[#292827] shrink-0 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-[#B69A63] text-[#B69A63]" />
            {tile.rating.toFixed(1)}
          </span>
        </div>

        <h3
          onClick={() => onViewDetails(tile)}
          className="font-display text-xl font-semibold text-[#292827] mt-1.5 leading-snug cursor-pointer hover:text-[#B69A63] transition-colors"
        >
          {tile.name}
        </h3>

        <p className="text-xs text-[#8F8C83] mt-1.5 truncate">
          {tile.material} · {tile.size} · {tile.finish}
        </p>

        <p className="text-xs text-[#292827]/70 mt-1 truncate">
          {tile.application} · {tile.rooms.slice(0, 2).join(", ")}
        </p>

        {similarityScore !== undefined && (
          <p className="mt-2.5 text-xs font-semibold text-[#292827] tabular-nums">
            Visual Match: <span className="text-[#B69A63]">{similarityScore}%</span>
          </p>
        )}

        {reasonText && (
          <p className="mt-2 text-xs text-[#292827]/80 bg-[#F4EEE2] border border-[#D8C9AE]/70 rounded-lg p-2.5 leading-relaxed">
            {reasonText}
          </p>
        )}

        <div className="mt-auto pt-4 border-t border-[#D8C9AE]/60 flex flex-wrap items-center justify-between gap-2.5">
          <div className="whitespace-nowrap">
            <span className="text-lg font-semibold text-[#292827] tabular-nums font-mono">
              ₹{tile.price}
            </span>
            <span className="text-xs text-[#8F8C83]"> / sq. ft.</span>
          </div>

          <div className="flex items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={() => onToggleCompare(tile.id)}
              title={isCompared ? "Remove from compare" : "Add to compare"}
              aria-label={isCompared ? `Remove ${tile.name} from compare` : `Add ${tile.name} to compare`}
              className={`inline-flex items-center gap-1 px-2.5 py-2 min-h-[40px] rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isCompared
                  ? "bg-[#292827] text-[#F4EEE2] border-[#292827]"
                  : "bg-[#F4EEE2] text-[#292827] border-[#D8C9AE] hover:border-[#B69A63]"
              }`}
            >
              <GitCompareArrows className="w-3.5 h-3.5" />
              <span>{isCompared ? "Added" : "Compare"}</span>
            </button>

            <button
              type="button"
              onClick={() => onViewDetails(tile)}
              className="inline-flex items-center gap-1 px-3 py-2 min-h-[40px] rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-medium hover:bg-[#3a3836] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#B69A63]" />
              <span>View Details</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
