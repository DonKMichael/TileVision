import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Upload,
  RotateCcw,
  Download,
  SlidersHorizontal,
  Sparkles,
  Move,
  Columns2,
  Eye,
  MoveHorizontal,
} from "lucide-react";
import { QuadPoint, RoomCategoryInfo, TileProduct, UploadedImageRecord } from "../types/tile";
import { getTileTextureDataUrl } from "../utils/tileTexture";

interface VirtualVisualizerProps {
  rooms: RoomCategoryInfo[];
  products: TileProduct[];
  selectedTileId: string;
  onSelectTile: (tileId: string) => void;
  onRecordUpload: (record: Omit<UploadedImageRecord, "id" | "uploadedAt">) => void;
}

type SurfaceMode = "floor" | "wall";
type CompareMode = "split" | "after" | "before";

function computeHomography(quad: [QuadPoint, QuadPoint, QuadPoint, QuadPoint]) {
  const [p0, p1, p2, p3] = quad;
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const sx = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const sy = p0.y - p1.y + p2.y - p3.y;

  const denom = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(denom) < 1e-8) {
    return null;
  }

  const g = (sx * dy2 - dx2 * sy) / denom;
  const h = (dx1 * sy - sx * dy1) / denom;
  const a = p1.x - p0.x + g * p1.x;
  const b = p3.x - p0.x + h * p3.x;
  const c = p0.x;
  const d = p1.y - p0.y + g * p1.y;
  const e = p3.y - p0.y + h * p3.y;
  const f = p0.y;

  return { a, b, c, d, e, f, g, h };
}

function projectPoint(
  H: NonNullable<ReturnType<typeof computeHomography>>,
  u: number,
  v: number
): QuadPoint {
  const w = H.g * u + H.h * v + 1;
  return {
    x: (H.a * u + H.b * v + H.c) / w,
    y: (H.d * u + H.e * v + H.f) / w,
  };
}

function drawTexturedTriangle(
  ctx: CanvasRenderingContext2D,
  src: HTMLCanvasElement,
  sx0: number,
  sy0: number,
  sx1: number,
  sy1: number,
  sx2: number,
  sy2: number,
  dx0: number,
  dy0: number,
  dx1: number,
  dy1: number,
  dx2: number,
  dy2: number
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(dx0, dy0);
  ctx.lineTo(dx1, dy1);
  ctx.lineTo(dx2, dy2);
  ctx.closePath();
  ctx.clip();

  const denom = sx0 * (sy1 - sy2) - sy0 * (sx1 - sx2) + (sx1 * sy2 - sx2 * sy1);
  if (Math.abs(denom) < 1e-6) {
    ctx.restore();
    return;
  }

  const m11 = -(sy0 * (dx2 - dx1) - sy1 * dx2 + sy2 * dx1 + (sy1 - sy2) * dx0) / denom;
  const m12 = (sy0 * (dy2 - dy1) - sy1 * dy2 + sy2 * dy1 + (sy1 - sy2) * dy0) / denom;
  const m21 = (sx0 * (dx2 - dx1) - sx1 * dx2 + sx2 * dx1 + (sx1 - sx2) * dx0) / denom;
  const m22 = -(sx0 * (dy2 - dy1) - sx1 * dy2 + sx2 * dy1 + (sx1 - sx2) * dy0) / denom;
  const m31 =
    (sx0 * (sy2 * dx1 - sy1 * dx2) +
      sy0 * (sx1 * dx2 - sx2 * dx1) +
      (sx2 * sy1 - sx1 * sy2) * dx0) /
    denom;
  const m32 =
    (sx0 * (sy2 * dy1 - sy1 * dy2) +
      sy0 * (sx1 * dy2 - sx2 * dy1) +
      (sx2 * sy1 - sx1 * sy2) * dy0) /
    denom;

  ctx.transform(m11, m12, m21, m22, m31, m32);
  ctx.drawImage(src, 0, 0);
  ctx.restore();
}

