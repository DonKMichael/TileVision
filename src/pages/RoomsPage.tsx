import React, { useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { RoomCategoryInfo, RoomName, TileProduct } from "../types/tile";
import { ProductCard } from "../components/ProductCard";

interface RoomsPageProps {
  rooms: RoomCategoryInfo[];
  products: TileProduct[];
  wishlistIds: string[];
  compareIds: string[];
  onExploreRoomTiles: (room: RoomName) => void;
  onVisualizeRoomTile: (tile: TileProduct) => void;
  onViewDetails: (tile: TileProduct) => void;
  onToggleWishlist: (tileId: string) => void;
  onToggleCompare: (tileId: string) => void;
}

export const RoomsPage: React.FC<RoomsPageProps> = ({
  rooms,
  products,
  wishlistIds,
  compareIds,
  onExploreRoomTiles,
  onVisualizeRoomTile,
  onViewDetails,
  onToggleWishlist,
  onToggleCompare,
}) => {
  const visibleRooms = rooms.filter((r) => r.active);
  const [focusedRoom, setFocusedRoom] = useState<RoomName>(visibleRooms[0]?.name || "Kitchen");

  const matchingTiles = products.filter((p) => p.rooms.includes(focusedRoom)).slice(0, 4);

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-14">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
          Architectural Interior Guides
        </p>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#292827] mt-1 [text-wrap:balance]">
          Curated Room Designs & Material Specification
        </h1>
        <p className="text-sm sm:text-base text-[#292827]/75 mt-2.5 leading-relaxed">
          From moisture-immune spa sanctuaries to weatherproof exterior terraces and high-traffic lobbies, explore architectural guidance tailored to the light, porosity, and slip rating each space demands.
        </p>
      </div>

      {/* Room Editorial Showcase */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {visibleRooms.map((room) => {
          const roomTiles = products.filter((p) => p.rooms.includes(room.name));
          const isFocused = focusedRoom === room.name;

          return (
            <article
              key={room.id}
              className={`bg-[#FAF6EE] border rounded-2xl overflow-hidden flex flex-col transition-all ${
                isFocused ? "border-[#B69A63] shadow-md" : "border-[#D8C9AE]"
              }`}
            >
              <div className="aspect-[16/10] bg-[#D8C9AE] overflow-hidden">
                <img
                  src={room.image}
                  alt={`${room.name} interior showcase`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#8F8C83]">
                    <span>{room.recommendedMaterial}</span>
                    <span className="font-mono tabular-nums">{roomTiles.length} curated tiles</span>
                  </div>
                  <h2 className="font-display text-3xl font-semibold text-[#292827]">{room.name}</h2>
                  <p className="text-sm text-[#292827]/75 leading-relaxed">{room.description}</p>
                  <p className="text-xs text-[#8F8C83] pt-1">
                    Recommended Finish: <strong className="text-[#292827]">{room.recommendedFinish}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#D8C9AE]/60">
                  <button
                    type="button"
                    onClick={() => onExploreRoomTiles(room.name)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold hover:bg-[#3a3836] transition-colors cursor-pointer"
                  >
                    <span>Explore {room.name} Tiles</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#B69A63]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setFocusedRoom(room.name)}
                    className="px-4 py-2.5 rounded-lg border border-[#D8C9AE] text-xs font-semibold text-[#292827] hover:border-[#B69A63] transition-colors cursor-pointer"
                  >
                    Preview Top Picks
                  </button>

                  {roomTiles[0] && (
                    <button
                      type="button"
                      onClick={() => onVisualizeRoomTile(roomTiles[0])}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#292827] hover:text-[#B69A63] ml-auto cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-[#B69A63]" />
                      <span>Visualize</span>
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Curated Tiles for Selected Room */}
      <section className="pt-4 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
              Selected Space Preview
            </p>
            <h2 className="font-display text-3xl font-semibold text-[#292827] mt-1">
              Recommended Surfaces for {focusedRoom}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onExploreRoomTiles(focusedRoom)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#292827] hover:text-[#B69A63] cursor-pointer"
          >
            <span>See all {focusedRoom} tiles</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {matchingTiles.map((tile) => (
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
      </section>
    </div>
  );
};
