import React from "react";
import { RotateCcw } from "lucide-react";
import { FilterState } from "../types/tile";

interface ProductFiltersProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  brands: string[];
  colors: Array<{ name: string; hex: string }>;
  materials: string[];
  sizes: string[];
  finishes: string[];
  rooms: string[];
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  filters,
  onChange,
  onReset,
  brands,
  colors,
  materials,
  sizes,
  finishes,
  rooms,
}) => {
  const update = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <aside className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between pb-3 border-b border-[#D8C9AE]/70">
        <h2 className="font-display text-2xl font-semibold text-[#292827]">Filters</h2>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8F8C83] hover:text-[#292827] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All
        </button>
      </div>

      {/* Price Ceiling */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-[#292827]">
          <span>Max Price / sq. ft.</span>
          <span className="font-mono tabular-nums text-[#B69A63]">₹{filters.maxPrice}</span>
        </div>
        <input
          type="range"
          min={60}
          max={170}
          step={5}
          value={filters.maxPrice}
          onChange={(e) => update("maxPrice", Number(e.target.value))}
          className="w-full accent-[#B69A63] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#8F8C83] font-mono tabular-nums">
          <span>₹60</span>
          <span>₹170</span>
        </div>
      </div>

      {/* Room Category */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#292827]">Room Category</label>
        <select
          value={filters.room}
          onChange={(e) => update("room", e.target.value)}
          className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
        >
          <option value="All">All Rooms</option>
          {rooms.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
      </div>

      {/* Application */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#292827]">Application</label>
        <div className="grid grid-cols-3 gap-1.5">
          {["All", "Floor", "Wall"].map((app) => (
            <button
              key={app}
              type="button"
              onClick={() => update("application", app)}
              className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                filters.application === app
                  ? "bg-[#292827] text-[#F4EEE2] border-[#292827]"
                  : "bg-[#F4EEE2] text-[#292827] border-[#D8C9AE] hover:border-[#B69A63]"
              }`}
            >
              {app}
            </button>
          ))}
        </div>
      </div>

      {/* Colour Swatches */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-[#292827]">Colour Tone</label>
          {filters.color !== "All" && (
            <button
              type="button"
              onClick={() => update("color", "All")}
              className="text-[11px] text-[#8F8C83] hover:text-[#292827]"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => {
            const active = filters.color === c.name;
            return (
              <button
                key={c.name}
                type="button"
                title={c.name}
                onClick={() => update("color", active ? "All" : c.name)}
                className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                  active ? "border-[#292827] scale-110 ring-2 ring-[#B69A63]" : "border-[#D8C9AE]"
                }`}
                style={{ backgroundColor: c.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Brand */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#292827]">Brand</label>
        <select
          value={filters.brand}
          onChange={(e) => update("brand", e.target.value)}
          className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
        >
          <option value="All">All Brands</option>
          {brands.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      {/* Material */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#292827]">Material</label>
        <select
          value={filters.material}
          onChange={(e) => update("material", e.target.value)}
          className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
        >
          <option value="All">All Materials</option>
          {materials.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* Tile Size */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#292827]">Tile Size</label>
        <select
          value={filters.size}
          onChange={(e) => update("size", e.target.value)}
          className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
        >
          <option value="All">All Sizes</option>
          {sizes.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Finish */}
      <div className="space-y-1.5">
        <label className="block text-xs font-semibold text-[#292827]">Finish</label>
        <select
          value={filters.finish}
          onChange={(e) => update("finish", e.target.value)}
          className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
        >
          <option value="All">All Finishes</option>
          {finishes.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>
    </aside>
  );
};
