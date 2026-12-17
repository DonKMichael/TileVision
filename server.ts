import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === "production";

interface CatalogSummaryItem {
  id: string;
  name: string;
  brand: string;
  category: string;
  material: string;
  size: string;
  finish: string;
  color: string;
  price: number;
  application: string;
  rooms: string[];
  advantages: string[];
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "12mb" }));

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    const aiConfigured = Boolean(getGeminiClient());
    res.json({ status: "ok", aiConfigured });
  });

  // AI Text-Based Tile Discovery
  app.post("/api/ai/discover-text", async (req, res) => {
    const { query, catalog } = req.body as {
      query?: string;
      catalog?: CatalogSummaryItem[];
    };

    if (!query || typeof query !== "string" || !query.trim()) {
      res.status(400).json({ error: "A search description is required." });
      return;
    }

    if (!Array.isArray(catalog) || catalog.length === 0) {
      res.status(400).json({ error: "Product catalogue summary is required." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured on the server.",
        aiUnavailable: true,
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "You are an architectural tile specification consultant for TileVision. Analyze the user's natural-language tile request and rank the top 3 to 6 best matching tiles strictly from the provided catalogue JSON. Provide concise, practical reasons referencing colour, material, finish, room suitability, and budget.",
        input: JSON.stringify({
          userQuery: query.trim(),
          catalog: catalog.map((item) => ({
            id: item.id,
            name: item.name,
            brand: item.brand,
            category: item.category,
            material: item.material,
            size: item.size,
            finish: item.finish,
            color: item.color,
            pricePerSqFtINR: item.price,
            application: item.application,
            rooms: item.rooms,
            advantages: item.advantages,
          })),
        }),
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              summary: {
                type: "string",
                description: "A 1-2 sentence interior specification overview explaining the search interpretation.",
              },
              extractedCriteria: {
                type: "object",
                properties: {
                  color: { type: "string" },
                  material: { type: "string" },
                  maxPrice: { type: "number" },
                  room: { type: "string" },
                  style: { type: "string" },
                },
              },
              matches: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    relevanceScore: { type: "integer" },
                    reason: { type: "string" },
                  },
                  required: ["id", "relevanceScore", "reason"],
                },
              },
            },
            required: ["summary", "extractedCriteria", "matches"],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error("Empty model response.");
      }

      const parsed = JSON.parse(rawText);
      res.json({ mode: "gemini", ...parsed });
    } catch (err) {
      const message = err instanceof Error ? err.message : "AI discovery request failed.";
      res.status(502).json({
        error: message,
        aiUnavailable: true,
      });
    }
  });

  // AI Image-Based Tile Discovery
  app.post("/api/ai/discover-image", async (req, res) => {
    const { imageBase64, mimeType, catalog } = req.body as {
      imageBase64?: string;
      mimeType?: string;
      catalog?: CatalogSummaryItem[];
    };

    if (!imageBase64 || !mimeType) {
      res.status(400).json({ error: "Image data and MIME type are required." });
      return;
    }

    if (!Array.isArray(catalog) || catalog.length === 0) {
      res.status(400).json({ error: "Product catalogue summary is required." });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured on the server.",
        aiUnavailable: true,
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "You are a visual surface recognition specialist for TileVision. Inspect the uploaded tile or interior photograph, identify its dominant surface tones, material look, veining or texture character, finish sheen, and architectural style, then select the top 4 matching tiles from the provided catalogue JSON with accurate similarity percentages (60 to 98) and specific visual reasoning.",
        input: [
          {
            type: "image",
            mime_type: mimeType,
            data: imageBase64,
          },
          {
            type: "text",
            text: `Match the surface style, colour palette, and material texture visible in this image against the following TileVision catalogue: ${JSON.stringify(
              catalog.map((item) => ({
                id: item.id,
                name: item.name,
                brand: item.brand,
                category: item.category,
                material: item.material,
                finish: item.finish,
                color: item.color,
                price: item.price,
                rooms: item.rooms,
              }))
            )}`,
          },
        ],
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              detectedStyle: { type: "string" },
              detectedPalette: { type: "array", items: { type: "string" } },
              detectedMaterial: { type: "string" },
              detectedFinish: { type: "string" },
              visualSummary: { type: "string" },
              matches: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    similarity: { type: "integer" },
                    reason: { type: "string" },
                  },
                  required: ["id", "similarity", "reason"],
                },
              },
            },
            required: [
              "detectedStyle",
              "detectedPalette",
              "detectedMaterial",
              "detectedFinish",
              "visualSummary",
              "matches",
            ],
          },
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        throw new Error("Empty model response.");
      }

      const parsed = JSON.parse(rawText);
      res.json({ mode: "gemini", ...parsed });
    } catch (err) {
      const message = err instanceof Error ? err.message : "AI image analysis failed.";
      res.status(502).json({
        error: message,
        aiUnavailable: true,
      });
    }
  });

  // AI Room Visualizer Design Advice
  app.post("/api/ai/room-advice", async (req, res) => {
    const { roomName, surface, tileName, tileBrand, tileCategory, tileFinish, tileColor } =
      req.body as Record<string, string>;

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured on the server.",
        aiUnavailable: true,
      });
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: "gemini-4-hydrogen",
        system_instruction:
          "You are a senior interior architect. Give crisp, practical styling advice in 2 sentences covering grout tone, lighting pairing, and layout pattern (e.g., straight stack, herringbone, or minimal 2mm joint) for the specified tile and room.",
        input: `Room: ${roomName}. Target surface: ${surface}. Tile: ${tileName} by ${tileBrand} (${tileCategory}, ${tileFinish} finish, ${tileColor} tone).`,
        store: false,
        generation_config: { thinking_level: "low" },
      });

      res.json({
        mode: "gemini",
        advice:
          interaction.output_text?.trim() ||
          "Pair with a tonal 2mm epoxy grout joint and warm 3000K architectural lighting to highlight the surface grain.",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to fetch styling advice.";
      res.status(502).json({ error: message, aiUnavailable: true });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distDir, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`TileVision server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
