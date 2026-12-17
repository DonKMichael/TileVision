import React from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { HERO_IMAGE } from "../data/catalog";
import { PageRoute } from "../types/tile";
import { SearchBar } from "./SearchBar";

interface HeroSectionProps {
  onNavigate: (page: PageRoute) => void;
  onSearch: (query: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onNavigate, onSearch }) => {
  return (
    <section className="relative pt-8 pb-12 lg:pt-12 lg:pb-16">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 flex flex-col justify-center space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#8F8C83]">
              Architectural Surface Curation · Milan, Jaipur & Valencia
            </p>

            <h1 className="font-display text-[32px] sm:text-5xl xl:text-[56px] font-semibold leading-[1.08] tracking-tight text-[#292827] [text-wrap:balance]">
              Find the Perfect Tiles for Your Space
            </h1>

            <p className="text-base sm:text-lg text-[#292827]/85 leading-relaxed max-w-xl font-medium">
              Discover beautiful tiles, explore inspiring interiors, and visualize your dream space with AI.
            </p>

            <p className="text-sm text-[#292827]/70 leading-relaxed max-w-xl">
              Every interior begins beneath your feet. TileVision brings together rectified porcelain monoliths, honed limestone, timber-grain planks, and artisanal glazes across premier surface ateliers—paired with semantic search and perspective-true room visualization.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate("explore")}
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 min-h-[44px] rounded-lg bg-[#292827] text-[#F4EEE2] text-sm font-semibold hover:bg-[#3a3836] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explore Tiles</span>
                <ArrowRight className="w-4 h-4 text-[#B69A63]" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate("visualizer")}
                className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 min-h-[44px] rounded-lg border border-[#B69A63] text-[#292827] bg-[#FAF6EE] text-sm font-semibold hover:bg-[#D8C9AE]/35 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Try Virtual Visualizer</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate("ai-discovery")}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 min-h-[44px] text-sm font-medium text-[#292827]/80 hover:text-[#292827] underline decoration-[#B69A63] underline-offset-4 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#B69A63]" />
                <span>AI Discovery</span>
              </button>
            </div>

            <div className="pt-4 border-t border-[#D8C9AE] flex flex-wrap items-center gap-x-4 sm:gap-x-6 gap-y-2 text-xs text-[#8F8C83]">
              <span>26+ Curated Architectural SKUs</span>
              <span aria-hidden="true">·</span>
              <span>6 Heritage & Modern Ateliers</span>
              <span aria-hidden="true">·</span>
              <span>Before / After Room Studio</span>
            </div>
          </div>

          {/* Right Hero Photography */}
          <div className="lg:col-span-7 relative rounded-2xl overflow-hidden bg-[#D8C9AE] aspect-[4/3] sm:aspect-auto sm:min-h-[420px] lg:min-h-[510px]">
            <img
              src={HERO_IMAGE}
              alt="Sunlit modern architectural living room featuring large-format warm marble-look floor tiles"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#292827]/70 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-sm bg-[#FAF6EE]/95 backdrop-blur-sm border border-[#D8C9AE] rounded-xl p-3 sm:p-4">
              <p className="text-[11px] sm:text-xs font-medium text-[#8F8C83]">Featured Architectural Slab</p>
              <p className="font-display text-lg sm:text-xl font-semibold text-[#292827] mt-0.5">
                Calacatta Veil · 600 × 1200 mm
              </p>
              <p className="text-[11px] sm:text-xs text-[#292827]/75 mt-0.5 sm:mt-1">
                TerraForm Sintered Porcelain · ₹89 / sq. ft.
              </p>
            </div>
          </div>
        </div>

        {/* Integrated Search Bar */}
        <div className="mt-8 lg:mt-10 max-w-4xl">
          <SearchBar onSearch={onSearch} />
        </div>
      </div>
    </section>
  );
};
