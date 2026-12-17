import { TileProduct } from "../types/tile";

export interface TextMatchResult {
  id: string;
  relevanceScore: number;
  reason: string;
}

export interface TextDiscoveryOutput {
  mode: "gemini" | "demo";
  summary: string;
  extractedCriteria: {
    color?: string;
    material?: string;
    maxPrice?: number;
    room?: string;
    style?: string;
  };
  matches: TextMatchResult[];
  notice?: string;
}

export interface ImageMatchResult {
  id: string;
  similarity: number;
  reason: string;
}

export interface ImageDiscoveryOutput {
  mode: "gemini" | "demo";
  detectedStyle: string;
  detectedPalette: string[];
  detectedMaterial: string;
  detectedFinish: string;
  visualSummary: string;
  matches: ImageMatchResult[];
  notice?: string;
}

export function runDemoTextDiscovery(query: string, products: TileProduct[]): TextDiscoveryOutput {
  const lower = query.toLowerCase();
  const priceMatch = lower.match(/(?:under|below|less than|max|₹|rs\.?)\s*(\d{2,4})/);
  const maxPrice = priceMatch ? Number(priceMatch[1]) : undefined;

  const roomKeywords: Array<[string, string]> = [
    ["living", "Living Room"],
    ["lounge", "Living Room"],
    ["kitchen", "Kitchen"],
    ["backsplash", "Kitchen"],
    ["bath", "Bathroom"],
    ["shower", "Bathroom"],
    ["bed", "Bedroom"],
    ["outdoor", "Outdoor & Balcony"],
    ["balcony", "Outdoor & Balcony"],
    ["patio", "Outdoor & Balcony"],
    ["terrace", "Outdoor & Balcony"],
    ["commercial", "Commercial Spaces"],
    ["office", "Commercial Spaces"],
    ["lobby", "Commercial Spaces"],
  ];
  const matchedRoom = roomKeywords.find(([kw]) => lower.includes(kw))?.[1];

  const colorKeywords = ["beige", "cream", "white", "grey", "gray", "charcoal", "black", "oak", "walnut", "wood", "sage", "green", "blue", "terracotta"];
  const matchedColor = colorKeywords.find((c) => lower.includes(c));

  const materialKeywords = ["marble", "stone", "travertine", "limestone", "wood", "terrazzo", "concrete", "cement", "mosaic", "porcelain", "ceramic", "vitrified"];
  const matchedMaterial = materialKeywords.find((m) => lower.includes(m));

  const finishKeywords = ["glossy", "matt", "matte", "satin", "polished", "honed", "anti-skid", "antiskid", "textured"];
  const matchedFinish = finishKeywords.find((f) => lower.includes(f));

  const scored = products
    .map((p) => {
      let score = 40;
      const reasons: string[] = [];

      if (maxPrice !== undefined) {
        if (p.price <= maxPrice) {
          score += 20;
          reasons.push(`priced within ₹${maxPrice}/sq. ft. budget (₹${p.price})`);
        } else {
          score -= 25;
        }
      }

      if (matchedRoom && p.rooms.includes(matchedRoom as TileProduct["rooms"][number])) {
        score += 22;
        reasons.push(`engineered for ${matchedRoom.toLowerCase()} installations`);
      }

      const hay = `${p.name} ${p.category} ${p.material} ${p.color} ${p.finish} ${p.description}`.toLowerCase();
      if (matchedColor && hay.includes(matchedColor === "gray" ? "grey" : matchedColor)) {
        score += 18;
        reasons.push(`matches your ${matchedColor} palette preference`);
      }

      if (matchedMaterial && hay.includes(matchedMaterial)) {
        score += 22;
        reasons.push(`features ${p.category.toLowerCase()}-look ${p.material.toLowerCase()} body`);
      }

      if (matchedFinish && hay.includes(matchedFinish === "matte" ? "matt" : matchedFinish)) {
        score += 15;
        reasons.push(`${p.finish.toLowerCase()} surface finish`);
      }

      const words = lower.split(/\s+/).filter((w) => w.length > 3);
      for (const w of words) {
        if (hay.includes(w)) {
          score += 5;
        }
      }

      return {
        product: p,
        score: Math.min(97, Math.max(45, score)),
        reason:
          reasons.length > 0
            ? `Selected because it is ${reasons.join(" and ")}.`
            : `Strong overall fit with ${p.finish.toLowerCase()} ${p.category.toLowerCase()} character at ₹${p.price}/sq. ft.`,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  return {
    mode: "demo",
    summary: `Demo keyword analysis scanned ${products.length} tiles${matchedRoom ? ` for ${matchedRoom}` : ""}${maxPrice ? ` under ₹${maxPrice}/sq. ft.` : ""}.`,
    extractedCriteria: {
      color: matchedColor,
      material: matchedMaterial,
      maxPrice,
      room: matchedRoom,
      style: matchedFinish,
    },
    matches: scored.map((s) => ({
      id: s.product.id,
      relevanceScore: s.score,
      reason: s.reason,
    })),
    notice: "Demo Mode: Using local catalogue keyword matching (Gemini AI endpoint unavailable).",
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export async function runDemoImageAnalysis(
  imageDataUrl: string,
  products: TileProduct[]
): Promise<ImageDiscoveryOutput> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      const size = 48;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(fallbackColorResult(products));
        return;
      }

      ctx.drawImage(img, 0, 0, size, size);
      const { data } = ctx.getImageData(0, 0, size, size);
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      let variance = 0;
      const count = data.length / 4;

      for (let i = 0; i < data.length; i += 4) {
        rSum += data[i];
        gSum += data[i + 1];
        bSum += data[i + 2];
      }

      const avgR = Math.round(rSum / count);
      const avgG = Math.round(gSum / count);
      const avgB = Math.round(bSum / count);

      for (let i = 0; i < data.length; i += 4) {
        variance += Math.abs(data[i] - avgR) + Math.abs(data[i + 1] - avgG) + Math.abs(data[i + 2] - avgB);
      }
      const avgContrast = variance / count;

      const avgHex = `#${((1 << 24) + (avgR << 16) + (avgG << 8) + avgB).toString(16).slice(1).toUpperCase()}`;
      const brightness = (avgR + avgG + avgB) / 3;
      const warmth = avgR - avgB;

      const detectedTone =
        brightness < 90
          ? "Deep Charcoal / Slate"
          : warmth > 24
          ? "Warm Sand / Honey Cream"
          : warmth > 8
          ? "Warm Limestone / Ivory"
          : "Cool Stone Grey";

      const detectedMaterial =
        avgContrast > 75 ? "Veined Marble / Terrazzo" : avgContrast > 42 ? "Natural Stone / Timber" : "Honed Cement / Matte Ceramic";

      const scored = products
        .map((p) => {
          const [pr, pg, pb] = hexToRgb(p.colorHex);
          const dist = Math.sqrt((avgR - pr) ** 2 + (avgG - pg) ** 2 + (avgB - pb) ** 2);
          const maxDist = 442;
          const colorSim = Math.max(45, Math.round((1 - dist / maxDist) * 100));
          return {
            product: p,
            similarity: Math.min(96, colorSim),
            reason: `Colour distance analysis aligned ${p.name} (${p.color}) with your reference's ${detectedTone.toLowerCase()} tonal profile.`,
          };
        })
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 4);

      resolve({
        mode: "demo",
        detectedStyle: detectedTone,
        detectedPalette: [avgHex, brightness > 160 ? "#D8C9AE" : "#8F8C83", "#292827"],
        detectedMaterial,
        detectedFinish: avgContrast > 70 ? "Satin / Polished" : "Honed / Matt",
        visualSummary: `Demo client-side colour histogram measured an average RGB tone of ${avgHex} with ${avgContrast > 60 ? "expressive tonal contrast" : "calm, low-contrast surface uniformity"}.`,
        matches: scored.map((s) => ({
          id: s.product.id,
          similarity: s.similarity,
          reason: s.reason,
        })),
        notice: "Demo Client-Side Visual Analysis: Computed using browser RGB histogram matching (Gemini AI service unavailable).",
      });
    };
    img.onerror = () => resolve(fallbackColorResult(products));
    img.src = imageDataUrl;
  });
}

function fallbackColorResult(products: TileProduct[]): ImageDiscoveryOutput {
  const top = products.slice(0, 4);
  return {
    mode: "demo",
    detectedStyle: "Warm Architectural Neutral",
    detectedPalette: ["#F4EEE2", "#D8C9AE", "#292827"],
    detectedMaterial: "Porcelain & Natural Stone",
    detectedFinish: "Honed Matt",
    visualSummary: "Demo visual matching surfaced curated warm-neutral architectural tiles.",
    matches: top.map((p, idx) => ({
      id: p.id,
      similarity: 88 - idx * 4,
      reason: `Curated warm neutral pairing featuring ${p.finish.toLowerCase()} ${p.category.toLowerCase()} texture.`,
    })),
    notice: "Demo Mode: Showing curated neutral matches (Gemini AI service unavailable).",
  };
}
