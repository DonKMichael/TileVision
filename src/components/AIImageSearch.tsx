import React, { useState, useRef } from "react";
import { Sparkles, Upload, Image as ImageIcon, Search, AlertCircle, CheckCircle2 } from "lucide-react";
import { TileProduct, UploadedImageRecord } from "../types/tile";
import {
  ImageDiscoveryOutput,
  TextDiscoveryOutput,
  runDemoImageAnalysis,
  runDemoTextDiscovery,
} from "../utils/aiFallback";
import { ProductCard } from "./ProductCard";

interface AIImageSearchProps {
  products: TileProduct[];
  wishlistIds: string[];
  compareIds: string[];
  onViewDetails: (tile: TileProduct) => void;
  onToggleWishlist: (tileId: string) => void;
  onToggleCompare: (tileId: string) => void;
  onRecordSearch: (detail: string) => void;
  onRecordUpload: (record: Omit<UploadedImageRecord, "id" | "uploadedAt">) => void;
}

const EXAMPLE_TEXT_PROMPTS = [
  "Find beige marble tiles for a modern living room under ₹150 per sq. ft.",
  "Warm wood-look planks for a calm bedroom floor",
  "Anti-skid outdoor stone tiles for a rainy balcony under ₹110",
  "Sage or glossy mosaic tiles for a spa bathroom wall",
];

const SAMPLE_REFERENCE_IMAGES = [
  {
    label: "Warm Living Room Marble",
    src: "./src/assets/images/room_living_1797466645910.jpg",
  },
  {
    label: "Travertine Spa Bathroom",
    src: "./src/assets/images/room_bathroom_1797466645398.jpg",
  },
  {
    label: "Commercial Slate & Terrazzo",
    src: "./src/assets/images/room_commercial_1797466646414.jpg",
  },
];

