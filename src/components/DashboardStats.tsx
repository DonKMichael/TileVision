import React from "react";

interface DashboardStatsProps {
  totalProducts: number;
  totalBrands: number;
  totalUsers: number;
  totalSearches: number;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  totalProducts,
  totalBrands,
  totalUsers,
  totalSearches,
}) => {
  const stats = [
    { label: "Total Tile Products", value: totalProducts, note: "Active catalogue SKUs" },
    { label: "Partner Brands", value: totalBrands, note: "Verified manufacturers" },
    { label: "Registered Users", value: totalUsers, note: "Homeowners & architects" },
    { label: "Total AI & Text Searches", value: totalSearches, note: "Session + baseline volume" },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {stats.map((item) => (
        <div
          key={item.label}
          className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-xl p-5 space-y-1.5"
        >
          <p className="text-xs font-medium text-[#8F8C83]">{item.label}</p>
          <p className="font-mono text-3xl font-semibold text-[#292827] tabular-nums">
            {item.value.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-[#8F8C83]">{item.note}</p>
        </div>
      ))}
    </div>
  );
};
