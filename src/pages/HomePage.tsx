import React from "react";
import { ArrowRight, Layers, Sparkles, SlidersHorizontal, GitCompareArrows } from "lucide-react";
import { BrandInfo, PageRoute, RoomCategoryInfo, RoomName, TileProduct } from "../types/tile";
import { HeroSection } from "../components/HeroSection";
import { RoomCategoryCard } from "../components/RoomCategoryCard";
import { ProductCard } from "../components/ProductCard";

interface HomePageProps {
  products: TileProduct[];
  rooms: RoomCategoryInfo[];
  brands: BrandInfo[];
  wishlistIds: string[];
  compareIds: string[];
  onNavigate: (page: PageRoute) => void;
  onSearch: (query: string) => void;
  onSelectRoom: (room: RoomName) => void;
  onSelectBrand: (brandName: string) => void;
  onViewDetails: (tile: TileProduct) => void;
  onToggleWishlist: (tileId: string) => void;
  onToggleCompare: (tileId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  products,
  rooms,
  brands,
  wishlistIds,
  compareIds,
  onNavigate,
  onSearch,
  onSelectRoom,
  onSelectBrand,
  onViewDetails,
  onToggleWishlist,
  onToggleCompare,
}) => {
  const featuredTiles = products.slice(0, 4);
  const trendingTiles = [...products]
    .sort((a, b) => (b.isNewArrival ? 1 : 0) - (a.isNewArrival ? 1 : 0) || b.popularity - a.popularity)
    .slice(0, 4);

  const visibleRooms = rooms.filter((r) => r.active);

  const valuePillars = [
    {
      icon: Layers,
      title: "Multi-Brand Architectural Library",
      description:
        "Inspect verified sintered porcelain, honed travertine, timber-grain planks, and artisanal mosaics from premier houses in one disciplined specification sheet.",
    },
    {
      icon: Sparkles,
      title: "AI Semantic & Visual Search",
      description:
        "Describe an atmosphere in plain words or upload a spatial photograph to uncover surfaces aligned in tone, mineral veining, finish sheen, and budget.",
    },
    {
      icon: SlidersHorizontal,
      title: "Perspective Room Visualizer",
      description:
        "Project any surface onto your room’s floor or backsplash with natural shadow preservation, custom grout joints, and live Before / After comparison.",
    },
    {
      icon: GitCompareArrows,
      title: "Precision Side-by-Side Matrix",
      description:
        "Evaluate up to four shortlisted tiles concurrently with automatic specification difference highlights across dimensions, slip ratings, and square-foot cost.",
    },
  ];

  return (
    <div>
      <HeroSection onNavigate={onNavigate} onSearch={onSearch} />

      {/* Editorial Philosophy Strip */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pb-10">
        <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
              The Material Philosophy
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#292827] mt-1 [text-wrap:balance]">
              Surfaces Chosen for Light, Tactility & Permanence
            </h2>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-6 border-t lg:border-t-0 lg:border-l border-[#D8C9AE]/70 pt-5 lg:pt-0 lg:pl-8">
            <div>
              <p className="font-mono text-xs font-semibold text-[#B69A63]">01 · PROVENANCE</p>
              <p className="text-xs text-[#292827]/75 mt-1.5 leading-relaxed">
                Curated across Italian, Spanish, and Indian ceramic houses with calibrated thickness and rectified tolerances.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-[#B69A63]">02 · PERFORMANCE</p>
              <p className="text-xs text-[#292827]/75 mt-1.5 leading-relaxed">
                Transparent R9–R11 slip ratings, water absorption metrics, and room-specific application guidance on every SKU.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs font-semibold text-[#B69A63]">03 · CLARITY</p>
              <p className="text-xs text-[#292827]/75 mt-1.5 leading-relaxed">
                Zero guesswork from showroom to site—preview textures in situ and estimate material quantities before ordering.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Room-Wise Categories */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
              Spaces Shaped by Material & Light
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#292827] mt-1">
              Room-Wise Architectural Collections
            </h2>
            <p className="text-sm text-[#292827]/75 mt-2 leading-relaxed">
              Every interior environment carries its own dialogue between foot traffic, moisture, and daylight. Begin with the room you are composing to discover finishes calibrated for its demands.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("rooms")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#292827] hover:text-[#B69A63] transition-colors self-start sm:self-auto shrink-0 cursor-pointer"
          >
            <span>Explore All Room Guides</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleRooms.map((room) => (
            <RoomCategoryCard
              key={room.id}
              room={room}
              productCount={products.filter((p) => p.rooms.includes(room.name)).length}
              onSelect={(r) => onSelectRoom(r.name)}
            />
          ))}
        </div>
      </section>

      {/* Featured Tile Collections */}
      <section className="bg-[#FAF6EE] border-y border-[#D8C9AE]/70 py-14 mt-4">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
                The Signature Edit
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#292827] mt-1">
                Featured Tile Collections
              </h2>
              <p className="text-sm text-[#292827]/75 mt-2 leading-relaxed">
                Benchmark surfaces selected by interior architects for their balanced mineral veining, warm limestone calm, and timeless residential poise.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("explore")}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#292827] hover:text-[#B69A63] transition-colors self-start sm:self-auto shrink-0 cursor-pointer"
            >
              <span>View Full Catalogue ({products.length})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredTiles.map((tile) => (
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
        </div>
      </section>

      {/* Trending Designs */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
              Specified by Interior Studios
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#292827] mt-1">
              Trending Surfaces & New Arrivals
            </h2>
            <p className="text-sm text-[#292827]/75 mt-2 leading-relaxed">
              From Venetian aggregate terrazzo to bookmatched Statuario slabs and muted botanical penny mosaics—explore what design studios are specifying this season.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("ai-discovery")}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#292827] hover:text-[#B69A63] transition-colors self-start sm:self-auto shrink-0 cursor-pointer"
          >
            <span>Launch AI Tile Discovery</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {trendingTiles.map((tile) => (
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

      {/* Popular Brands */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-2xl mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
            Partner Ateliers & Manufacturers
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#292827] mt-1">
            Crafted by Leading Surface Houses
          </h2>
          <p className="text-sm text-[#292827]/75 mt-2 leading-relaxed">
            Explore distinct material philosophies across our six verified partner brands—from architectural sintered slabs to hand-glazed wet-area mosaics.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {brands.map((brand) => {
            const count = products.filter((p) => p.brand === brand.name).length;
            return (
              <button
                key={brand.id}
                type="button"
                onClick={() => onSelectBrand(brand.name)}
                className="text-left bg-[#FAF6EE] border border-[#D8C9AE] rounded-xl p-6 hover:border-[#B69A63] transition-colors flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#8F8C83]">
                    <span>
                      {brand.origin} · Est. {brand.established}
                    </span>
                    <span className="font-mono tabular-nums">{count} tiles</span>
                  </div>
                  <h3 className="font-display text-2xl font-semibold text-[#292827] mt-1.5">
                    {brand.name}
                  </h3>
                  <p className="text-xs text-[#292827]/75 mt-2 leading-relaxed">
                    {brand.specialty}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#292827]">
                  Explore {brand.name} Collection <ArrowRight className="w-3.5 h-3.5 text-[#B69A63]" />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Why Choose TileVision */}
      <section className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6">
        <div className="bg-[#292827] text-[#F4EEE2] rounded-2xl p-8 sm:p-12">
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B69A63]">
              Why Choose TileVision
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1.5 [text-wrap:balance]">
              Where Architectural Craft Meets Spatial Clarity
            </h2>
            <p className="text-sm text-[#D8C9AE]/80 mt-2.5 leading-relaxed">
              Selecting surfaces across hundreds of showroom boards shouldn’t rely on imagination alone. TileVision unites multi-brand curation, AI search, and perspective visualization in one calm workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {valuePillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#B69A63]/15 border border-[#B69A63]/40 flex items-center justify-center text-[#B69A63]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#F4EEE2]">
                    {pillar.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#D8C9AE]/80 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