export const AIImageSearch: React.FC<AIImageSearchProps> = ({
  products,
  wishlistIds,
  compareIds,
  onViewDetails,
  onToggleWishlist,
  onToggleCompare,
  onRecordSearch,
  onRecordUpload,
}) => {
  const [activeTab, setActiveTab] = useState<"text" | "image">("text");

  // Text search state
  const [textQuery, setTextQuery] = useState(
    "Find beige marble tiles for a modern living room under ₹150 per sq. ft."
  );
  const [textLoading, setTextLoading] = useState(false);
  const [textOutput, setTextOutput] = useState<TextDiscoveryOutput | null>(null);

  // Image search state
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [previewName, setPreviewName] = useState<string>("");
  const [imageLoading, setImageLoading] = useState(false);
  const [imageOutput, setImageOutput] = useState<ImageDiscoveryOutput | null>(null);
  const [uploadError, setUploadError] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleTextSearch = async (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const q = (overrideQuery ?? textQuery).trim();
    if (!q) return;

    setTextLoading(true);
    onRecordSearch(`Text AI search: "${q.slice(0, 60)}"`);

    try {
      const res = await fetch("/api/ai/discover-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: q,
          catalog: products.map((p) => ({
            id: p.id,
            name: p.name,
            brand: p.brand,
            category: p.category,
            material: p.material,
            size: p.size,
            finish: p.finish,
            color: p.color,
            price: p.price,
            application: p.application,
            rooms: p.rooms,
            advantages: p.advantages,
          })),
        }),
      });

      if (!res.ok) {
        throw new Error("AI endpoint unavailable");
      }

      const data = (await res.json()) as TextDiscoveryOutput;
      setTextOutput({ ...data, mode: "gemini" });
    } catch {
      const demo = runDemoTextDiscovery(q, products);
      setTextOutput(demo);
    } finally {
      setTextLoading(false);
    }
  };

  const loadFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setUploadError("Please select a valid JPG, PNG, or WebP image file.");
      return;
    }
    setUploadError("");
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      setPreviewUrl(dataUrl);
      setPreviewName(file.name);
      setImageOutput(null);
      onRecordUpload({
        name: file.name,
        source: "AI Image Search",
        dataUrl,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSelectSampleImage = async (sample: { label: string; src: string }) => {
    setUploadError("");
    setImageOutput(null);
    setPreviewName(sample.label);
    try {
      const response = await fetch(sample.src);
      const blob = await response.blob();
      const reader = new FileReader();
      reader.onload = () => {
        setPreviewUrl(String(reader.result || sample.src));
      };
      reader.readAsDataURL(blob);
    } catch {
      setPreviewUrl(sample.src);
    }
  };

  const handleAnalyseImage = async () => {
    if (!previewUrl) return;
    setImageLoading(true);
    onRecordSearch(`Image visual analysis: ${previewName || "Uploaded photo"}`);

    try {
      let base64 = "";
      let mimeType = "image/jpeg";

      if (previewUrl.startsWith("data:")) {
        const [header, data] = previewUrl.split(",");
        const mimeMatch = header.match(/data:(.*?);/);
        mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
        base64 = data || "";
      }

      if (!base64) {
        throw new Error("Could not encode image");
      }

      const res = await fetch("/api/ai/discover-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          catalog: products.map((p) => ({
            id: p.id,
            name: p.name,
            brand: p.brand,
            category: p.category,
            material: p.material,
            size: p.size,
            finish: p.finish,
            color: p.color,
            price: p.price,
            application: p.application,
            rooms: p.rooms,
            advantages: p.advantages,
          })),
        }),
      });

      if (!res.ok) {
        throw new Error("AI endpoint unavailable");
      }

      const data = (await res.json()) as ImageDiscoveryOutput;
      setImageOutput({ ...data, mode: "gemini" });
    } catch {
      const demo = await runDemoImageAnalysis(previewUrl, products);
      setImageOutput(demo);
    } finally {
      setImageLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Mode Switcher */}
      <div className="inline-flex p-1 bg-[#FAF6EE] border border-[#D8C9AE] rounded-xl">
        <button
          type="button"
          onClick={() => setActiveTab("text")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "text"
              ? "bg-[#292827] text-[#F4EEE2]"
              : "text-[#292827]/75 hover:text-[#292827]"
          }`}
        >
          <Search className="w-4 h-4 text-[#B69A63]" />
          <span>Text-Based AI Search</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("image")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
            activeTab === "image"
              ? "bg-[#292827] text-[#F4EEE2]"
              : "text-[#292827]/75 hover:text-[#292827]"
          }`}
        >
          <ImageIcon className="w-4 h-4 text-[#B69A63]" />
          <span>Image-Based AI Search</span>
        </button>
      </div>

      {/* A. TEXT-BASED DISCOVERY */}
      {activeTab === "text" && (
        <div className="space-y-8">
          <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#292827]">
                Describe Your Ideal Tile
              </h2>
              <p className="text-sm text-[#8F8C83]">
                Include colour, material, room application, finish, style, or price ceiling in natural language.
              </p>
            </div>

            <form onSubmit={(e) => handleTextSearch(e)} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={textQuery}
                onChange={(e) => setTextQuery(e.target.value)}
                placeholder="e.g. Find beige marble tiles for a modern living room under ₹150 per sq. ft."
                className="flex-1 rounded-xl border border-[#D8C9AE] bg-[#F4EEE2] px-4 py-3.5 text-sm sm:text-base text-[#292827] placeholder:text-[#8F8C83] focus:outline-none focus:border-[#B69A63]"
              />
              <button
                type="submit"
                disabled={textLoading}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#292827] text-[#F4EEE2] text-sm font-semibold hover:bg-[#3a3836] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#B69A63]" />
                <span>{textLoading ? "Analyzing Catalogue…" : "Find Matching Tiles"}</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-[#8F8C83]">Try prompts:</span>
              {EXAMPLE_TEXT_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => {
                    setTextQuery(prompt);
                    handleTextSearch(undefined, prompt);
                  }}
                  className="text-xs px-3 py-1.5 rounded-lg bg-[#F4EEE2] border border-[#D8C9AE] text-[#292827] hover:border-[#B69A63] transition-colors text-left cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          {textOutput && (
            <div className="space-y-6">
              {/* Analysis Header */}
              <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {textOutput.mode === "gemini" ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#6B7F64]" />
                        <span className="text-[#292827]">Gemini AI Semantic Discovery</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-[#B69A63]" />
                        <span className="text-[#292827]">{textOutput.notice}</span>
                      </>
                    )}
                  </div>
                  <span className="text-xs font-mono text-[#8F8C83] tabular-nums">
                    {textOutput.matches.length} curated matches
                  </span>
                </div>

                <p className="text-sm text-[#292827]/85 leading-relaxed">{textOutput.summary}</p>

                <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#8F8C83] pt-2 border-t border-[#D8C9AE]/60">
                  {textOutput.extractedCriteria.room && (
                    <span>
                      Room: <strong className="text-[#292827]">{textOutput.extractedCriteria.room}</strong>
                    </span>
                  )}
                  {textOutput.extractedCriteria.color && (
                    <span>
                      Tone: <strong className="text-[#292827]">{textOutput.extractedCriteria.color}</strong>
                    </span>
                  )}
                  {textOutput.extractedCriteria.material && (
                    <span>
                      Material: <strong className="text-[#292827]">{textOutput.extractedCriteria.material}</strong>
                    </span>
                  )}
                  {textOutput.extractedCriteria.maxPrice && (
                    <span>
                      Budget: <strong className="text-[#292827] font-mono">≤ ₹{textOutput.extractedCriteria.maxPrice}/sq. ft.</strong>
                    </span>
                  )}
                  {textOutput.extractedCriteria.style && (
                    <span>
                      Style: <strong className="text-[#292827]">{textOutput.extractedCriteria.style}</strong>
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {textOutput.matches.map((match) => {
                  const tile = products.find((p) => p.id === match.id);
                  if (!tile) return null;
                  return (
                    <ProductCard
                      key={tile.id}
                      tile={tile}
                      isWishlisted={wishlistIds.includes(tile.id)}
                      isCompared={compareIds.includes(tile.id)}
                      onViewDetails={onViewDetails}
                      onToggleWishlist={onToggleWishlist}
                      onToggleCompare={onToggleCompare}
                      reasonText={match.reason}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* B. IMAGE-BASED DISCOVERY */}
      {activeTab === "image" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Upload Panel */}
            <div className="lg:col-span-6 bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#292827]">
                  Upload Reference Photo
                </h2>
                <p className="text-sm text-[#8F8C83] mt-1">
                  Upload a tile swatch or interior room photo to match surface tones, veining, and material look.
                </p>
              </div>

              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) loadFile(file);
                }}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#D8C9AE] hover:border-[#B69A63] rounded-xl p-8 text-center bg-[#F4EEE2]/70 transition-colors cursor-pointer"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) loadFile(file);
                  }}
                />
                <Upload className="w-8 h-8 text-[#B69A63] mx-auto mb-3" />
                <p className="text-sm font-semibold text-[#292827]">
                  Click to upload or drag and drop an image
                </p>
                <p className="text-xs text-[#8F8C83] mt-1">Supports JPG, PNG, WebP up to 10 MB</p>
              </div>

              {uploadError && <p className="text-xs text-red-700 font-medium">{uploadError}</p>}

              <div className="space-y-2 pt-2">
                <p className="text-xs font-semibold text-[#8F8C83]">Or test with a sample interior photo:</p>
                <div className="grid grid-cols-3 gap-2.5">
                  {SAMPLE_REFERENCE_IMAGES.map((sample) => (
                    <button
                      key={sample.label}
                      type="button"
                      onClick={() => handleSelectSampleImage(sample)}
                      className="group text-left rounded-lg overflow-hidden border border-[#D8C9AE] hover:border-[#B69A63] transition-colors cursor-pointer"
                    >
                      <div className="aspect-[4/3] bg-[#D8C9AE]">
                        <img
                          src={sample.src}
                          alt={sample.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <p className="p-1.5 text-[11px] font-medium text-[#292827] truncate bg-[#F4EEE2]">
                        {sample.label}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Preview & Analyse Trigger */}
            <div className="lg:col-span-6 bg-[#FAF6EE] border border-[#D8C9AE] rounded-2xl p-6 flex flex-col justify-between space-y-4">
              <div>
                <h3 className="font-display text-2xl font-semibold text-[#292827]">Image Preview</h3>
                <p className="text-xs text-[#8F8C83] mt-1">
                  {previewName ? `Selected: ${previewName}` : "No image selected yet"}
                </p>
              </div>

              <div className="aspect-[16/10] rounded-xl overflow-hidden border border-[#D8C9AE] bg-[#F4EEE2] flex items-center justify-center">
                {previewUrl ? (
                  <img
                    src={previewUrl}
                    alt="Uploaded tile or room preview"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-6 text-[#8F8C83]">
                    <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-60" />
                    <p className="text-sm">Upload a photo or pick a sample reference to preview here.</p>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={!previewUrl || imageLoading}
                onClick={handleAnalyseImage}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#292827] text-[#F4EEE2] text-sm font-semibold hover:bg-[#3a3836] disabled:opacity-50 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#B69A63]" />
                <span>{imageLoading ? "Analysing Surface Features…" : "Analyse Image"}</span>
              </button>
            </div>
          </div>

          {imageOutput && (
            <div className="space-y-6">
              <div className="bg-[#FAF6EE] border border-[#D8C9AE] rounded-xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {imageOutput.mode === "gemini" ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#6B7F64]" />
                        <span className="text-[#292827]">Gemini AI Visual Surface Analysis</span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-[#B69A63]" />
                        <span className="text-[#292827]">{imageOutput.notice}</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#8F8C83]">Detected Palette:</span>
                    {imageOutput.detectedPalette.slice(0, 4).map((hex, i) => (
                      <span
                        key={`${hex}-${i}`}
                        title={hex}
                        className="w-5 h-5 rounded-full border border-[#D8C9AE]"
                        style={{ backgroundColor: hex.startsWith("#") ? hex : "#D8C9AE" }}
                      />
                    ))}
                  </div>
                </div>

                <p className="text-sm text-[#292827]/85 leading-relaxed">{imageOutput.visualSummary}</p>

                <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#8F8C83] pt-2 border-t border-[#D8C9AE]/60">
                  <span>
                    Detected Style: <strong className="text-[#292827]">{imageOutput.detectedStyle}</strong>
                  </span>
                  <span>
                    Material Cue: <strong className="text-[#292827]">{imageOutput.detectedMaterial}</strong>
                  </span>
                  <span>
                    Finish Cue: <strong className="text-[#292827]">{imageOutput.detectedFinish}</strong>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {imageOutput.matches.map((match) => {
                  const tile = products.find((p) => p.id === match.id);
                  if (!tile) return null;
                  return (
                    <ProductCard
                      key={tile.id}
                      tile={tile}
                      isWishlisted={wishlistIds.includes(tile.id)}
                      isCompared={compareIds.includes(tile.id)}
                      onViewDetails={onViewDetails}
                      onToggleWishlist={onToggleWishlist}
                      onToggleCompare={onToggleCompare}
                      reasonText={match.reason}
                      similarityScore={match.similarity}
                    />
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
