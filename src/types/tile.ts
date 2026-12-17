export type PageRoute =
  | "home"
  | "explore"
  | "rooms"
  | "ai-discovery"
  | "visualizer"
  | "compare"
  | "wishlist"
  | "admin"
  | "auth";

export type RoomName =
  | "Kitchen"
  | "Bathroom"
  | "Living Room"
  | "Bedroom"
  | "Outdoor & Balcony"
  | "Commercial Spaces"
  | (string & {});

export type TileLook =
  | "Marble"
  | "Stone"
  | "Wood"
  | "Terrazzo"
  | "Concrete"
  | "Mosaic"
  | "Decorative";

export type TileApplication = "Floor" | "Wall" | "Floor & Wall";

export type TexturePatternType =
  | "marble"
  | "stone"
  | "wood"
  | "terrazzo"
  | "concrete"
  | "mosaic"
  | "decorative";

export interface TileTextureConfig {
  pattern: TexturePatternType;
  baseHex: string;
  secondaryHex: string;
  accentHex: string;
  veinHex: string;
  seed: number;
  sheen: "glossy" | "satin" | "matte" | "textured";
}

export interface TileProduct {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: TileLook;
  material: string;
  size: string;
  finish: string;
  color: string;
  colorHex: string;
  price: number;
  rating: number;
  reviewsCount: number;
  popularity: number;
  isNewArrival: boolean;
  application: TileApplication;
  rooms: RoomName[];
  advantages: string[];
  description: string;
  waterAbsorption: string;
  slipResistance: string;
  thickness: string;
  texture: TileTextureConfig;
  customImageUrl?: string;
}

export interface QuadPoint {
  x: number;
  y: number;
}

export interface RoomCategoryInfo {
  id: string;
  name: RoomName;
  tagline: string;
  description: string;
  image: string;
  recommendedFinish: string;
  recommendedMaterial: string;
  floorQuad: [QuadPoint, QuadPoint, QuadPoint, QuadPoint];
  wallQuad: [QuadPoint, QuadPoint, QuadPoint, QuadPoint];
  active: boolean;
  isCustom?: boolean;
}

export interface BrandInfo {
  id: string;
  name: string;
  origin: string;
  specialty: string;
  established: string;
  description: string;
}

export interface FilterState {
  search: string;
  brand: string;
  category: string;
  color: string;
  material: string;
  size: string;
  finish: string;
  application: string;
  room: string;
  maxPrice: number;
  sortBy: "popularity" | "price-asc" | "price-desc" | "newest";
}

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  role: "user" | "admin";
  joinedAt: string;
}

export interface UploadedImageRecord {
  id: string;
  name: string;
  source: "AI Image Search" | "Virtual Visualizer";
  dataUrl: string;
  uploadedAt: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  detail: string;
  timestamp: string;
}
