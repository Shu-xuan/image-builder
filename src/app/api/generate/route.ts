import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import type { ImageGenerateParams } from "openai/resources/images";

export async function POST(request: NextRequest) {
  try {
    const apiKey = request.headers.get("Authorization")?.replace("Bearer ", "").trim();
    const baseUrl = normalizeBaseUrl(
      request.headers.get("X-Base-URL")?.trim() || "https://api.openai.com/v1"
    );

    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: "未配置 API Key，请在设置中填写" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { prompt, model, size, quality, n, output_format, output_compression, background, moderation } = body;

    if (!prompt?.trim()) {
      return NextResponse.json(
        { success: false, error: "提示词不能为空" },
        { status: 400 }
      );
    }

    const client = new OpenAI({
      apiKey,
      baseURL: baseUrl,
      timeout: 120_000,
    });

    // 只传有值的参数
    const generateParams: Record<string, unknown> = {
      model: model || "gpt-image-2",
      prompt: prompt.trim(),
    };

    if (size) generateParams.size = size;
    if (quality) generateParams.quality = quality;
    if (n != null) generateParams.n = n;
    if (output_format) generateParams.output_format = output_format;
    if (output_compression != null) generateParams.output_compression = output_compression;
    if (background) generateParams.background = background;
    if (moderation) generateParams.moderation = moderation;

    const response = (await client.images.generate(
      generateParams as unknown as ImageGenerateParams
    )) as { data?: { b64_json?: string; url?: string; revised_prompt?: string }[] };

    const images = (response.data ?? []).map((img) => ({
      b64_json: img.b64_json ?? "",
      url: img.url ?? undefined,
      revised_prompt: img.revised_prompt ?? undefined,
    }));

    if (images.length === 0 || images.every((img) => !img.b64_json && !img.url)) {
      return NextResponse.json(
        { success: false, error: "生成接口未返回可展示的图片数据" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      images,
      model: model || "gpt-image-2",
      output_format: (output_format as string) ?? "png",
    });
  } catch (error: unknown) {
    const err = error as { status?: number; message?: string; name?: string; code?: string };
    console.error("=== Generate API Error ===");
    console.error("Message:", err.message);
    console.error("Status:", err.status);
    console.error("Name:", err.name);
    console.error("Code:", err.code);
    console.error("Full:", JSON.stringify(error, Object.getOwnPropertyNames(error)));

    if (err.status === 401 || err.status === 403) {
      return NextResponse.json(
        { success: false, error: "API Key 无效或无权访问，请检查设置" },
        { status: 401 }
      );
    }

    if (err.status === 429) {
      return NextResponse.json(
        { success: false, error: "请求过于频繁，请稍后重试" },
        { status: 429 }
      );
    }

    return NextResponse.json(
      { success: false, error: err.message || "生成失败，请重试" },
      { status: err.status || 500 }
    );
  }
}

function normalizeBaseUrl(rawBaseUrl: string) {
  const withoutTrailingSlash = rawBaseUrl.replace(/\/+$/, "");

  if (withoutTrailingSlash.endsWith("/v1")) {
    return withoutTrailingSlash;
  }

  if (withoutTrailingSlash.endsWith("/v1/images/generations")) {
    return withoutTrailingSlash.replace(/\/images\/generations$/, "");
  }

  return `${withoutTrailingSlash}/v1`;
}