function buildNormalizedShadowMap(
  roomImg: HTMLImageElement,
  quad: [QuadPoint, QuadPoint, QuadPoint, QuadPoint]
): HTMLCanvasElement {
  const sw = 76;
  const sh = 50;
  const shadeCanvas = document.createElement("canvas");
  shadeCanvas.width = sw;
  shadeCanvas.height = sh;
  const sCtx = shadeCanvas.getContext("2d");
  if (!sCtx) return shadeCanvas;

  // Low-pass downsample erases sharp original grout lines & fine floor veins while keeping broad shadows & sunlight
  sCtx.drawImage(roomImg, 0, 0, sw, sh);
  const imgData = sCtx.getImageData(0, 0, sw, sh);
  const data = imgData.data;

  const xs = quad.map((p) => p.x);
  const ys = quad.map((p) => p.y);
  const minX = Math.max(0, Math.floor(Math.min(...xs) * sw));
  const maxX = Math.min(sw - 1, Math.ceil(Math.max(...xs) * sw));
  const minY = Math.max(0, Math.floor(Math.min(...ys) * sh));
  const maxY = Math.min(sh - 1, Math.ceil(Math.max(...ys) * sh));

  let lumSum = 0;
  let lumCount = 0;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const idx = (y * sw + x) * 4;
      const lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
      lumSum += lum;
      lumCount += 1;
    }
  }
  const meanLum = lumCount > 0 ? Math.max(40, lumSum / lumCount) : 160;

  for (let i = 0; i < data.length; i += 4) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const ratio = Math.min(1.22, Math.max(0.58, lum / meanLum));
    const shaded = Math.min(255, Math.max(125, Math.round(225 * ratio)));
    data[i] = shaded;
    data[i + 1] = shaded;
    data[i + 2] = shaded;
    data[i + 3] = 255;
  }

  sCtx.putImageData(imgData, 0, 0);
  return shadeCanvas;
}

const GROUT_COLORS = [
  { name: "Warm Cream", hex: "#EDE6D8" },
  { name: "Sand Beige", hex: "#C8B89C" },
  { name: "Stone Grey", hex: "#76736B" },
  { name: "Charcoal", hex: "#2E2D2A" },
];

