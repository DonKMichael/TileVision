import React, { useState } from "react";
import { Search, ArrowRight } from "lucide-react";

interface SearchBarProps {
  initialValue?: string;
  placeholder?: string;
  onSearch: (query: string) => void;
  showSuggestions?: boolean;
}

const SUGGESTIONS = [
  "Warm beige marble for living room",
  "Anti-skid stone tiles for balcony",
  "Wood plank flooring for bedroom",
  "Sage mosaic for bathroom wall",
];

export const SearchBar: React.FC<SearchBarProps> = ({
  initialValue = "",
  placeholder = "Search tiles by colour, material, room, or brand (e.g. beige marble under ₹120)…",
  onSearch,
  showSuggestions = true,
}) => {
  const [value, setValue] = useState(initialValue);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(value.trim());
  };

  return (
    <div className="w-full">
      <form
        onSubmit={handleSubmit}
        className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-xl p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-sm focus-within:border-[#B69A63] transition-colors"
      >
        <div className="flex items-center gap-3 flex-1 px-3 py-1.5 min-w-0">
          <Search className="w-5 h-5 text-[#8F8C83] shrink-0" />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={placeholder}
            aria-label="Search tiles"
            className="w-full bg-transparent text-sm sm:text-base text-[#292827] placeholder:text-[#8F8C83] focus:outline-none min-w-0"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#292827] text-[#F4EEE2] text-sm font-medium hover:bg-[#3a3836] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Search Tiles</span>
          <ArrowRight className="w-4 h-4 text-[#B69A63]" />
        </button>
      </form>

      {showSuggestions && (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#8F8C83]">
          <span className="font-medium text-[#292827]/70">Popular searches:</span>
          {SUGGESTIONS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setValue(item);
                onSearch(item);
              }}
              className="hover:text-[#292827] underline decoration-[#D8C9AE] underline-offset-4 transition-colors text-left"
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
