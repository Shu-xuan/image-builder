# 文生图请求未正确发送 Bugfix

## 背景

页面在点击 `Generate Masterpiece` 后，文生图结果区可能出现破图，或请求参数与右侧参数面板不一致。排查范围包括：

- `src/app/page.tsx`
- `src/app/api/generate/route.ts`
- `src/components/generate-button.tsx`
- `src/components/result-display.tsx`
- `src/lib/types.ts`

## 根因

1. 前端只发送了 `prompt/model/size/quality/n`，没有把参数面板中的 `output_format` 和 `moderation` 传给后端。
2. 后端对 `gpt-image-2` 请求硬编码了 `response_format: "b64_json"`，但 OpenAI SDK 类型说明中 GPT 图片模型不支持该参数，GPT 图片模型会默认返回 base64 图片数据。
3. 后端没有校验接口响应中是否真的包含 `b64_json` 或 `url`，导致空图片数据也会被当作成功结果返回，前端因此显示破图。
4. 生成按钮原本只有视觉禁用态，没有真实 `disabled` 属性，容易在 loading 或无 prompt 状态下触发不必要点击。
5. 自定义 Base URL 如果只填写域名，例如 `https://www.packyapi.com`，OpenAI SDK 会直接追加 `/images/generations`，导致实际请求缺少 `/v1`。

## 修复内容

1. `page.tsx` 的请求体补齐：

```ts
output_format: params.output_format,
moderation: params.moderation,
```

2. `route.ts` 移除不兼容的 `response_format`，改为发送 GPT 图片模型支持的参数：

```ts
const generateParams: ImageGenerateParams = {
  model: model || "gpt-image-2",
  prompt: prompt.trim(),
  n: n ?? 1,
  size: size ?? "1024x1024",
  quality: quality as "low" | "medium" | "high" | undefined,
  output_format: output_format ?? "png",
  moderation: moderation ?? "auto",
};
```

3. `route.ts` 增加空图片响应保护：如果 OpenAI 或代理接口没有返回 `b64_json` 或 `url`，返回 `502` 和明确错误信息。

4. `result-display.tsx` 根据真实输出格式拼接 `data:image/{format};base64,...`，并兼容代理返回 `url` 的情况。

5. `generate-button.tsx` 增加真实 `disabled` 属性，防止 loading 或无 prompt 时重复触发；同时保留“无 API Key 时点击打开设置”的流程。

6. `route.ts` 增加 Base URL 规范化：

```ts
https://www.packyapi.com -> https://www.packyapi.com/v1
https://www.packyapi.com/v1 -> https://www.packyapi.com/v1
https://www.packyapi.com/v1/images/generations -> https://www.packyapi.com/v1
```

OpenAI SDK 会自动把 `images.generate()` 追加为 `/images/generations`，所以 `baseURL` 只应该保留到 `/v1`。

## 验证

- `npx tsc --noEmit` 通过。
- `npm run lint` 未通过，但失败项来自项目已有 lint 规则问题：
  - `src/hooks/use-settings.ts`
  - `src/hooks/use-history.ts`
  - `src/components/settings-modal.tsx`

这些 lint 错误与本次文生图请求链路修复无关。

## 备注

当前 UI 中的 `thinking` 和 `seed` 参数在本地 OpenAI SDK 的 `images.generate` 类型里没有对应字段，因此本次没有强行传递，避免引入未知参数导致请求失败。