export const VirtualVisualizer: React.FC<VirtualVisualizerProps> = ({
  rooms,
  products,
  selectedTileId,
  onSelectTile,
  onRecordUpload,
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(rooms[2]?.id || rooms[0].id);
  const [customRoomUrl, setCustomRoomUrl] = useState<string>("");
  const [surface, setSurface] = useState<SurfaceMode>("floor");
  const [compareMode, setCompareMode] = useState<CompareMode>("split");
  const [splitPercent, setSplitPercent] = useState<number>(52);
  const [tileRepeat, setTileRepeat] = useState<number>(5);
  const [groutWidth, setGroutWidth] = useState<number>(3);
  const [groutHex, setGroutHex] = useState<string>("#76736B");
  const [shadowDepth, setShadowDepth] = useState<number>(0.78);
  const [showCornerPins, setShowCornerPins] = useState<boolean>(true);
  const [tileSearch, setTileSearch] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [adviceText, setAdviceText] = useState<string>("");
  const [adviceLoading, setAdviceLoading] = useState<boolean>(false);

  const activeRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) || rooms[0],
    [rooms, selectedRoomId]
  );

  const [quad, setQuad] = useState<[QuadPoint, QuadPoint, QuadPoint, QuadPoint]>(
    activeRoom.floorQuad
  );
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [draggingDivider, setDraggingDivider] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedTile = useMemo(
    () => products.find((p) => p.id === selectedTileId) || products[0],
    [products, selectedTileId]
  );

  const filteredTiles = useMemo(() => {
    return products.filter((t) => {
      const matchesCat = categoryFilter === "All" || t.category === categoryFilter;
      const matchesQuery =
        !tileSearch.trim() ||
        `${t.name} ${t.brand} ${t.category} ${t.color}`
          .toLowerCase()
          .includes(tileSearch.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [products, categoryFilter, tileSearch]);

  useEffect(() => {
    if (!customRoomUrl) {
      setQuad(surface === "floor" ? activeRoom.floorQuad : activeRoom.wallQuad);
    } else {
      setQuad(
        surface === "floor"
          ? [
              { x: 0.14, y: 0.65 },
              { x: 0.86, y: 0.65 },
              { x: 0.99, y: 0.99 },
              { x: 0.01, y: 0.99 },
            ]
          : [
              { x: 0.18, y: 0.14 },
              { x: 0.82, y: 0.14 },
              { x: 0.82, y: 0.62 },
              { x: 0.18, y: 0.62 },
            ]
      );
    }
    setAdviceText("");
  }, [activeRoom, surface, customRoomUrl]);

  const roomImageSrc = customRoomUrl || activeRoom.image;
  const tileTextureUrl = useMemo(() => getTileTextureDataUrl(selectedTile), [selectedTile]);

  const drawComposite = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const roomImg = new Image();
    roomImg.crossOrigin = "anonymous";
    const tileImg = new Image();
    tileImg.crossOrigin = "anonymous";

    let loaded = 0;
    const onBothLoaded = () => {
      loaded += 1;
      if (loaded < 2) return;

      const W = 960;
      const H = Math.round((roomImg.height / roomImg.width) * W) || 640;
      canvas.width = W;
      canvas.height = H;

      // 1. Original room photograph
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(roomImg, 0, 0, W, H);

      if (compareMode === "before") {
        return;
      }

      // 2. Opaque tiled pattern with bold grout bed and subtle slab bevel depth
      const patSize = 640;
      const patCanvas = document.createElement("canvas");
      patCanvas.width = patSize;
      patCanvas.height = patSize;
      const pCtx = patCanvas.getContext("2d");
      if (!pCtx) return;

      pCtx.fillStyle = groutHex;
      pCtx.fillRect(0, 0, patSize, patSize);

      const cols = tileRepeat;
      const rows = selectedTile.category === "Wood" ? tileRepeat * 2 : tileRepeat;
      const cellW = patSize / cols;
      const cellH = patSize / rows;
      const seam = Math.max(1, groutWidth);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const offset = selectedTile.category === "Wood" && r % 2 === 1 ? cellW * 0.35 : 0;
          const x = c * cellW + offset;
          const y = r * cellH;
          const drawTileCell = (tx: number, ty: number) => {
            const innerW = Math.max(4, cellW - seam);
            const innerH = Math.max(4, cellH - seam);
            pCtx.drawImage(tileImg, tx + seam * 0.5, ty + seam * 0.5, innerW, innerH);
            // Subtle bevel highlight & shadow so individual tiles read crisply
            pCtx.strokeStyle = "rgba(255,255,255,0.2)";
            pCtx.lineWidth = 1.2;
            pCtx.strokeRect(tx + seam * 0.5 + 0.5, ty + seam * 0.5 + 0.5, innerW - 1, innerH - 1);
            pCtx.strokeStyle = "rgba(25,24,22,0.22)";
            pCtx.lineWidth = 1;
            pCtx.strokeRect(tx + seam * 0.5, ty + seam * 0.5, innerW, innerH);
          };

          drawTileCell(x, y);
          if (offset > 0 && c === cols - 1) {
            drawTileCell(offset - cellW, y);
          }
        }
      }

      // 3. Project opaque tiled pattern into perspective quadrangle
      const overlayCanvas = document.createElement("canvas");
      overlayCanvas.width = W;
      overlayCanvas.height = H;
      const oCtx = overlayCanvas.getContext("2d");
      if (!oCtx) return;

      const absQuad: [QuadPoint, QuadPoint, QuadPoint, QuadPoint] = [
        { x: quad[0].x * W, y: quad[0].y * H },
        { x: quad[1].x * W, y: quad[1].y * H },
        { x: quad[2].x * W, y: quad[2].y * H },
        { x: quad[3].x * W, y: quad[3].y * H },
      ];

      const homography = computeHomography(absQuad);
      if (!homography) return;

      const sub = 14;
      for (let r = 0; r < sub; r++) {
        for (let c = 0; c < sub; c++) {
          const u0 = c / sub;
          const v0 = r / sub;
          const u1 = (c + 1) / sub;
          const v1 = (r + 1) / sub;

          const p00 = projectPoint(homography, u0, v0);
          const p10 = projectPoint(homography, u1, v0);
          const p11 = projectPoint(homography, u1, v1);
          const p01 = projectPoint(homography, u0, v1);

          const sx0 = u0 * patSize;
          const sy0 = v0 * patSize;
          const sx1 = u1 * patSize;
          const sy1 = v1 * patSize;

          drawTexturedTriangle(
            oCtx,
            patCanvas,
            sx0,
            sy0,
            sx1,
            sy0,
            sx1,
            sy1,
            p00.x,
            p00.y,
            p10.x,
            p10.y,
            p11.x,
            p11.y
          );
          drawTexturedTriangle(
            oCtx,
            patCanvas,
            sx0,
            sy0,
            sx1,
            sy1,
            sx0,
            sy1,
            p00.x,
            p00.y,
            p11.x,
            p11.y,
            p01.x,
            p01.y
          );
        }
      }

      // 4. Full opaque surface replacement + smoothed normalized room shadows
      const shadeCanvas = buildNormalizedShadowMap(roomImg, quad);
      const clipX = compareMode === "split" ? (splitPercent / 100) * W : W;

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, clipX, H);
      ctx.clip();

      // Clip to the perspective quadrangle
      ctx.beginPath();
      ctx.moveTo(absQuad[0].x, absQuad[0].y);
      ctx.lineTo(absQuad[1].x, absQuad[1].y);
      ctx.lineTo(absQuad[2].x, absQuad[2].y);
      ctx.lineTo(absQuad[3].x, absQuad[3].y);
      ctx.closePath();
      ctx.clip();

      // 100% opaque surface replacement so old floor pattern never bleeds through
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(overlayCanvas, 0, 0);

      // Apply low-pass normalized shadow & sunlight map
      if (shadowDepth > 0.02) {
        ctx.imageSmoothingEnabled = true;
        ctx.globalCompositeOperation = "multiply";
        ctx.globalAlpha = shadowDepth;
        ctx.drawImage(shadeCanvas, 0, 0, W, H);
      }

      ctx.restore();
    };

    roomImg.onload = onBothLoaded;
    tileImg.onload = onBothLoaded;
    roomImg.src = roomImageSrc;
    tileImg.src = tileTextureUrl;
  }, [
    roomImageSrc,
    tileTextureUrl,
    quad,
    tileRepeat,
    groutWidth,
    groutHex,
    shadowDepth,
    compareMode,
    splitPercent,
    selectedTile.category,
  ]);

  useEffect(() => {
    drawComposite();
  }, [drawComposite]);

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const xNorm = Math.min(0.99, Math.max(0.01, (e.clientX - rect.left) / rect.width));
    const yNorm = Math.min(0.99, Math.max(0.01, (e.clientY - rect.top) / rect.height));

    if (draggingDivider) {
      setSplitPercent(Math.round(Math.min(95, Math.max(5, xNorm * 100))));
      return;
    }

    if (draggingIndex !== null) {
      setQuad((prev) => {
        const next = [...prev] as [QuadPoint, QuadPoint, QuadPoint, QuadPoint];
        next[draggingIndex] = { x: xNorm, y: yNorm };
        return next;
      });
    }
  };

  const handleRoomUpload = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result || "");
      setCustomRoomUrl(url);
      setShowCornerPins(true);
      onRecordUpload({
        name: file.name,
        source: "Virtual Visualizer",
        dataUrl: url,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `TileVision-${selectedTile.name.replace(/\s+/g, "-")}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handleReset = () => {
    setCustomRoomUrl("");
    setSurface("floor");
    setTileRepeat(5);
    setGroutWidth(3);
    setGroutHex("#76736B");
    setShadowDepth(0.78);
    setCompareMode("split");
    setSplitPercent(52);
    setQuad(activeRoom.floorQuad);
  };

  const handleGetAdvice = async () => {
    setAdviceLoading(true);
    try {
      const res = await fetch("/api/ai/room-advice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomName: customRoomUrl ? "Uploaded Custom Room" : activeRoom.name,
          surface,
          tileName: selectedTile.name,
          tileBrand: selectedTile.brand,
          tileCategory: selectedTile.category,
          tileFinish: selectedTile.finish,
          tileColor: selectedTile.color,
        }),
      });
      if (!res.ok) throw new Error("AI advice unavailable");
      const data = (await res.json()) as { advice: string };
      setAdviceText(data.advice);
    } catch {
      setAdviceText(
        `Demo Architect Note: Pair ${selectedTile.name} (${selectedTile.finish.toLowerCase()}) with a 2–3mm contrasting grout joint and warm 3000K architectural lighting to highlight the ${selectedTile.category.toLowerCase()} surface depth.`
      );
    } finally {
      setAdviceLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Room & Action Bar */}
      <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {rooms.map((r) => {
            const active = !customRoomUrl && r.id === selectedRoomId;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setCustomRoomUrl("");
                  setSelectedRoomId(r.id);
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? "bg-[#292827] text-[#F4EEE2]"
                    : "bg-[#F4EEE2] text-[#292827] border border-[#D8C9AE] hover:border-[#B69A63]"
                }`}
              >
                {r.name}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleRoomUpload(f);
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#B69A63] bg-[#F4EEE2] text-xs font-semibold text-[#292827] hover:bg-[#D8C9AE]/40 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#B69A63]" />
            <span>Upload Room Photo</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D8C9AE] text-xs font-medium text-[#292827] hover:bg-[#F4EEE2] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#292827] text-[#F4EEE2] text-xs font-semibold hover:bg-[#3a3836] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-[#B69A63]" />
            <span>Download Preview</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left/Center Viewport Canvas */}
        <div className="xl:col-span-8 space-y-4">
          <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-3 sm:p-4 space-y-3">
            {/* Viewport Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#D8C9AE]/60">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-[#8F8C83]">Target Surface:</span>
                {(["floor", "wall"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSurface(mode)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                      surface === mode
                        ? "bg-[#292827] text-[#F4EEE2]"
                        : "bg-[#F4EEE2] text-[#292827] border border-[#D8C9AE]"
                    }`}
                  >
                    {mode === "floor" ? "Floor Plane" : "Wall / Backsplash"}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowCornerPins((v) => !v)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    showCornerPins
                      ? "bg-[#B69A63]/20 border-[#B69A63] text-[#292827]"
                      : "bg-[#F4EEE2] border-[#D8C9AE] text-[#8F8C83]"
                  }`}
                >
                  <Move className="w-3.5 h-3.5" />
                  <span>{showCornerPins ? "Corner Pins On" : "Corner Pins Off"}</span>
                </button>

                <div className="inline-flex rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] p-0.5">
                  {(
                    [
                      { id: "split", label: "Before / After", icon: Columns2 },
                      { id: "after", label: "After", icon: Eye },
                      { id: "before", label: "Original", icon: Eye },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setCompareMode(m.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        compareMode === m.id
                          ? "bg-[#292827] text-[#F4EEE2]"
                          : "text-[#292827]/75 hover:text-[#292827]"
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive Canvas Viewport */}
            <div
              ref={containerRef}
              onPointerMove={handlePointerMove}
              onPointerUp={() => {
                setDraggingIndex(null);
                setDraggingDivider(false);
              }}
              onPointerLeave={() => {
                setDraggingIndex(null);
                setDraggingDivider(false);
              }}
              className="relative w-full rounded-xl overflow-hidden bg-[#292827] select-none touch-none"
            >
              <canvas ref={canvasRef} className="w-full h-auto block" />

              {/* Direct-Drag Before / After Divider Line & Handle */}
              {compareMode === "split" && (
                <div
                  style={{ left: `${splitPercent}%` }}
                  className="absolute inset-y-0 w-0.5 bg-[#FAF6EE] shadow-md z-10"
                >
                  <div className="absolute top-3 -translate-x-1/2 flex items-center gap-2 whitespace-nowrap pointer-events-none">
                    <span className="px-2.5 py-1 rounded bg-[#292827]/90 text-[#F4EEE2] text-[10px] font-semibold border border-[#B69A63]/40">
                      After · {selectedTile.name}
                    </span>
                    <span className="px-2.5 py-1 rounded bg-[#FAF6EE]/95 text-[#292827] text-[10px] font-semibold border border-[#D8C9AE]">
                      Before · Original
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label="Drag Before and After split comparison"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
                      setDraggingDivider(true);
                    }}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-[#292827] border-2 border-[#FAF6EE] text-[#B69A63] shadow-lg flex items-center justify-center cursor-ew-resize hover:scale-105 transition-transform"
                  >
                    <MoveHorizontal className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Draggable Perspective Corner Handles */}
              {showCornerPins && compareMode !== "before" && (
                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                  <polygon
                    points={quad.map((p) => `${p.x * 100}%,${p.y * 100}%`).join(" ")}
                    fill="none"
                    stroke="#B69A63"
                    strokeWidth="1.5"
                    strokeDasharray="5 4"
                  />
                </svg>
              )}

              {showCornerPins &&
                compareMode !== "before" &&
                quad.map((pt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Adjust perspective corner ${idx + 1}`}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
                      setDraggingIndex(idx);
                    }}
                    style={{ left: `${pt.x * 100}%`, top: `${pt.y * 100}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 sm:w-6 sm:h-6 rounded-full bg-[#B69A63] border-2 border-[#FAF6EE] shadow-md cursor-grab active:cursor-grabbing flex items-center justify-center text-[11px] sm:text-[10px] font-bold text-[#292827] z-20"
                  >
                    {idx + 1}
                  </button>
                ))}
            </div>

            {/* Split Slider & Surface Fine-Tuning */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
              {compareMode === "split" && (
                <div>
                  <div className="flex justify-between text-xs font-medium text-[#292827] mb-1">
                    <span>Before / After Split</span>
                    <span className="font-mono tabular-nums">{splitPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={splitPercent}
                    onChange={(e) => setSplitPercent(Number(e.target.value))}
                    className="w-full accent-[#B69A63]"
                  />
                </div>
              )}

              <div>
                <div className="flex justify-between text-xs font-medium text-[#292827] mb-1">
                  <span>Tile Scale</span>
                  <span className="font-mono tabular-nums">
                    {tileRepeat}×{tileRepeat}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={9}
                  value={tileRepeat}
                  onChange={(e) => setTileRepeat(Number(e.target.value))}
                  className="w-full accent-[#B69A63]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-[#292827] mb-1">
                  <span>Room Shadows</span>
                  <span className="font-mono tabular-nums">{Math.round(shadowDepth * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(shadowDepth * 100)}
                  onChange={(e) => setShadowDepth(Number(e.target.value) / 100)}
                  className="w-full accent-[#B69A63]"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-[#292827] mb-1">
                  <span>Grout Width & Tone</span>
                  <span className="font-mono tabular-nums">{groutWidth}px</span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={1}
                    max={8}
                    value={groutWidth}
                    onChange={(e) => setGroutWidth(Number(e.target.value))}
                    className="flex-1 accent-[#B69A63]"
                  />
                  <div className="flex items-center gap-1">
                    {GROUT_COLORS.map((g) => (
                      <button
                        key={g.name}
                        type="button"
                        title={g.name}
                        onClick={() => setGroutHex(g.hex)}
                        className={`w-4 h-4 rounded-full border ${
                          groutHex === g.hex ? "border-[#292827] scale-110" : "border-[#D8C9AE]"
                        }`}
                        style={{ backgroundColor: g.hex }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#D8C9AE]/60 text-xs text-[#8F8C83]">
              <p className="flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#B69A63]" />
                <span>
                  Interactive Surface Replacement Preview — drag the split grip to compare Original vs. Tiled, or drag pins 1–4 to fit custom rooms.
                </span>
              </p>

              <button
                type="button"
                onClick={handleGetAdvice}
                disabled={adviceLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F4EEE2] border border-[#D8C9AE] text-xs font-semibold text-[#292827] hover:border-[#B69A63] transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#B69A63]" />
                <span>{adviceLoading ? "Loading Tip…" : "Get Architect Styling Tip"}</span>
              </button>
            </div>

            {adviceText && (
              <div className="bg-[#F4EEE2] border border-[#B69A63]/50 rounded-xl p-4 text-xs sm:text-sm text-[#292827] leading-relaxed">
                {adviceText}
              </div>
            )}
          </div>
        </div>

        {/* Right Tile Selection Panel */}
        <div className="xl:col-span-4 bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-5 space-y-4">
          <div className="pb-3 border-b border-[#D8C9AE]/70">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#8F8C83]">
              Active Surface Selection
            </p>
            <div className="mt-2 flex items-center gap-3">
              <img
                src={tileTextureUrl}
                alt={selectedTile.name}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-lg object-cover border border-[#D8C9AE] shrink-0"
              />
              <div className="min-w-0">
                <h3 className="font-display text-xl font-semibold text-[#292827] truncate">
                  {selectedTile.name}
                </h3>
                <p className="text-xs text-[#8F8C83] truncate">
                  {selectedTile.brand} · {selectedTile.size} · ₹{selectedTile.price}/sq. ft.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            <input
              type="text"
              value={tileSearch}
              onChange={(e) => setTileSearch(e.target.value)}
              placeholder="Filter tiles by name, colour, or look…"
              className="w-full rounded-lg border border-[#D8C9AE] bg-[#F4EEE2] px-3 py-2 text-xs text-[#292827] focus:outline-none focus:border-[#B69A63]"
            />

            <div className="flex flex-wrap gap-1.5">
              {["All", "Marble", "Stone", "Wood", "Terrazzo", "Concrete", "Mosaic", "Decorative"].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      categoryFilter === cat
                        ? "bg-[#292827] text-[#F4EEE2]"
                        : "bg-[#F4EEE2] text-[#292827] border border-[#D8C9AE]"
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="max-h-[340px] xl:max-h-[480px] overflow-y-auto pr-1 space-y-2">
            {filteredTiles.map((tile) => {
              const active = tile.id === selectedTile.id;
              const thumb = getTileTextureDataUrl(tile);
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => onSelectTile(tile.id)}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-3 transition-colors cursor-pointer ${
                    active
                      ? "bg-[#292827] text-[#F4EEE2] border-[#292827]"
                      : "bg-[#F4EEE2]/70 text-[#292827] border-[#D8C9AE]/80 hover:border-[#B69A63]"
                  }`}
                >
                  <img
                    src={thumb}
                    alt={tile.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[#D8C9AE]/40"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold truncate">{tile.name}</p>
                    <p
                      className={`text-[11px] truncate ${
                        active ? "text-[#D8C9AE]" : "text-[#8F8C83]"
                      }`}
                    >
                      {tile.brand} · {tile.finish} · {tile.size}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono font-semibold tabular-nums shrink-0 ${
                      active ? "text-[#B69A63]" : "text-[#292827]"
                    }`}
                  >
                    ₹{tile.price}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
