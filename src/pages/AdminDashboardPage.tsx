import React, { useState, useMemo } from "react";
import { Plus, Pencil, Trash2, X, Check, Lock, ShieldCheck, KeyRound, Eye, EyeOff } from "lucide-react";
import {
  ActivityLog,
  BrandInfo,
  DemoUser,
  RoomCategoryInfo,
  RoomName,
  TileApplication,
  TileLook,
  TileProduct,
  UploadedImageRecord,
} from "../types/tile";
import { AdminSection, AdminSidebar } from "../components/AdminSidebar";
import { DashboardStats } from "../components/DashboardStats";
import { getTileTextureDataUrl } from "../utils/tileTexture";
import { DEMO_ADMIN_CREDENTIALS } from "./AuthPage";

interface AdminDashboardPageProps {
  currentUser: DemoUser | null;
  onAdminLogin: (user: DemoUser) => void;
  products: TileProduct[];
  brands: BrandInfo[];
  rooms: RoomCategoryInfo[];
  activities: ActivityLog[];
  uploadedImages: UploadedImageRecord[];
  totalUsers: number;
  totalSearches: number;
  onAddProduct: (tile: TileProduct) => void;
  onUpdateProduct: (tile: TileProduct) => void;
  onDeleteProduct: (id: string) => void;
  onAddBrand: (brand: BrandInfo) => void;
  onUpdateBrand: (brand: BrandInfo) => void;
  onDeleteBrand: (id: string) => void;
  onAddRoom: (room: RoomCategoryInfo) => void;
  onUpdateRoom: (room: RoomCategoryInfo) => void;
  onDeleteRoom: (id: string) => void;
}

const LOOK_COLORS: Record<TileLook, { base: string; sec: string; acc: string; vein: string }> = {
  Marble: { base: "#F2EBDC", sec: "#E5DAC5", acc: "#B69A63", vein: "#7D7568" },
  Stone: { base: "#D8C9AE", sec: "#C4B395", acc: "#A49276", vein: "#7D6F5B" },
  Wood: { base: "#C09C70", sec: "#A88154", acc: "#87633C", vein: "#6D4E2E" },
  Terrazzo: { base: "#EDE5D5", sec: "#DFD4C0", acc: "#B69A63", vein: "#3D3B37" },
  Concrete: { base: "#BEBBB2", sec: "#ACA9A0", acc: "#D1CEC5", vein: "#7E7B73" },
  Mosaic: { base: "#AAB6A4", sec: "#92A18B", acc: "#F4EEE2", vein: "#6D7C66" },
  Decorative: { base: "#EFE2D7", sec: "#DECAB9", acc: "#B69A63", vein: "#8F8C83" },
};

