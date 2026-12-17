import React from "react";
import { Grid2X2 } from "lucide-react";
import { PageRoute, RoomName } from "../types/tile";

interface FooterProps {
  onNavigate: (page: PageRoute) => void;
  onSelectRoom: (room: RoomName) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onSelectRoom }) => {
  const rooms: RoomName[] = [
    "Kitchen",
    "Bathroom",
    "Living Room",
    "Bedroom",
    "Outdoor & Balcony",
    "Commercial Spaces",
  ];

  const handleNav = (page: PageRoute) => {
    onNavigate(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#292827] text-[#F4EEE2] border-t border-[#8F8C83]/25 mt-20">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#8F8C83]/20">
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#B69A63]/15 border border-[#B69A63]/50 flex items-center justify-center text-[#B69A63]">
                <Grid2X2 className="w-4 h-4" />
              </span>
              <span className="font-display text-2xl font-semibold">
                Tile<span className="text-[#B69A63]">Vision</span>
              </span>
            </div>
            <p className="text-sm text-[#D8C9AE]/80 max-w-md leading-relaxed">
              Curated multi-brand architectural tiles, intelligent surface discovery, and interactive room visualization built for homeowners, architects, and interior studios.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#B69A63]">
              Platform
            </h3>
            <ul className="space-y-2 text-sm text-[#D8C9AE]/85">
              <li>
                <button type="button" onClick={() => handleNav("explore")} className="hover:text-[#F4EEE2] transition-colors">
                  Explore Catalogue
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav("rooms")} className="hover:text-[#F4EEE2] transition-colors">
                  Room Designs
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav("ai-discovery")} className="hover:text-[#F4EEE2] transition-colors">
                  AI Tile Discovery
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav("visualizer")} className="hover:text-[#F4EEE2] transition-colors">
                  Virtual Room Visualizer
                </button>
              </li>
              <li>
                <button type="button" onClick={() => handleNav("compare")} className="hover:text-[#F4EEE2] transition-colors">
                  Tile Comparison
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-[#B69A63]">
              Spaces & Applications
            </h3>
            <div className="grid grid-cols-2 gap-2 text-sm text-[#D8C9AE]/85">
              {rooms.map((room) => (
                <button
                  key={room}
                  type="button"
                  onClick={() => {
                    onSelectRoom(room);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="text-left hover:text-[#F4EEE2] transition-colors"
                >
                  {room}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#8F8C83]">
          <p>© {new Date().getFullYear()} TileVision Surface Studio. Interactive specification platform.</p>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => handleNav("admin")} className="hover:text-[#D8C9AE] transition-colors">
              Admin Console
            </button>
            <button type="button" onClick={() => handleNav("auth")} className="hover:text-[#D8C9AE] transition-colors">
              Account Access
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
