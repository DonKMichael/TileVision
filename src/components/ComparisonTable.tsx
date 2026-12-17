import React, { useState, useMemo } from "react";
import { Trash2, Plus, Sparkles, Check, AlertTriangle } from "lucide-react";
import { TileProduct } from "../types/tile";
import { getTileTextureDataUrl } from "../utils/tileTexture";

interface ComparisonTableProps {
  selectedTiles: TileProduct[];
  allProducts: TileProduct[];
  onRemove: (tileId: string) => void;
  onClearAll: () => void;
  onAddTile: (tileId: string) => void;
  onVisualize: (tile: TileProduct) => void;
}

export const ComparisonTable: React.FC<ComparisonTableProps> = ({
  selectedTiles,
  allProducts,
  onRemove,
  onClearAll,
  onAddTile,
  onVisualize,
}) => {
  const [highlightDiffs, setHighlightDiffs] = useState(true);
  const [pickerTileId, setPickerTileId] = useState("");

  const availableToAdd = useMemo(
    () => allProducts.filter((p) => !selectedTiles.some((s) => s.id === p.id)),
    [allProducts, selectedTiles]
  );

  const rows: Array<{
    label: string;
    getValue: (t: TileProduct) => string;
    render?: (t: TileProduct) => React.ReactNode;
  }> = [
    {
      label: "Brand",
      getValue: (t) => t.brand,
    },
    {
      label: "Price / sq. ft.",
      getValue: (t) => `₹${t.price}`,
      render: (t) => (
        <span className="font-mono font-semibold text-[#292827] tabular-nums">
          ₹{t.price} <span className="text-xs font-normal text-[#8F8C83]">/ sq. ft.</span>
        </span>
      ),
    },
    {
      label: "Material",
      getValue: (t) => t.material,
    },
    {
      label: "Size",
      getValue: (t) => t.size,
      render: (t) => <span className="font-mono text-xs tabular-nums">{t.size}</span>,
    },
    {
      label: "Finish",
      getValue: (t) => t.finish,
    },
    {
      label: "Colour",
      getValue: (t) => t.color,
      render: (t) => (
        <span className="inline-flex items-center gap-2">
          <span
            className="w-4 h-4 rounded-full border border-[#D8C9AE]"
            style={{ backgroundColor: t.colorHex }}
          />
          <span>{t.color}</span>
        </span>
      ),
    },
    {
      label: "Rating",
      getValue: (t) => t.rating.toFixed(1),
      render: (t) => (
        <span className="font-mono tabular-nums">
          ★ {t.rating.toFixed(1)} <span className="text-xs text-[#8F8C83]">({t.reviewsCount})</span>
        </span>
      ),
    },
    {
      label: "Suitable Rooms",
      getValue: (t) => t.rooms.join(", "),
      render: (t) => <span className="text-xs leading-relaxed">{t.rooms.join(" · ")}</span>,
    },
    {
      label: "Key Advantages",
      getValue: (t) => t.advantages.join(" | "),
      render: (t) => (
        <ul className="space-y-1 text-xs text-[#292827]/85">
          {t.advantages.map((a) => (
            <li key={a} className="flex items-start gap-1.5">
              <Check className="w-3.5 h-3.5 text-[#B69A63] shrink-0 mt-0.5" />
              <span>{a}</span>
            </li>
          ))}
        </ul>
      ),
    },
  ];

  const isRowDifferent = (getValue: (t: TileProduct) => string) => {
    if (selectedTiles.length < 2) return false;
    const vals = new Set(selectedTiles.map(getValue));
    return vals.size > 1;
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#292827] cursor-pointer">
            <input
              type="checkbox"
              checked={highlightDiffs}
              onChange={(e) => setHighlightDiffs(e.target.checked)}
              className="accent-[#B69A63] w-4 h-4 rounded"
            />
            <span>Highlight Differences</span>
          </label>
          <span className="text-xs text-[#8F8C83] font-mono tabular-nums">
            {selectedTiles.length} / 4 tiles selected
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          {selectedTiles.length < 4 && availableToAdd.length > 0 && (
            <div className="flex items-center gap-2 flex-1 sm:flex-initial min-w-0">
              <select
                value={pickerTileId}
                onChange={(e) => setPickerTileId(e.target.value)}
                aria-label="Choose a tile to add to comparison"
                className="flex-1 sm:flex-initial min-w-0 max-w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2.5 min-h-[40px] text-xs text-[#292827] focus:outline-none focus:border-[#B69A63]"
              >
                <option value="">Add a tile to compare…</option>
                {availableToAdd.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} — {t.brand} (₹{t.price})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!pickerTileId}
                onClick={() => {
                  if (pickerTileId) {
                    onAddTile(pickerTileId);
                    setPickerTileId("");
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[40px] rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold disabled:opacity-40 shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#B69A63]" />
                <span>Add</span>
              </button>
            </div>
          )}

          {selectedTiles.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[40px] rounded-lg border border-[#D8C9AE] text-xs font-semibold text-[#292827] hover:bg-[#F4EEE2] transition-colors shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {selectedTiles.length === 0 ? (
        <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-12 text-center space-y-3">
          <AlertTriangle className="w-8 h-8 text-[#B69A63] mx-auto" />
          <h3 className="font-display text-2xl font-semibold text-[#292827]">
            No Tiles Selected for Comparison
          </h3>
          <p className="text-sm text-[#8F8C83] max-w-md mx-auto">
            Select up to four tiles using the dropdown above or click “Compare” on any product card in the catalogue.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          <p className="text-[11px] text-[#8F8C83] md:hidden">
            Swipe horizontally to inspect all compared tiles side by side.
          </p>
          <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#D8C9AE]">
                  <th className="sticky left-0 z-10 w-36 sm:w-44 p-4 sm:p-5 text-xs font-semibold uppercase tracking-wider text-[#8F8C83] align-bottom bg-[#F4EEE2] border-r border-[#D8C9AE]/60">
                    Specification
                  </th>
                  {selectedTiles.map((tile) => {
                    const thumb = getTileTextureDataUrl(tile);
                    return (
                      <th key={tile.id} className="p-4 sm:p-5 align-top border-l border-[#D8C9AE]/60 min-w-[180px] sm:min-w-[200px]">
                        <div className="space-y-3">
                          <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#D8C9AE] bg-[#D8C9AE]">
                            <img
                              src={thumb}
                              alt={tile.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8F8C83]">
                              {tile.brand}
                            </p>
                            <h3 className="font-display text-xl font-semibold text-[#292827] mt-0.5">
                              {tile.name}
                            </h3>
                          </div>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => onVisualize(tile)}
                              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-md bg-[#292827] text-[#F4EEE2] text-[11px] font-medium cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3 text-[#B69A63]" />
                              <span>Visualize</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemove(tile.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-md border border-[#D8C9AE] text-[11px] font-medium text-[#8F8C83] hover:text-[#292827] cursor-pointer"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const diff = highlightDiffs && isRowDifferent(row.getValue);
                  return (
                    <tr
                      key={row.label}
                      className={`border-b border-[#D8C9AE]/60 last:border-b-0 transition-colors ${
                        diff ? "bg-[#B69A63]/10" : ""
                      }`}
                    >
                      <td className="sticky left-0 z-10 p-4 sm:p-5 text-xs font-semibold text-[#292827] bg-[#F4EEE2] border-r border-[#D8C9AE]/60 align-top">
                        <div className="flex items-center justify-between gap-2">
                          <span>{row.label}</span>
                          {diff && (
                            <span className="text-[10px] font-medium text-[#B69A63]">Differs</span>
                          )}
                        </div>
                      </td>
                      {selectedTiles.map((tile) => (
                        <td
                          key={`${row.label}-${tile.id}`}
                          className="p-4 sm:p-5 text-sm text-[#292827] border-l border-[#D8C9AE]/60 align-top"
                        >
                          {row.render ? row.render(tile) : row.getValue(tile)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
