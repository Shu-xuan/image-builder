export type GenerationMode = "text-to-image" | "image-to-image";

export type ImageSize =
  | "1008x1792"   // 9:16 竖屏 (default)
  | "1024x1024"   // 1:1 正方形
  | "1792x1008"   // 16:9 横屏
  | "1024x1360"   // 3:4 竖屏
  | "1360x1024"   // 4:3 横屏
  | "1024x1536"   // 2:3 竖屏
  | "1536x1024"   // 3:2 横屏
  | "2000x1000"   // 2:1 超宽
  | "1000x2000"   // 1:2 超高
  | "2000x667"    // 3:1 电影画幅
  | "667x2000";   // 1:3

export type ImageQuality = "low" | "medium" | "high";

export type ThinkingLevel = "off" | "low" | "medium" | "high";

export type OutputFormat = "png" | "jpeg" | "webp";

export type ModerationLevel = "auto" | "low";

export interface GenerationParams {
  model: "gpt-image-2";
  size: ImageSize;
  quality: ImageQuality;
  thinking: ThinkingLevel;
  output_format: OutputFormat;
  moderation: ModerationLevel;
  seed: number;
  n: number;
}

export interface GenerationResult {
  id: string;
  prompt: string;
  images: { b64_json: string; url?: string; revised_prompt?: string }[];
  model: string;
  mode: GenerationMode;
  params: GenerationParams;
  createdAt: number;
}

export interface UserSettings {
  apiKey: string;
  baseUrl: string;
}

export const DEFAULT_PARAMS: GenerationParams = {
  model: "gpt-image-2",
  size: "1008x1792",    // 9:16 竖屏
  quality: "high",
  thinking: "medium",
  output_format: "png",
  moderation: "auto",
  seed: 42,
  n: 1,
};

export const DEFAULT_SETTINGS: UserSettings = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
};
