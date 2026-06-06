# OpenAI Images API - `/v1/images/generations`

生成图片接口，用于通过文本提示词（Prompt）生成图片。

---

## Endpoint

```http
POST https://api.openai.com/v1/images/generations
```

---

## Headers

```http
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json
```

---

# Request Body

## prompt（必填）

图片描述文本。

```json
{
  "prompt": "A cute baby sea otter"
}
```

说明：

- 必填
- 支持中文和英文
- GPT Image 系列支持较长提示词

---

## model

指定图片模型。

```json
{
  "model": "gpt-image-2"
}
```

常见模型：

| 模型        | 说明     |
| ----------- | -------- |
| gpt-image-2 | 最新推荐 |
| dall-e-3    | DALL·E 3 |
| dall-e-2    | DALL·E 2 |

---

## size

输出图片尺寸。

```json
{
  "size": "1024x1024"
}
```

可选值：

| 尺寸      | 说明     |
| --------- | -------- |
| 1024x1024 | 方图     |
| 1024x1536 | 竖图     |
| 1536x1024 | 横图     |
| auto      | 自动选择 |

---

## quality

图片质量。

```json
{
  "quality": "high"
}
```

可选值：

| 值     | 说明     |
| ------ | -------- |
| auto   | 默认     |
| low    | 快速生成 |
| medium | 中等质量 |
| high   | 高质量   |

---

## n

生成图片数量。

```json
{
  "n": 1
}
```

示例：

```json
{
  "n": 4
}
```

范围：

```text
1~10
```

---

## background

背景类型。

```json
{
  "background": "transparent"
}
```

可选值：

| 值          | 说明       |
| ----------- | ---------- |
| auto        | 自动       |
| opaque      | 不透明背景 |
| transparent | 透明背景   |

注意：

透明背景建议配合 PNG 或 WEBP 使用。

---

## output_format

输出格式。

```json
{
  "output_format": "png"
}
```

可选值：

```text
png
jpeg
webp
```

---

## output_compression

图片压缩率。

仅对 JPEG 和 WEBP 生效。

```json
{
  "output_compression": 90
}
```

范围：

```text
0~100
```

---

## moderation

安全审核等级。

```json
{
  "moderation": "auto"
}
```

可选值：

```text
auto
low
```

---

## stream

是否启用流式返回。

```json
{
  "stream": true
}
```

可选值：

```json
true
false
```

---

## partial_images

流式生成时返回中间图片。

```json
{
  "partial_images": 2
}
```

范围：

```text
0~3
```

---

## user

最终用户标识。

```json
{
  "user": "user_123"
}
```

用于风控和统计。

---

# 完整请求示例

```json
{
  "model": "gpt-image-2",
  "prompt": "Anime girl with silver hair, blue eyes, masterpiece, ultra detailed illustration",
  "size": "1024x1536",
  "quality": "high",
  "n": 1,
  "background": "auto",
  "output_format": "png",
  "moderation": "low"
}
```

---

# cURL 示例

```bash
curl https://api.openai.com/v1/images/generations \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model":"gpt-image-2",
    "prompt":"Anime girl with silver hair, blue eyes, masterpiece",
    "size":"1024x1536",
    "quality":"high",
    "output_format":"png"
  }'
```

---

# Response

示例返回：

```json
{
  "created": 1713833628,
  "data": [
    {
      "b64_json": "iVBORw0KGgoAAAANSUhEUgAA..."
    }
  ]
}
```

字段说明：

| 字段            | 类型    | 说明            |
| --------------- | ------- | --------------- |
| created         | integer | 创建时间戳      |
| data            | array   | 图片数据数组    |
| data[].b64_json | string  | Base64 编码图片 |

---

# Base64 保存图片

Linux/macOS：

```bash
curl https://api.openai.com/v1/images/generations \
  -H "Authorization: Bearer $OPENAI_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "model":"gpt-image-2",
    "prompt":"Cute orange cat"
  }' \
| jq -r '.data[0].b64_json' \
| base64 --decode > image.png
```

---

# 错误响应示例

```json
{
  "error": {
    "message": "Invalid API key",
    "type": "invalid_request_error",
    "code": "invalid_api_key"
  }
}
```

常见错误：

| Code                     | 说明           |
| ------------------------ | -------------- |
| invalid_api_key          | API Key 错误   |
| rate_limit_exceeded      | 超出速率限制   |
| insufficient_quota       | 额度不足       |
| content_policy_violation | 内容审核未通过 |

---

# 推荐配置

## 高质量竖版人物

```json
{
  "model": "gpt-image-2",
  "size": "1024x1536",
  "quality": "high",
  "output_format": "png"
}
```

## 高质量横版壁纸

```json
{
  "model": "gpt-image-2",
  "size": "1536x1024",
  "quality": "high",
  "output_format": "png"
}
```

## 透明背景素材

```json
{
  "model": "gpt-image-2",
  "background": "transparent",
  "output_format": "png"
}
```