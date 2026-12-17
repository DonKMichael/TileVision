import { TileProduct } from "../types/tile";

const textureCache = new Map<string, string>();

function mulberry32(seed: number) {
  let a = seed;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawMarble(
  ctx: CanvasRenderingContext2D,
  size: number,
  tile: TileProduct,
  rand: () => number
) {
  const { baseHex, secondaryHex, accentHex, veinHex, sheen } = tile.texture;
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, baseHex);
  grad.addColorStop(0.5, secondaryHex);
  grad.addColorStop(1, baseHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Soft mineral clouding
  for (let i = 0; i < 18; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const r = 40 + rand() * 110;
    const cloud = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    cloud.addColorStop(0, i % 2 === 0 ? `${secondaryHex}66` : `${baseHex}55`);
    cloud.addColorStop(1, "transparent");
    ctx.fillStyle = cloud;
    ctx.fillRect(0, 0, size, size);
  }

  // Organic multi-octave veins
  for (let v = 0; v < 9; v++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = v % 2 === 0 ? 0 : rand() * size * 0.4;
    ctx.moveTo(x, y);
    const angle = 0.4 + rand() * 0.7;
    const steps = 26;
    for (let s = 1; s <= steps; s++) {
      x += Math.cos(angle) * (size / steps) + (rand() - 0.5) * 26;
      y += Math.sin(angle) * (size / steps) + (rand() - 0.5) * 18;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = v % 3 === 0 ? `${accentHex}99` : `${veinHex}77`;
    ctx.lineWidth = v % 3 === 0 ? 1.8 + rand() * 1.4 : 0.7 + rand() * 0.9;
    ctx.stroke();

    // Subtle feathered halo
    ctx.strokeStyle = v % 3 === 0 ? `${accentHex}22` : `${veinHex}1A`;
    ctx.lineWidth = 6;
    ctx.stroke();
  }

  if (sheen === "glossy") {
    const shine = ctx.createLinearGradient(0, 0, size * 0.8, size * 0.8);
    shine.addColorStop(0, "rgba(255,255,255,0.16)");
    shine.addColorStop(0.45, "rgba(255,255,255,0.02)");
    shine.addColorStop(1, "rgba(255,255,255,0.08)");
    ctx.fillStyle = shine;
    ctx.fillRect(0, 0, size, size);
  }
}

function drawStone(
  ctx: CanvasRenderingContext2D,
  size: number,
  tile: TileProduct,
  rand: () => number
) {
  const { baseHex, secondaryHex, accentHex, veinHex } = tile.texture;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  // Sedimentary bands
  for (let i = 0; i < 24; i++) {
    const y = rand() * size;
    const h = 10 + rand() * 34;
    const band = ctx.createLinearGradient(0, y, size, y + h);
    band.addColorStop(0, `${secondaryHex}44`);
    band.addColorStop(0.5, `${accentHex}33`);
    band.addColorStop(1, `${secondaryHex}44`);
    ctx.fillStyle = band;
    ctx.fillRect(0, y, size, h);
  }

  // Travertine / mineral striation flecks
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 6 + rand() * 28;
    const h = 1 + rand() * 2.5;
    ctx.fillStyle = i % 3 === 0 ? `${veinHex}55` : `${accentHex}44`;
    ctx.fillRect(x, y, w, h);
  }

  // Fine stone grain speckles
  for (let i = 0; i < 500; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = rand() > 0.5 ? `${veinHex}30` : `${secondaryHex}40`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
}

function drawWood(
  ctx: CanvasRenderingContext2D,
  size: number,
  tile: TileProduct,
  rand: () => number
) {
  const { baseHex, secondaryHex, accentHex, veinHex } = tile.texture;
  const plankCount = 4;
  const plankH = size / plankCount;

  for (let p = 0; p < plankCount; p++) {
    const y0 = p * plankH;
    const plankGrad = ctx.createLinearGradient(0, y0, size, y0 + plankH);
    plankGrad.addColorStop(0, p % 2 === 0 ? baseHex : secondaryHex);
    plankGrad.addColorStop(0.6, baseHex);
    plankGrad.addColorStop(1, secondaryHex);
    ctx.fillStyle = plankGrad;
    ctx.fillRect(0, y0, size, plankH);

    // Wood grain fibers
    for (let g = 0; g < 22; g++) {
      const gy = y0 + (g / 22) * plankH;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      const wave = 1.5 + rand() * 3.5;
      for (let x = 0; x <= size; x += 20) {
        const offset = Math.sin(x * 0.025 + g + p * 2) * wave;
        ctx.lineTo(x, gy + offset);
      }
      ctx.strokeStyle = g % 4 === 0 ? `${veinHex}55` : `${accentHex}40`;
      ctx.lineWidth = g % 5 === 0 ? 1.5 : 0.8;
      ctx.stroke();
    }

    // Subtle timber knot
    if (rand() > 0.35) {
      const kx = 45 + rand() * (size - 90);
      const ky = y0 + plankH * (0.3 + rand() * 0.4);
      for (let r = 3; r <= 12; r += 3) {
        ctx.beginPath();
        ctx.ellipse(kx, ky, r * 2.2, r * 0.7, 0.05, 0, Math.PI * 2);
        ctx.strokeStyle = `${veinHex}45`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Grout seam between planks
    ctx.fillStyle = "rgba(41, 40, 39, 0.25)";
    ctx.fillRect(0, y0, size, 1.5);
  }
}

function drawTerrazzo(
  ctx: CanvasRenderingContext2D,
  size: number,
  tile: TileProduct,
  rand: () => number
) {
  const { baseHex, secondaryHex, accentHex, veinHex } = tile.texture;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const chipColors = [secondaryHex, accentHex, veinHex, "#AAB6A4", "#FAF6EE", "#8F8C83"];
  for (let i = 0; i < 240; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const radius = 2.5 + rand() * 11;
    const sides = 3 + Math.floor(rand() * 4);
    ctx.beginPath();
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2 + rand() * 0.6;
      const r = radius * (0.55 + rand() * 0.65);
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = chipColors[Math.floor(rand() * chipColors.length)];
    ctx.globalAlpha = 0.78 + rand() * 0.22;
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawConcrete(
  ctx: CanvasRenderingContext2D,
  size: number,
  tile: TileProduct,
  rand: () => number
) {
  const { baseHex, secondaryHex, accentHex, veinHex } = tile.texture;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 42; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 30 + rand() * 90;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? `${secondaryHex}66` : `${accentHex}44`);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    ctx.fillStyle = i % 2 === 0 ? `${veinHex}22` : `${accentHex}22`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }
}

function drawMosaic(
  ctx: CanvasRenderingContext2D,
  size: number,
  tile: TileProduct,
  rand: () => number
) {
  const { baseHex, secondaryHex, accentHex, veinHex } = tile.texture;
  // Grout background
  ctx.fillStyle = "#EAE3D5";
  ctx.fillRect(0, 0, size, size);

  const isPenny = tile.name.toLowerCase().includes("penny");
  const cols = isPenny ? 10 : 8;
  const cell = size / cols;

  for (let r = 0; r < cols; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = rand();
      const fill = shade > 0.65 ? secondaryHex : shade > 0.3 ? baseHex : veinHex;
      if (isPenny) {
        const offsetX = r % 2 === 0 ? 0 : cell * 0.5;
        const cx = (c * cell + offsetX) % (size + cell * 0.5);
        const cy = r * cell + cell * 0.5;
        const rad = cell * 0.42;
        const g = ctx.createRadialGradient(cx - rad * 0.3, cy - rad * 0.3, 1, cx, cy, rad);
        g.addColorStop(0, accentHex);
        g.addColorStop(0.35, fill);
        g.addColorStop(1, veinHex);
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      } else {
        const pad = 2.5;
        const x = c * cell + pad;
        const y = r * cell + pad;
        const w = cell - pad * 2;
        const g = ctx.createLinearGradient(x, y, x + w, y + w);
        g.addColorStop(0, fill);
        g.addColorStop(1, secondaryHex);
        ctx.fillStyle = g;
        ctx.fillRect(x, y, w, w);
        ctx.fillStyle = "rgba(255,255,255,0.22)";
        ctx.fillRect(x + 2, y + 2, w - 4, 3);
      }
    }
  }
}

function drawDecorative(
  ctx: CanvasRenderingContext2D,
  size: number,
  tile: TileProduct,
  rand: () => number
) {
  const { baseHex, secondaryHex, accentHex, veinHex } = tile.texture;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  if (tile.name.toLowerCase().includes("linear") || tile.name.toLowerCase().includes("blush")) {
    // Architectural vertical fluted ribs
    const ribs = 14;
    const rw = size / ribs;
    for (let i = 0; i < ribs; i++) {
      const g = ctx.createLinearGradient(i * rw, 0, (i + 1) * rw, 0);
      g.addColorStop(0, veinHex);
      g.addColorStop(0.35, baseHex);
      g.addColorStop(0.7, secondaryHex);
      g.addColorStop(1, veinHex);
      ctx.fillStyle = g;
      ctx.fillRect(i * rw, 0, rw, size);
    }
    return;
  }

  if (tile.name.toLowerCase().includes("encaustic") || tile.name.toLowerCase().includes("petal")) {
    // Heritage 2x2 repeating geometric rosette
    const half = size / 2;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const cx = col * half + half / 2;
        const cy = row * half + half / 2;
        ctx.strokeStyle = `${secondaryHex}CC`;
        ctx.lineWidth = 2;
        ctx.strokeRect(col * half + 8, row * half + 8, half - 16, half - 16);

        for (let k = 0; k < 8; k++) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate((k * Math.PI) / 4);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(28, -24, 0, -half * 0.36);
          ctx.quadraticCurveTo(-28, -24, 0, 0);
          ctx.fillStyle = k % 2 === 0 ? `${accentHex}CC` : `${veinHex}BB`;
          ctx.fill();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(cx, cy, 12, 0, Math.PI * 2);
        ctx.fillStyle = secondaryHex;
        ctx.fill();
      }
    }
    return;
  }

  // Artisanal clay glaze undulations
  for (let i = 0; i < 30; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 30 + rand() * 80;
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, i % 2 === 0 ? `${secondaryHex}55` : `${accentHex}44`);
    g.addColorStop(1, "transparent");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
}

export function getTileTextureDataUrl(tile: TileProduct): string {
  if (tile.customImageUrl) {
    return tile.customImageUrl;
  }

  const cacheKey = `${tile.id}-${tile.texture.pattern}-${tile.texture.baseHex}-${tile.texture.seed}`;
  const cached = textureCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  if (typeof document === "undefined") {
    return "";
  }

  const size = 360;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return "";
  }

  const rand = mulberry32(tile.texture.seed);

  switch (tile.texture.pattern) {
    case "marble":
      drawMarble(ctx, size, tile, rand);
      break;
    case "stone":
      drawStone(ctx, size, tile, rand);
      break;
    case "wood":
      drawWood(ctx, size, tile, rand);
      break;
    case "terrazzo":
      drawTerrazzo(ctx, size, tile, rand);
      break;
    case "concrete":
      drawConcrete(ctx, size, tile, rand);
      break;
    case "mosaic":
      drawMosaic(ctx, size, tile, rand);
      break;
    case "decorative":
      drawDecorative(ctx, size, tile, rand);
      break;
  }

  // Subtle rectified edge framing
  ctx.strokeStyle = "rgba(41, 40, 39, 0.12)";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
  textureCache.set(cacheKey, dataUrl);
  return dataUrl;
}
