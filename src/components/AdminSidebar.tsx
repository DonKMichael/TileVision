import React from "react";
import { LayoutDashboard, Package, Award, Layers, Image as ImageIcon } from "lucide-react";

export type AdminSection = "overview" | "products" | "brands" | "categories" | "uploads";

interface AdminSidebarProps {
  activeSection: AdminSection;
  onSelect: (section: AdminSection) => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeSection, onSelect }) => {
  const links: Array<{ id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "products", label: "Tile Catalogue", icon: Package },
    { id: "brands", label: "Partner Brands", icon: Award },
    { id: "categories", label: "Room Categories", icon: Layers },
    { id: "uploads", label: "Uploaded Images", icon: ImageIcon },
  ];

  return (
    <aside className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-2.5 sm:p-3">
      <p className="hidden lg:block px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#8F8C83]">
        Showroom Admin
      </p>
      <div className="flex lg:flex-col gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
        {links.map((item) => {
          const Icon = item.icon;
          const active = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 lg:w-full cursor-pointer ${
                active
                  ? "bg-[#292827] text-[#F4EEE2]"
                  : "text-[#292827]/80 hover:bg-[#F4EEE2] hover:text-[#292827]"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${active ? "text-[#B69A63]" : "text-[#8F8C83]"}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
};