const ROOM_IMAGE_PRESETS = [
  { label: "Living Room Interior", path: "./src/assets/images/room_living_1797466645910.jpg" },
  { label: "Kitchen Interior", path: "./src/assets/images/room_kitchen_1797466646234.jpg" },
  { label: "Spa Bathroom Interior", path: "./src/assets/images/room_bathroom_1797466645398.jpg" },
  { label: "Bedroom Interior", path: "./src/assets/images/room_bedroom_1797466645900.jpg" },
  { label: "Outdoor Patio Terrace", path: "./src/assets/images/room_outdoor_1797466646674.jpg" },
  { label: "Commercial Lobby", path: "./src/assets/images/room_commercial_1797466646414.jpg" },
];

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  currentUser,
  onAdminLogin,
  products,
  brands,
  rooms,
  activities,
  uploadedImages,
  totalUsers,
  totalSearches,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddBrand,
  onUpdateBrand,
  onDeleteBrand,
  onAddRoom,
  onUpdateRoom,
  onDeleteRoom,
}) => {
  // Admin Login Gate State
  const [gateEmail, setGateEmail] = useState("");
  const [gatePassword, setGatePassword] = useState("");
  const [gateShowPass, setGateShowPass] = useState(false);
  const [gateError, setGateError] = useState("");

  const [section, setSection] = useState<AdminSection>("overview");
  const [productSearch, setProductSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState<TileProduct | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);

  // Product Form State
  const [formName, setFormName] = useState("");
  const [formBrand, setFormBrand] = useState(brands[0]?.name || "TerraForm");
  const [formCategory, setFormCategory] = useState<TileLook>("Marble");
  const [formMaterial, setFormMaterial] = useState("Porcelain");
  const [formSize, setFormSize] = useState("600 × 1200 mm");
  const [formFinish, setFormFinish] = useState("Satin");
  const [formColor, setFormColor] = useState("Warm Cream");
  const [formPrice, setFormPrice] = useState(95);
  const [formApp, setFormApp] = useState<TileApplication>("Floor & Wall");
  const [formRooms, setFormRooms] = useState<RoomName[]>(["Living Room"]);
  const [formDesc, setFormDesc] = useState("");

  // Brand Modal State (Add + Edit)
  const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<BrandInfo | null>(null);
  const [brandName, setBrandName] = useState("");
  const [brandOrigin, setBrandOrigin] = useState("");
  const [brandSpecialty, setBrandSpecialty] = useState("");
  const [brandEstablished, setBrandEstablished] = useState("2020");
  const [brandDescription, setBrandDescription] = useState("");

  // Room Category Modal State (Add + Edit)
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomCategoryInfo | null>(null);
  const [roomName, setRoomName] = useState("");
  const [roomTagline, setRoomTagline] = useState("");
  const [roomDesc, setRoomDesc] = useState("");
  const [roomRecMat, setRoomRecMat] = useState("Porcelain & Natural Stone");
  const [roomRecFinish, setRoomRecFinish] = useState("Matt / Satin");
  const [roomImage, setRoomImage] = useState(ROOM_IMAGE_PRESETS[0].path);
  const [roomActive, setRoomActive] = useState(true);

  const popularTiles = useMemo(
    () => [...products].sort((a, b) => b.popularity - a.popularity).slice(0, 5),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name} ${p.brand} ${p.sku} ${p.category}`.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

  // Enforce Admin Login Gate
  if (currentUser?.role !== "admin") {
    const handleGateSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setGateError("");
      if (
        gateEmail.trim().toLowerCase() !== DEMO_ADMIN_CREDENTIALS.email.toLowerCase() ||
        gatePassword !== DEMO_ADMIN_CREDENTIALS.password
      ) {
        setGateError(
          `Invalid administrator credentials. Try ${DEMO_ADMIN_CREDENTIALS.email} / ${DEMO_ADMIN_CREDENTIALS.password}.`
        );
        return;
      }
      onAdminLogin({
        id: `admin-${Date.now()}`,
        fullName: DEMO_ADMIN_CREDENTIALS.fullName,
        email: DEMO_ADMIN_CREDENTIALS.email,
        role: "admin",
        joinedAt: new Date().toLocaleDateString(),
      });
    };

    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-14">
        <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#292827] text-[#B69A63] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
                Protected Showroom Console
              </p>
              <h1 className="font-display text-3xl font-semibold text-[#292827]">
                Admin Login Required
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#292827]/75 leading-relaxed">
            Standard visitors can explore the entire TileVision catalogue and Virtual Visualizer freely. Administrator sign-in is required to add or edit tiles, partner brands, and room categories.
          </p>

          <div className="bg-[#F4EEE2] border border-[#D8C9AE] rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#292827]">
                <KeyRound className="w-3.5 h-3.5 text-[#B69A63]" />
                <span>Demo Admin Credentials</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setGateError("");
                  setGateEmail(DEMO_ADMIN_CREDENTIALS.email);
                  setGatePassword(DEMO_ADMIN_CREDENTIALS.password);
                }}
                className="px-3 py-1.5 rounded-lg bg-[#292827] text-[#F4EEE2] text-[11px] font-semibold hover:bg-[#3a3836] cursor-pointer"
              >
                Use Demo Admin
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono text-[#292827]/85">
              <p>
                Email: <strong className="text-[#292827]">{DEMO_ADMIN_CREDENTIALS.email}</strong>
              </p>
              <p>
                Password: <strong className="text-[#292827]">{DEMO_ADMIN_CREDENTIALS.password}</strong>
              </p>
            </div>
          </div>

          <form onSubmit={handleGateSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#292827] mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                value={gateEmail}
                onChange={(e) => setGateEmail(e.target.value)}
                placeholder={DEMO_ADMIN_CREDENTIALS.email}
                className="w-full rounded-xl border border-[#D8C9AE] bg-[#F4EEE2] px-4 py-3 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#292827] mb-1.5">
                Admin Password
              </label>
              <div className="relative">
                <input
                  type={gateShowPass ? "text" : "password"}
                  value={gatePassword}
                  onChange={(e) => setGatePassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full rounded-xl border border-[#D8C9AE] bg-[#F4EEE2] pl-4 pr-11 py-3 text-sm text-[#292827] focus:outline-none focus:border-[#B69A63]"
                />
                <button
                  type="button"
                  onClick={() => setGateShowPass((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8F8C83] p-1 cursor-pointer"
                >
                  {gateShowPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {gateError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {gateError}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#292827] text-[#F4EEE2] text-sm font-semibold hover:bg-[#3a3836] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-[#B69A63]" />
              <span>Unlock Admin Dashboard</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Product Handlers
  const openNewProductModal = () => {
    setEditingProduct(null);
    setFormName("");
    setFormBrand(brands[0]?.name || "TerraForm");
    setFormCategory("Marble");
    setFormMaterial("Porcelain");
    setFormSize("600 × 1200 mm");
    setFormFinish("Satin");
    setFormColor("Warm Cream");
    setFormPrice(98);
    setFormApp("Floor & Wall");
    setFormRooms(["Living Room"]);
    setFormDesc("Architectural rectified tile crafted for modern residential and commercial interiors.");
    setIsProductModalOpen(true);
  };

  const openEditProductModal = (tile: TileProduct) => {
    setEditingProduct(tile);
    setFormName(tile.name);
    setFormBrand(tile.brand);
    setFormCategory(tile.category);
    setFormMaterial(tile.material);
    setFormSize(tile.size);
    setFormFinish(tile.finish);
    setFormColor(tile.color);
    setFormPrice(tile.price);
    setFormApp(tile.application);
    setFormRooms(tile.rooms);
    setFormDesc(tile.description);
    setIsProductModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;

    const palette = LOOK_COLORS[formCategory];
    const patternMap: Record<TileLook, TileProduct["texture"]["pattern"]> = {
      Marble: "marble",
      Stone: "stone",
      Wood: "wood",
      Terrazzo: "terrazzo",
      Concrete: "concrete",
      Mosaic: "mosaic",
      Decorative: "decorative",
    };

    if (editingProduct) {
      onUpdateProduct({
        ...editingProduct,
        name: formName.trim(),
        brand: formBrand,
        category: formCategory,
        material: formMaterial,
        size: formSize,
        finish: formFinish,
        color: formColor,
        price: Number(formPrice) || 75,
        application: formApp,
        rooms: formRooms.length > 0 ? formRooms : ["Living Room"],
        description: formDesc.trim() || editingProduct.description,
      });
    } else {
      const id = `tv-${Date.now()}`;
      onAddProduct({
        id,
        sku: `TV-${Math.floor(100 + Math.random() * 899)}`,
        name: formName.trim(),
        brand: formBrand,
        category: formCategory,
        material: formMaterial,
        size: formSize,
        finish: formFinish,
        color: formColor,
        colorHex: palette.base,
        price: Number(formPrice) || 95,
        rating: 4.8,
        reviewsCount: 1,
        popularity: 85,
        isNewArrival: true,
        application: formApp,
        rooms: formRooms.length > 0 ? formRooms : ["Living Room"],
        advantages: ["Precision rectified edges", "Easy-clean surface", "Showroom curated SKU"],
        description: formDesc.trim(),
        waterAbsorption: "< 0.2%",
        slipResistance: formFinish.toLowerCase().includes("anti") ? "R11" : "R10",
        thickness: "9.5 mm",
        texture: {
          pattern: patternMap[formCategory],
          baseHex: palette.base,
          secondaryHex: palette.sec,
          accentHex: palette.acc,
          veinHex: palette.vein,
          seed: Math.floor(Math.random() * 9000) + 1000,
          sheen: formFinish.toLowerCase().includes("gloss") ? "glossy" : "matte",
        },
      });
    }

    setIsProductModalOpen(false);
  };

  // Brand Handlers (Add + Edit)
  const openNewBrandModal = () => {
    setEditingBrand(null);
    setBrandName("");
    setBrandOrigin("");
    setBrandSpecialty("");
    setBrandEstablished(String(new Date().getFullYear()));
    setBrandDescription("");
    setIsBrandModalOpen(true);
  };

  const openEditBrandModal = (brand: BrandInfo) => {
    setEditingBrand(brand);
    setBrandName(brand.name);
    setBrandOrigin(brand.origin);
    setBrandSpecialty(brand.specialty);
    setBrandEstablished(brand.established);
    setBrandDescription(brand.description);
    setIsBrandModalOpen(true);
  };

  const handleSaveBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    if (editingBrand) {
      onUpdateBrand({
        ...editingBrand,
        name: brandName.trim(),
        origin: brandOrigin.trim() || "Design Studio",
        specialty: brandSpecialty.trim() || "Architectural Surfaces",
        established: brandEstablished.trim() || "2020",
        description: brandDescription.trim() || editingBrand.description,
      });
    } else {
      onAddBrand({
        id: `brand-${Date.now()}`,
        name: brandName.trim(),
        origin: brandOrigin.trim() || "Design Studio",
        specialty: brandSpecialty.trim() || "Architectural Surfaces",
        established: brandEstablished.trim() || String(new Date().getFullYear()),
        description:
          brandDescription.trim() || `${brandName.trim()} curated multi-brand showroom collection.`,
      });
    }
    setIsBrandModalOpen(false);
  };

  // Room Category Handlers (Add + Edit)
  const openNewRoomModal = () => {
    setEditingRoom(null);
    setRoomName("");
    setRoomTagline("");
    setRoomDesc("");
    setRoomRecMat("Porcelain & Natural Stone");
    setRoomRecFinish("Matt / Satin");
    setRoomImage(ROOM_IMAGE_PRESETS[0].path);
    setRoomActive(true);
    setIsRoomModalOpen(true);
  };

  const openEditRoomModal = (room: RoomCategoryInfo) => {
    setEditingRoom(room);
    setRoomName(room.name);
    setRoomTagline(room.tagline);
    setRoomDesc(room.description);
    setRoomRecMat(room.recommendedMaterial);
    setRoomRecFinish(room.recommendedFinish);
    setRoomImage(room.image);
    setRoomActive(room.active);
    setIsRoomModalOpen(true);
  };

  const handleSaveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomName.trim()) return;

    if (editingRoom) {
      onUpdateRoom({
        ...editingRoom,
        name: roomName.trim(),
        tagline: roomTagline.trim() || editingRoom.tagline,
        description: roomDesc.trim() || editingRoom.description,
        recommendedMaterial: roomRecMat.trim() || editingRoom.recommendedMaterial,
        recommendedFinish: roomRecFinish.trim() || editingRoom.recommendedFinish,
        image: roomImage,
        active: roomActive,
      });
    } else {
      onAddRoom({
        id: `room-${Date.now()}`,
        name: roomName.trim(),
        tagline: roomTagline.trim() || "Architectural curated surface pairings",
        description:
          roomDesc.trim() ||
          "Curated porcelain, natural stone, and tactile ceramic options engineered for this space.",
        image: roomImage,
        recommendedMaterial: roomRecMat.trim() || "Sintered Porcelain",
        recommendedFinish: roomRecFinish.trim() || "Honed / Satin",
        floorQuad: [
          { x: 0.14, y: 0.67 },
          { x: 0.86, y: 0.67 },
          { x: 1.0, y: 0.99 },
          { x: 0.0, y: 0.99 },
        ],
        wallQuad: [
          { x: 0.2, y: 0.12 },
          { x: 0.8, y: 0.12 },
          { x: 0.8, y: 0.6 },
          { x: 0.2, y: 0.6 },
        ],
        active: roomActive,
        isCustom: true,
      });
    }
    setIsRoomModalOpen(false);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
            Authenticated Showroom Console · {currentUser.fullName}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#292827] mt-1">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={openNewRoomModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D8C9AE] bg-[#FAF6EE] text-xs font-semibold text-[#292827] hover:border-[#B69A63] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#B69A63]" />
            <span>Add Room Category</span>
          </button>
          <button
            type="button"
            onClick={openNewBrandModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[#D8C9AE] bg-[#FAF6EE] text-xs font-semibold text-[#292827] hover:border-[#B69A63] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-[#B69A63]" />
            <span>Add Brand</span>
          </button>
          <button
            type="button"
            onClick={openNewProductModal}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#292827] text-[#F4EEE2] text-xs font-semibold hover:bg-[#3a3836] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#B69A63]" />
            <span>Add Tile Product</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-3">
          <AdminSidebar activeSection={section} onSelect={setSection} />
        </div>

        <div className="lg:col-span-9 space-y-6">
          {/* OVERVIEW */}
          {section === "overview" && (
            <>
              <DashboardStats
                totalProducts={products.length}
                totalBrands={brands.length}
                totalUsers={totalUsers}
                totalSearches={totalSearches}
              />

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-5 space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-[#292827]">
                    Most Popular Tiles
                  </h2>
                  <div className="divide-y divide-[#D8C9AE]/60">
                    {popularTiles.map((tile, idx) => (
                      <div key={tile.id} className="py-3 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono text-xs text-[#8F8C83] w-5 tabular-nums">
                            0{idx + 1}
                          </span>
                          <img
                            src={getTileTextureDataUrl(tile)}
                            alt={tile.name}
                            referrerPolicy="no-referrer"
                            className="w-10 h-10 rounded-lg object-cover border border-[#D8C9AE] shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#292827] truncate">
                              {tile.name}
                            </p>
                            <p className="text-xs text-[#8F8C83] truncate">
                              {tile.brand} · {tile.category}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-sm font-semibold text-[#292827] tabular-nums">
                            ₹{tile.price}
                          </p>
                          <p className="text-[11px] text-[#8F8C83] tabular-nums">
                            Popularity {tile.popularity}%
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="xl:col-span-5 bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-5 space-y-4">
                  <h2 className="font-display text-2xl font-semibold text-[#292827]">
                    Recent Activity
                  </h2>
                  <div className="space-y-3">
                    {activities.slice(0, 6).map((act) => (
                      <div
                        key={act.id}
                        className="pb-3 border-b border-[#D8C9AE]/50 last:border-b-0 last:pb-0"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#292827]">{act.action}</span>
                          <span className="text-[11px] text-[#8F8C83]">{act.timestamp}</span>
                        </div>
                        <p className="text-xs text-[#292827]/75 mt-0.5 leading-relaxed">
                          {act.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* PRODUCTS MANAGEMENT */}
          {section === "products" && (
            <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-[#292827]">
                  Manage Tile Catalogue ({filteredProducts.length})
                </h2>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search SKU, name, brand…"
                    className="rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3.5 py-2 text-xs text-[#292827] focus:outline-none focus:border-[#B69A63] w-full sm:w-56"
                  />
                  <button
                    type="button"
                    onClick={openNewProductModal}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#B69A63]" />
                    <span>Add</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-[#D8C9AE] text-[11px] font-semibold uppercase tracking-wider text-[#8F8C83]">
                      <th className="py-3 pr-4">Tile</th>
                      <th className="py-3 px-3">Brand</th>
                      <th className="py-3 px-3">Specs</th>
                      <th className="py-3 px-3 text-right">Price</th>
                      <th className="py-3 pl-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#D8C9AE]/60 text-sm">
                    {filteredProducts.map((tile) => (
                      <tr key={tile.id} className="hover:bg-[#F4EEE2]/60 transition-colors">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={getTileTextureDataUrl(tile)}
                              alt={tile.name}
                              referrerPolicy="no-referrer"
                              className="w-10 h-10 rounded-lg object-cover border border-[#D8C9AE] shrink-0"
                            />
                            <div>
                              <p className="font-semibold text-[#292827]">{tile.name}</p>
                              <p className="text-[11px] font-mono text-[#8F8C83]">{tile.sku}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs text-[#292827]">{tile.brand}</td>
                        <td className="py-3 px-3 text-xs text-[#8F8C83]">
                          {tile.category} · {tile.size} · {tile.finish}
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-semibold tabular-nums">
                          ₹{tile.price}
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditProductModal(tile)}
                              aria-label={`Edit ${tile.name}`}
                              className="p-2 rounded-lg border border-[#D8C9AE] text-[#292827] hover:border-[#B69A63] cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteProduct(tile.id)}
                              aria-label={`Delete ${tile.name}`}
                              className="p-2 rounded-lg border border-[#D8C9AE] text-[#8F8C83] hover:text-red-700 hover:border-red-300 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* BRANDS MANAGEMENT (ADD, EDIT, DELETE) */}
          {section === "brands" && (
            <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#292827]">
                    Manage Partner Brands ({brands.length})
                  </h2>
                  <p className="text-xs text-[#8F8C83]">
                    Add new ateliers or edit origin, specialty, and brand profiles.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewBrandModal}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#B69A63]" />
                  <span>Add Brand</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {brands.map((brand) => (
                  <div
                    key={brand.id}
                    className="bg-[#F4EEE2]/70 border border-[#D8C9AE] rounded-xl p-5 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-[#8F8C83]">
                        {brand.origin} · Est. {brand.established}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#292827] mt-0.5 truncate">
                        {brand.name}
                      </h3>
                      <p className="text-xs font-medium text-[#292827]/85 mt-1">{brand.specialty}</p>
                      <p className="text-xs text-[#8F8C83] mt-1.5 line-clamp-2">{brand.description}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditBrandModal(brand)}
                        aria-label={`Edit ${brand.name}`}
                        className="p-2 rounded-lg border border-[#D8C9AE] bg-[#FAF6EE] text-[#292827] hover:border-[#B69A63] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteBrand(brand.id)}
                        aria-label={`Remove ${brand.name}`}
                        className="p-2 rounded-lg border border-[#D8C9AE] bg-[#FAF6EE] text-[#8F8C83] hover:text-red-700 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ROOM CATEGORIES MANAGEMENT (ADD, EDIT, TOGGLE, DELETE CUSTOM) */}
          {section === "categories" && (
            <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#292827]">
                    Manage Room Categories ({rooms.length})
                  </h2>
                  <p className="text-xs text-[#8F8C83]">
                    Add new space categories or edit existing taglines, surface guidance, and visibility.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewRoomModal}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 text-[#B69A63]" />
                  <span>Add Room Category</span>
                </button>
              </div>

              <div className="divide-y divide-[#D8C9AE]/60">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <img
                        src={room.image}
                        alt={room.name}
                        referrerPolicy="no-referrer"
                        className="w-20 h-14 rounded-lg object-cover border border-[#D8C9AE] shrink-0"
                      />
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-semibold text-[#292827] truncate">
                          {room.name}
                        </h3>
                        <p className="text-xs text-[#8F8C83] truncate">{room.tagline}</p>
                        <p className="text-[11px] text-[#292827]/70 mt-0.5">
                          {room.recommendedMaterial} · {room.recommendedFinish} ·{" "}
                          {products.filter((p) => p.rooms.includes(room.name)).length} linked tiles
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditRoomModal(room)}
                        aria-label={`Edit ${room.name}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] text-xs font-semibold text-[#292827] hover:border-[#B69A63] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onUpdateRoom({ ...room, active: !room.active })}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                          room.active
                            ? "bg-[#292827] text-[#F4EEE2] border-[#292827]"
                            : "bg-[#F4EEE2] text-[#8F8C83] border-[#D8C9AE]"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 text-[#B69A63]" />
                        <span>{room.active ? "Visible" : "Hidden"}</span>
                      </button>

                      {room.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteRoom(room.id)}
                          aria-label={`Delete ${room.name}`}
                          className="p-2 rounded-lg border border-[#D8C9AE] text-[#8F8C83] hover:text-red-700 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* UPLOADED IMAGES GALLERY */}
          {section === "uploads" && (
            <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-5 space-y-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#292827]">
                  Uploaded Room & Reference Images ({uploadedImages.length})
                </h2>
                <p className="text-xs text-[#8F8C83] mt-1">
                  User-submitted photos from AI Image Search and the Virtual Room Visualizer.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {uploadedImages.map((img) => (
                  <div
                    key={img.id}
                    className="rounded-xl overflow-hidden border border-[#D8C9AE] bg-[#F4EEE2]"
                  >
                    <div className="aspect-[4/3] bg-[#D8C9AE]">
                      <img
                        src={img.dataUrl}
                        alt={img.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3">
                      <p className="text-xs font-semibold text-[#292827] truncate">{img.name}</p>
                      <p className="text-[11px] text-[#8F8C83] mt-0.5">
                        {img.source} · {img.uploadedAt}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Tile Product Modal */}
      {isProductModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#292827]/70 flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsProductModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveProduct}
            className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl my-auto"
          >
            <div className="flex items-center justify-between border-b border-[#D8C9AE]/70 pb-3">
              <h3 className="font-display text-2xl font-semibold text-[#292827]">
                {editingProduct ? `Edit ${editingProduct.name}` : "Add New Tile Product"}
              </h3>
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F4EEE2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Siena Travertine"
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Brand</label>
                <select
                  value={formBrand}
                  onChange={(e) => setFormBrand(e.target.value)}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Category</label>
                <select
                  value={formCategory}
                  onChange={(e) => setFormCategory(e.target.value as TileLook)}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                >
                  {(["Marble", "Stone", "Wood", "Terrazzo", "Concrete", "Mosaic", "Decorative"] as TileLook[]).map(
                    (c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Material</label>
                <input
                  type="text"
                  value={formMaterial}
                  onChange={(e) => setFormMaterial(e.target.value)}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Size</label>
                <input
                  type="text"
                  value={formSize}
                  onChange={(e) => setFormSize(e.target.value)}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Finish</label>
                <input
                  type="text"
                  value={formFinish}
                  onChange={(e) => setFormFinish(e.target.value)}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Colour Tone</label>
                <input
                  type="text"
                  value={formColor}
                  onChange={(e) => setFormColor(e.target.value)}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">
                  Price (₹ / sq. ft.)
                </label>
                <input
                  type="number"
                  min={20}
                  max={1000}
                  value={formPrice}
                  onChange={(e) => setFormPrice(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Application</label>
                <select
                  value={formApp}
                  onChange={(e) => setFormApp(e.target.value as TileApplication)}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                >
                  <option value="Floor">Floor</option>
                  <option value="Wall">Wall</option>
                  <option value="Floor & Wall">Floor & Wall</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292827] mb-1.5">
                Suitable Rooms
              </label>
              <div className="flex flex-wrap gap-1.5">
                {rooms.map((rm) => {
                  const selected = formRooms.includes(rm.name);
                  return (
                    <button
                      key={rm.id}
                      type="button"
                      onClick={() =>
                        setFormRooms((prev) =>
                          prev.includes(rm.name) ? prev.filter((x) => x !== rm.name) : [...prev, rm.name]
                        )
                      }
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border cursor-pointer ${
                        selected
                          ? "bg-[#292827] text-[#F4EEE2] border-[#292827]"
                          : "bg-[#F4EEE2] text-[#292827] border-[#D8C9AE]"
                      }`}
                    >
                      {rm.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292827] mb-1">Description</label>
              <textarea
                rows={2}
                value={formDesc}
                onChange={(e) => setFormDesc(e.target.value)}
                className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsProductModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#D8C9AE] text-xs font-semibold text-[#292827] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold cursor-pointer"
              >
                {editingProduct ? "Save Changes" : "Create Product"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Brand Modal */}
      {isBrandModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#292827]/70 flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsBrandModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveBrand}
            className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl my-auto"
          >
            <div className="flex items-center justify-between border-b border-[#D8C9AE]/70 pb-3">
              <h3 className="font-display text-2xl font-semibold text-[#292827]">
                {editingBrand ? `Edit ${editingBrand.name}` : "Add Partner Brand"}
              </h3>
              <button
                type="button"
                onClick={() => setIsBrandModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F4EEE2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Brand Name</label>
                <input
                  type="text"
                  required
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                  placeholder="e.g. Pietra Atelier"
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Origin / Studio</label>
                <input
                  type="text"
                  value={brandOrigin}
                  onChange={(e) => setBrandOrigin(e.target.value)}
                  placeholder="e.g. Bologna & Mumbai"
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Specialty</label>
                <input
                  type="text"
                  value={brandSpecialty}
                  onChange={(e) => setBrandSpecialty(e.target.value)}
                  placeholder="e.g. Sintered bookmatched slabs"
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Established</label>
                <input
                  type="text"
                  value={brandEstablished}
                  onChange={(e) => setBrandEstablished(e.target.value)}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292827] mb-1">Brand Description</label>
              <textarea
                rows={2}
                value={brandDescription}
                onChange={(e) => setBrandDescription(e.target.value)}
                placeholder="Concise craft & technical summary..."
                className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsBrandModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#D8C9AE] text-xs font-semibold text-[#292827] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold cursor-pointer"
              >
                {editingBrand ? "Save Brand" : "Create Brand"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add / Edit Room Category Modal */}
      {isRoomModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#292827]/70 flex items-center justify-center p-4 overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsRoomModalOpen(false);
          }}
        >
          <form
            onSubmit={handleSaveRoom}
            className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl my-auto"
          >
            <div className="flex items-center justify-between border-b border-[#D8C9AE]/70 pb-3">
              <h3 className="font-display text-2xl font-semibold text-[#292827]">
                {editingRoom ? `Edit ${editingRoom.name}` : "Add Room Category"}
              </h3>
              <button
                type="button"
                onClick={() => setIsRoomModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-[#F4EEE2]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">Category Name</label>
                <input
                  type="text"
                  required
                  value={roomName}
                  onChange={(e) => setRoomName(e.target.value)}
                  placeholder="e.g. Courtyard & Foyer"
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#292827] mb-1">
                  Recommended Finish
                </label>
                <input
                  type="text"
                  value={roomRecFinish}
                  onChange={(e) => setRoomRecFinish(e.target.value)}
                  placeholder="e.g. Honed / Anti-skid"
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#292827] mb-1">Tagline</label>
                <input
                  type="text"
                  value={roomTagline}
                  onChange={(e) => setRoomTagline(e.target.value)}
                  placeholder="e.g. Welcoming entryways with architectural durability"
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#292827] mb-1">
                  Recommended Material
                </label>
                <input
                  type="text"
                  value={roomRecMat}
                  onChange={(e) => setRoomRecMat(e.target.value)}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#292827] mb-1">
                  Room Interior Image Preset
                </label>
                <select
                  value={roomImage}
                  onChange={(e) => setRoomImage(e.target.value)}
                  className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
                >
                  {ROOM_IMAGE_PRESETS.map((preset) => (
                    <option key={preset.path} value={preset.path}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#292827] mb-1">
                Architectural Guide Description
              </label>
              <textarea
                rows={2}
                value={roomDesc}
                onChange={(e) => setRoomDesc(e.target.value)}
                className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-sm"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#292827] cursor-pointer">
              <input
                type="checkbox"
                checked={roomActive}
                onChange={(e) => setRoomActive(e.target.checked)}
                className="accent-[#B69A63] w-4 h-4 rounded"
              />
              <span>Visible on Storefront & Room Designs</span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsRoomModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#D8C9AE] text-xs font-semibold text-[#292827] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold cursor-pointer"
              >
                {editingRoom ? "Save Category" : "Create Category"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
