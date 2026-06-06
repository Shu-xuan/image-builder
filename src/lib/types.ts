export type GenerationMode = "text-to-image" | "image-to-image";

// —— gpt-image-2 API 参数类型 ——

export type ImageSize =
  | "1024x1024"   // 方图
  | "1024x1536"   // 竖图
  | "1536x1024"   // 横图
  | "auto";       // 自动选择

export type ImageQuality = "auto" | "low" | "medium" | "high";

export type ThinkingLevel = "off" | "low" | "medium" | "high";

export type OutputFormat = "png" | "jpeg" | "webp";

export type BackgroundType = "auto" | "opaque" | "transparent";

export type ModerationLevel = "auto" | "low";

// 生成参数（可选字段不出现在请求体中）
export interface GenerationParams {
  model: "gpt-image-2";
  size?: ImageSize;
  quality?: ImageQuality;
  thinking?: ThinkingLevel;
  output_format?: OutputFormat;
  output_compression?: number;   // 0-100，仅 JPEG/WEBP 生效
  background?: BackgroundType;
  moderation?: ModerationLevel;
  seed?: number;
  n?: number;                    // 1-10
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
  size: "1024x1536",
  quality: "high",
  output_format: "png",
};

export const DEFAULT_SETTINGS: UserSettings = {
  apiKey: "",
  baseUrl: "https://api.openai.com/v1",
};
