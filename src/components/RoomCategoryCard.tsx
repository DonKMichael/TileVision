import React from "react";
import { ArrowUpRight } from "lucide-react";
import { RoomCategoryInfo } from "../types/tile";

interface RoomCategoryCardProps {
  room: RoomCategoryInfo;
  productCount: number;
  onSelect: (room: RoomCategoryInfo) => void;
}

export const RoomCategoryCard: React.FC<RoomCategoryCardProps> = ({
  room,
  productCount,
  onSelect,
}) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(room)}
      className="group relative text-left rounded-xl overflow-hidden bg-[#D8C9AE] border border-[#D8C9AE] aspect-[4/3] w-full focus-visible:outline-2 focus-visible:outline-[#B69A63] cursor-pointer"
    >
      <img
        src={room.image}
        alt={`${room.name} interior with architectural tile surfaces`}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#292827]/90 via-[#292827]/35 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-[#D8C9AE] mb-1 truncate">
            {productCount} tiles · {room.recommendedFinish}
          </p>
          <h3 className="font-display text-2xl font-semibold text-[#F4EEE2] leading-tight">
            {room.name}
          </h3>
          <p className="text-xs text-[#F4EEE2]/80 mt-1 line-clamp-1">{room.tagline}</p>
        </div>

        <span className="w-9 h-9 rounded-lg bg-[#FAF6EE]/90 text-[#292827] flex items-center justify-center shrink-0 group-hover:bg-[#B69A63] transition-colors">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>
    </button>
  );
};
