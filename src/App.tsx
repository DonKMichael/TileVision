import { useState, useEffect, useMemo } from "react";
import {
  ActivityLog,
  BrandInfo,
  DemoUser,
  FilterState,
  PageRoute,
  RoomCategoryInfo,
  RoomName,
  TileProduct,
  UploadedImageRecord,
} from "./types/tile";
import {
  INITIAL_ACTIVITIES,
  INITIAL_BRANDS,
  INITIAL_PRODUCTS,
  INITIAL_UPLOADED_IMAGES,
  ROOM_CATEGORIES,
} from "./data/catalog";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { ProductDetailModal } from "./components/ProductDetailModal";
import { ProductCard } from "./components/ProductCard";
import { AIImageSearch } from "./components/AIImageSearch";
import { VirtualVisualizer } from "./components/VirtualVisualizer";
import { ComparisonTable } from "./components/ComparisonTable";
import { HomePage } from "./pages/HomePage";
import { ExplorePage } from "./pages/ExplorePage";
import { RoomsPage } from "./pages/RoomsPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { AuthPage } from "./pages/AuthPage";
import { Heart } from "lucide-react";

const DEFAULT_FILTERS: FilterState = {
  search: "",
  brand: "All",
  category: "All",
  color: "All",
  material: "All",
  size: "All",
  finish: "All",
  application: "All",
  room: "All",
  maxPrice: 170,
  sortBy: "popularity",
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageRoute>("home");
  const [products, setProducts] = useState<TileProduct[]>(() =>
    readStorage("tv_products", INITIAL_PRODUCTS)
  );
  const [brands, setBrands] = useState<BrandInfo[]>(() =>
    readStorage("tv_brands", INITIAL_BRANDS)
  );
  const [rooms, setRooms] = useState<RoomCategoryInfo[]>(() =>
    readStorage("tv_rooms", ROOM_CATEGORIES)
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage("tv_wishlist", ["tv-001", "tv-004"])
  );
  const [compareIds, setCompareIds] = useState<string[]>(() =>
    readStorage("tv_compare", ["tv-001", "tv-016"])
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() =>
    readStorage("tv_recent", ["tv-001"])
  );
  const [user, setUser] = useState<DemoUser | null>(() => {
    const saved = readStorage<DemoUser | null>("tv_user", null);
    if (saved && saved.role !== "admin" && saved.role !== "user") {
      return { ...saved, role: "user" };
    }
    return saved;
  });
  const [activities, setActivities] = useState<ActivityLog[]>(() =>
    readStorage("tv_activities", INITIAL_ACTIVITIES)
  );
  const [uploadedImages, setUploadedImages] = useState<UploadedImageRecord[]>(() =>
    readStorage("tv_uploads", INITIAL_UPLOADED_IMAGES)
  );
  const [searchCount, setSearchCount] = useState<number>(() =>
    readStorage("tv_search_count", 148)
  );
  const [userCount, setUserCount] = useState<number>(() =>
    readStorage("tv_user_count", 38)
  );

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [detailTile, setDetailTile] = useState<TileProduct | null>(null);
  // Default to Oak Haven warm wood planks so Living Room Before/After demonstrates clear visual contrast on load
  const [visualizerTileId, setVisualizerTileId] = useState<string>("tv-004");
  const [toastMsg, setToastMsg] = useState<string>("");

  // Sync persistent state
  useEffect(() => {
    try {
      localStorage.setItem("tv_products", JSON.stringify(products));
    } catch {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem("tv_brands", JSON.stringify(brands));
    } catch {}
  }, [brands]);

  useEffect(() => {
    try {
      localStorage.setItem("tv_rooms", JSON.stringify(rooms));
    } catch {}
  }, [rooms]);

  useEffect(() => {
    try {
      localStorage.setItem("tv_wishlist", JSON.stringify(wishlistIds));
    } catch {}
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem("tv_compare", JSON.stringify(compareIds));
    } catch {}
  }, [compareIds]);

  useEffect(() => {
    try {
      localStorage.setItem("tv_recent", JSON.stringify(recentlyViewedIds));
    } catch {}
  }, [recentlyViewedIds]);

  useEffect(() => {
    try {
      localStorage.setItem("tv_user", JSON.stringify(user));
    } catch {}
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem("tv_activities", JSON.stringify(activities));
    } catch {}
  }, [activities]);

  useEffect(() => {
    try {
      localStorage.setItem("tv_uploads", JSON.stringify(uploadedImages));
    } catch {}
  }, [uploadedImages]);

  useEffect(() => {
    try {
      localStorage.setItem("tv_search_count", String(searchCount));
      localStorage.setItem("tv_user_count", String(userCount));
    } catch {}
  }, [searchCount, userCount]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3000);
  };

  const logActivity = (action: string, detail: string) => {
    setActivities((prev) => [
      { id: `act-${Date.now()}`, action, detail, timestamp: "Just now" },
      ...prev.slice(0, 14),
    ]);
  };

  const handleViewDetails = (tile: TileProduct) => {
    setDetailTile(tile);
    setRecentlyViewedIds((prev) => [tile.id, ...prev.filter((id) => id !== tile.id)].slice(0, 8));
  };

  const handleToggleWishlist = (tileId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(tileId);
      const next = exists ? prev.filter((id) => id !== tileId) : [...prev, tileId];
      showToast(exists ? "Removed from Wishlist" : "Saved to Wishlist");
      return next;
    });
  };

  const handleToggleCompare = (tileId: string) => {
    setCompareIds((prev) => {
      if (prev.includes(tileId)) {
        return prev.filter((id) => id !== tileId);
      }
      if (prev.length >= 4) {
        showToast("Compare supports up to 4 tiles at once. Remove one first.");
        return prev;
      }
      showToast("Added to Side-by-Side Compare");
      return [...prev, tileId];
    });
  };

  const handleSearchFromHome = (query: string) => {
    setSearchCount((c) => c + 1);
    setFilters({ ...DEFAULT_FILTERS, search: query });
    setCurrentPage("explore");
    if (query) {
      logActivity("Catalogue Search", `User searched "${query}".`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectRoom = (room: RoomName) => {
    setFilters({ ...DEFAULT_FILTERS, room });
    setCurrentPage("explore");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectBrand = (brandName: string) => {
    setFilters({ ...DEFAULT_FILTERS, brand: brandName });
    setCurrentPage("explore");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleVisualizeTile = (tile: TileProduct) => {
    setDetailTile(null);
    setVisualizerTileId(tile.id);
    setCurrentPage("visualizer");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const comparedTiles = useMemo(
    () => products.filter((p) => compareIds.includes(p.id)),
    [products, compareIds]
  );

  const wishlistedTiles = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id)),
    [products, wishlistIds]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4EEE2] text-[#292827]">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        compareCount={comparedTiles.length}
        wishlistCount={wishlistedTiles.length}
        user={user}
        onLogout={() => {
          setUser(null);
          showToast("Signed out of session");
        }}
      />

      <main className="flex-1">
        {currentPage === "home" && (
          <HomePage
            products={products}
            rooms={rooms}
            brands={brands}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onNavigate={setCurrentPage}
            onSearch={handleSearchFromHome}
            onSelectRoom={handleSelectRoom}
            onSelectBrand={handleSelectBrand}
            onViewDetails={handleViewDetails}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {currentPage === "explore" && (
          <ExplorePage
            products={products}
            filters={filters}
            onFiltersChange={setFilters}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            recentlyViewedIds={recentlyViewedIds}
            onViewDetails={handleViewDetails}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {currentPage === "rooms" && (
          <RoomsPage
            rooms={rooms}
            products={products}
            wishlistIds={wishlistIds}
            compareIds={compareIds}
            onExploreRoomTiles={handleSelectRoom}
            onVisualizeRoomTile={handleVisualizeTile}
            onViewDetails={handleViewDetails}
            onToggleWishlist={handleToggleWishlist}
            onToggleCompare={handleToggleCompare}
          />
        )}

        {currentPage === "ai-discovery" && (
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
                Intelligent Surface Matching
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#292827] mt-1 [text-wrap:balance]">
                AI-Powered Tile Discovery & Visual Search
              </h1>
              <p className="text-sm sm:text-base text-[#292827]/75 mt-2.5 leading-relaxed">
                Articulate your architectural brief in natural language—or upload a reference room or stone photograph—to surface curated matches aligned in colour, veining, finish, and square-foot budget.
              </p>
            </div>

            <AIImageSearch
              products={products}
              wishlistIds={wishlistIds}
              compareIds={compareIds}
              onViewDetails={handleViewDetails}
              onToggleWishlist={handleToggleWishlist}
              onToggleCompare={handleToggleCompare}
              onRecordSearch={(detail) => {
                setSearchCount((c) => c + 1);
                logActivity("AI Discovery", detail);
              }}
              onRecordUpload={(record) => {
                setUploadedImages((prev) => [
                  {
                    ...record,
                    id: `up-${Date.now()}`,
                    uploadedAt: "Just now",
                  },
                  ...prev,
                ]);
              }}
            />
          </div>
        )}

        {currentPage === "visualizer" && (
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
                Perspective Surface Studio
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#292827] mt-1 [text-wrap:balance]">
                Virtual Room Surface Visualizer
              </h1>
              <p className="text-sm sm:text-base text-[#292827]/75 mt-2.5 leading-relaxed">
                Select a curated architectural room or upload your own space photograph. Replace floor or wall surfaces in true perspective with bold grout joints, preserved natural shadows, and live Before / After inspection.
              </p>
            </div>

            <VirtualVisualizer
              rooms={rooms}
              products={products}
              selectedTileId={visualizerTileId}
              onSelectTile={setVisualizerTileId}
              onRecordUpload={(record) => {
                setUploadedImages((prev) => [
                  {
                    ...record,
                    id: `up-${Date.now()}`,
                    uploadedAt: "Just now",
                  },
                  ...prev,
                ]);
                logActivity("Visualizer Upload", `Room photo "${record.name}" loaded.`);
              }}
            />
          </div>
        )}

        {currentPage === "compare" && (
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
                Architectural Specification Matrix
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#292827] mt-1 [text-wrap:balance]">
                Compare Surfaces Side by Side
              </h1>
              <p className="text-sm sm:text-base text-[#292827]/75 mt-2.5 leading-relaxed">
                Evaluate up to four shortlisted tiles concurrently across cost per square foot, body material, rectified dimensions, surface sheen, and room suitability—with variances highlighted automatically.
              </p>
            </div>

            <ComparisonTable
              selectedTiles={comparedTiles}
              allProducts={products}
              onRemove={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
              onClearAll={() => setCompareIds([])}
              onAddTile={(id) => handleToggleCompare(id)}
              onVisualize={handleVisualizeTile}
            />
          </div>
        )}

        {currentPage === "wishlist" && (
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8F8C83]">
                Personal Material Board
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#292827] mt-1">
                Saved Surface Wishlist ({wishlistedTiles.length})
              </h1>
              <p className="text-sm sm:text-base text-[#292827]/75 mt-2">
                Your curated shortlist of tiles ready for side-by-side comparison or room visualization.
              </p>
            </div>

            {wishlistedTiles.length === 0 ? (
              <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-12 text-center space-y-4">
                <Heart className="w-8 h-8 text-[#B69A63] mx-auto" />
                <h2 className="font-display text-2xl font-semibold text-[#292827]">
                  Your Wishlist is Empty
                </h2>
                <p className="text-sm text-[#8F8C83] max-w-md mx-auto">
                  Tap the heart icon on any tile card to save surfaces for your upcoming renovation.
                </p>
                <button
                  type="button"
                  onClick={() => setCurrentPage("explore")}
                  className="px-5 py-2.5 rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold cursor-pointer"
                >
                  Explore Tile Catalogue
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {wishlistedTiles.map((tile) => (
                  <ProductCard
                    key={tile.id}
                    tile={tile}
                    isWishlisted={true}
                    isCompared={compareIds.includes(tile.id)}
                    onViewDetails={handleViewDetails}
                    onToggleWishlist={handleToggleWishlist}
                    onToggleCompare={handleToggleCompare}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {currentPage === "admin" && (
          <AdminDashboardPage
            currentUser={user}
            onAdminLogin={(adminUser) => {
              setUser(adminUser);
              logActivity("Admin Sign-In", `${adminUser.fullName} unlocked Admin Console.`);
              showToast("Admin Console unlocked");
            }}
            products={products}
            brands={brands}
            rooms={rooms}
            activities={activities}
            uploadedImages={uploadedImages}
            totalUsers={userCount}
            totalSearches={searchCount}
            onAddProduct={(tile) => {
              setProducts((prev) => [tile, ...prev]);
              logActivity("Product Added", `Added ${tile.name} (${tile.brand}) at ₹${tile.price}/sq. ft.`);
              showToast(`Added ${tile.name} to catalogue`);
            }}
            onUpdateProduct={(tile) => {
              setProducts((prev) => prev.map((p) => (p.id === tile.id ? tile : p)));
              logActivity("Product Updated", `Updated ${tile.name} specifications.`);
              showToast(`Updated ${tile.name}`);
            }}
            onDeleteProduct={(id) => {
              const target = products.find((p) => p.id === id);
              setProducts((prev) => prev.filter((p) => p.id !== id));
              setWishlistIds((prev) => prev.filter((x) => x !== id));
              setCompareIds((prev) => prev.filter((x) => x !== id));
              if (target) {
                logActivity("Product Removed", `Deleted ${target.name} from catalogue.`);
                showToast(`Removed ${target.name}`);
              }
            }}
            onAddBrand={(brand) => {
              setBrands((prev) => [...prev, brand]);
              logActivity("Brand Added", `Onboarded ${brand.name}.`);
              showToast(`Added brand ${brand.name}`);
            }}
            onUpdateBrand={(brand) => {
              setBrands((prev) => prev.map((b) => (b.id === brand.id ? brand : b)));
              logActivity("Brand Updated", `Updated partner profile for ${brand.name}.`);
              showToast(`Updated ${brand.name}`);
            }}
            onDeleteBrand={(id) => {
              setBrands((prev) => prev.filter((b) => b.id !== id));
              showToast("Brand removed");
            }}
            onAddRoom={(room) => {
              setRooms((prev) => [...prev, room]);
              logActivity("Room Category Added", `Created room category "${room.name}".`);
              showToast(`Added room category ${room.name}`);
            }}
            onUpdateRoom={(room) => {
              setRooms((prev) => prev.map((r) => (r.id === room.id ? room : r)));
              logActivity("Room Category Updated", `Updated "${room.name}" configuration.`);
              showToast(`Updated ${room.name}`);
            }}
            onDeleteRoom={(id) => {
              const target = rooms.find((r) => r.id === id);
              setRooms((prev) => prev.filter((r) => r.id !== id));
              if (target) {
                logActivity("Room Category Deleted", `Removed custom category "${target.name}".`);
                showToast(`Removed ${target.name}`);
              }
            }}
          />
        )}

        {currentPage === "auth" && (
          <AuthPage
            currentUser={user}
            onAuthSuccess={(newUser) => {
              setUser(newUser);
              setUserCount((c) => c + 1);
              logActivity(
                newUser.role === "admin" ? "Admin Sign-In" : "User Sign-In",
                `${newUser.fullName} signed in.`
              );
              showToast(
                newUser.role === "admin"
                  ? "Admin access granted"
                  : `Welcome, ${newUser.fullName}`
              );
              setCurrentPage(newUser.role === "admin" ? "admin" : "home");
            }}
            onLogout={() => {
              setUser(null);
              showToast("Signed out");
            }}
            onGoToAdmin={() => setCurrentPage("admin")}
          />
        )}
      </main>

      <Footer onNavigate={setCurrentPage} onSelectRoom={handleSelectRoom} />

      <ProductDetailModal
        tile={detailTile}
        isWishlisted={detailTile ? wishlistIds.includes(detailTile.id) : false}
        isCompared={detailTile ? compareIds.includes(detailTile.id) : false}
        onClose={() => setDetailTile(null)}
        onToggleWishlist={handleToggleWishlist}
        onToggleCompare={handleToggleCompare}
        onVisualize={handleVisualizeTile}
      />

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#292827] text-[#F4EEE2] border border-[#B69A63]/50 px-4 py-3 rounded-xl shadow-lg text-xs font-medium"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
