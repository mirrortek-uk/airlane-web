# AirLane 博客发布指南

本文档详细说明如何为 AirLane 网站发布一篇新的图文博客文章。AI 或人工均可按照以下步骤操作。

---

## 概述

一篇博客文章涉及以下部分：

| 部分 | 存储位置 | 说明 |
|------|----------|------|
| 文章正文（中/英） | Supabase `blog_posts` 表 | Markdown 格式，通过 API 写入 |
| 文章图片 | `public/blog-images/<slug>/` 目录 | SVG/PNG/JPG，随 Git 仓库存储在 GitHub |
| 图片 CDN 分发 | jsDelivr CDN | 从 GitHub 仓库直接分发，不消耗 Vercel 带宽 |
| SSR 元数据 | 数据库 `title_*`/`summary_*` 字段 | `POST_META` 仅作旧文回退，**新文章无需添加** |
| Sitemap | `src/routes/sitemap-blog[.]xml.ts`（动态生成） | **无需手动改文件**——sitemap 从 Supabase `blog_posts` 自动拉取，写入数据库即自动收录 |
| RSS Feed | `src/routes/feed[.]xml.ts`（动态生成） | Media RSS，随发布自动收录 |
| LLMs 文本 | `src/routes/llms[.]txt.ts`（动态生成）+ `public/llms-full.txt` | llms.txt 自动收录已上线文章；llms-full 手工精选 |
| 排期发布 | `published_at` 字段 | 设为未来时间 = 定时自动上线（无 cron） |
| 本地备份 | `post_<slug>_zh.md` 和 `post_<slug>_en.md` | 文章 Markdown 源文件备份 |

> **批量生产管线**：90 篇规模的批量文章用 `blog_queue.py`（注册表 + 封面生成 + 正文速览插图生成 + 排期入库 + status 检查），本文档描述单篇手动发布流程。管线用法见文件顶部 docstring 和 `python blog_queue.py` 帮助。

---

## 图片存储与分发策略

### 核心原则：最大限度白嫖免费资源

图片存储在 GitHub 仓库的 `public/blog-images/<slug>/` 目录，通过 **jsDelivr CDN** 分发。这样：

- **存储成本**：GitHub 免费无限仓库存储
- **带宽成本**：jsDelivr 免费无限 CDN 带宽
- **Vercel 带宽**：完全不消耗（图片流量走 jsDelivr，不走 Vercel）
- **Supabase 存储**：完全不消耗（图片不传 Supabase Storage）

### jsDelivr URL 格式

```
https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/<slug>/<filename>
```

示例：
```
https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-quic/cover.svg
```

### 为什么用 jsDelivr 而不是直接用 Vercel CDN

| 方案 | 存储 | 带宽 | 费用 |
|------|------|------|------|
| **jsDelivr CDN（当前方案）** | GitHub 免费无限 | jsDelivr 免费无限 | **完全免费** |
| Vercel public/ CDN | GitHub 免费 | Vercel 免费 100GB/月 | 超出后付费 |
| Supabase Storage | 免费 1GB | 免费 2GB/月出站 | 超出后付费 |
| Cloudflare R2 | 免费 10GB | 出站免费 | 存储超出后付费 |

jsDelivr 直接从 GitHub 仓库读取文件并通过全球 CDN 分发，完全免费且无带宽限制。

### jsDelivr 限制

- 单个文件最大 50MB（SVG 图表通常 2-4KB，完全不是问题）
- 仓库总大小建议不超过 1GB
- 适合：SVG 图表、PNG/JPG 截图、博客配图、软件安装包
- 不适合：视频、超大文件（这些应考虑 Cloudflare R2）

### 未来扩展：软件版本分发

同样的方案可用于 AirLane 客户端安装包分发：

```
public/releases/
  ├── v1.0.0/
  │   ├── AirLane-1.0.0-windows-x64.exe
  │   ├── AirLane-1.0.0-macos-arm64.dmg
  │   ├── AirLane-1.0.0-linux-x64.AppImage
  │   └── ...
  └── v1.1.0/
      └── ...
```

下载 URL：
```
https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/releases/v1.0.0/AirLane-1.0.0-windows-x64.exe
```

> 注意：jsDelivr 单文件限制 50MB。如果安装包超过 50MB，考虑用 GitHub Releases（2GB 限制）或 Cloudflare R2。

---

## 前置条件

1. 项目目录: `D:\projects\airlane-web`
2. GitHub 仓库: `https://github.com/mirrortek-uk/airlane-web`，分支 `main`
3. `.env` 文件中包含以下 Supabase 环境变量：
   - `SUPABASE_URL` — Supabase 项目 URL
   - `SUPABASE_SERVICE_ROLE_KEY` — Service Role Key（用于绕过 RLS 写入数据）
   - `VITE_SUPABASE_PUBLISHABLE_KEY` — Publishable Key（前端读取用）
4. Git 已配置 safe directory（如遇到 ownership 问题）
5. Git author identity 已配置

---

## 步骤 1：确定文章 slug

选择一个 URL 友好的英文 slug，全小写，用连字符分隔。

示例：
- `what-is-quic`
- `airlane-vs-clash-smarter-proxy-client`
- `singbox-vs-clash-mihomo`

最终 URL 将是：
- 中文：`https://www.airlane.cloud/blog/<slug>`
- 英文：`https://www.airlane.cloud/en/blog/<slug>`

---

## 步骤 2：创建图片目录

在 `public/blog-images/` 下创建以 slug 命名的子目录：

```powershell
New-Item -ItemType Directory -Path "public\blog-images\<slug>" -Force
```

示例：
```powershell
New-Item -ItemType Directory -Path "public\blog-images\what-is-quic" -Force
```

---

## 步骤 3：准备图片文件

将所有图片放入 `public/blog-images/<slug>/` 目录。

### 图片获取优先级

按以下优先级获取图片：

1. **优先下载原文图片**：如果参考的文章有图片，优先下载原图，保存到 `public/blog-images/<slug>/` 目录，再上传到 GitHub。下载方法：
   ```powershell
   # 下载原文图片
   Invoke-WebRequest -Uri "https://example.com/image.png" -OutFile "public\blog-images\<slug>\image1.png"
   ```
   - 下载后检查图片是否清晰、是否有水印。如有水印需裁剪或重新制作。
   - 注意版权：标注来源，或对图片进行二次加工（加标注、改配色）使其成为原创内容。

2. **原文无图片时自制 SVG**：如果原文没有图片，根据文章内容创建 SVG 配图。

3. **自制 SVG 图表**：用 SVG 绘制技术示意图、流程图、对比图等。

### 图片语言要求

- **中文文章**：SVG 图表中的文字使用中文
- **英文文章**：SVG 图表中的文字使用英文
- **如果同一张图需要中英两个版本**，创建两个文件：
  - `diagram1.zh.svg` — 中文版（用于中文文章）
  - `diagram1.en.svg` — 英文版（用于英文文章）
- 在中文 Markdown 中引用 `.zh.svg`，在英文 Markdown 中引用 `.en.svg`
- 如果图表中没有文字（纯图形），可以共用一个文件

### 图片格式建议

- **图表/示意图**：使用 SVG（矢量、体积小、清晰度高）
- **截图/照片**：使用 WebP 或 JPG（压缩率高）
- **封面图**：1200×630，**SVG + PNG 双格式**（见下）

### 封面图双格式约定（重要）

每篇文章的封面需要同一设计的两个文件：

| 文件 | 用途 |
|------|------|
| `cover.zh.svg` / `cover.en.svg` | 页面内联头图（矢量、清晰） |
| `cover.zh.png` / `cover.en.png` | og:image、RSS media:content——**Google Discover/图片搜索不支持 SVG** |

- 页面模板自动按语言选择封面（`cover_url` 存 `cover.zh.svg`，EN 页自动换 `cover.en.svg`，og:image 自动换 `.png`）
- PNG 用 resvg 从 SVG 渲染（`tools/fonts/` 内有 Space Grotesk 字体）：
  ```powershell
  node -e "const {Resvg}=require('@resvg/resvg-js');const fs=require('fs');const f=fs.readdirSync('tools/fonts').map(x=>'tools/fonts/'+x);const r=new Resvg(fs.readFileSync('public/blog-images/<slug>/cover.en.svg','utf8'),{font:{fontFiles:f,loadSystemFonts:true}});fs.writeFileSync('public/blog-images/<slug>/cover.en.png',r.render().asPng())"
  ```
- **SVG 中文字必须 XML 转义**（`&`→`&amp;`，`<`→`&lt;`）——浏览器宽容但严格解析器（resvg、部分代理）会报错
- **正文里不要再内嵌封面图**——模板已自动渲染 `cover_url` 头图，正文内嵌会显示双封面

### 正文速览插图（自动生成，推荐）

`blog_queue.py art` 会为每篇文章自动生成一张"本文速览"信息图 `points.{zh,en}.svg`：

- **内容来源**：自动提取正文的 `##`（H2）小节标题，渲染成编号路线图卡片——永远和正文结构一致，不会图文脱节
- **设计语言**：与封面同一套（深底 `#1e293b`、cluster 色左边条、Space Grotesk 字体、编号圆圈）
- **插入位置**：导语之后、第一个 `##` 之前（"在本文中你将看到"的位置）
- **容量**：最多展示 8 个小节，超出显示 "…… 共 N 个小节"
- **幂等**：已嵌入 `points.*.svg` 的正文不会重复插入，可安全重跑

```powershell
python blog_queue.py art        # 全部 90 篇
python blog_queue.py art 1 2 3  # 指定篇目
```

生成后需要 `python blog_queue.py insert <nums>` 把更新后的正文重新入库（`art` 只改本地 md 文件）。

> 手动发单篇文章时也可以仿照这个格式自制速览图，或直接引用其他示意图——只要放在 `public/blog-images/<slug>/` 用 jsDelivr URL 引用即可。

### SVG 图表制作要点

- 设置 `width="900"` 左右，`height="400-500"` 左右
- 使用浅色背景（`#f8fafc` 或 `#f1f5f9`）
- 使用项目配色：主色 `#6366f1`（靛蓝）、辅色 `#f59e0b`（琥珀）、绿色 `#22c55e`、红色 `#ef4444`
- 文字字体：`'Space Grotesk', sans-serif`（标题）、`'JetBrains Mono', monospace`（代码/标签）
- **中文版 SVG**：文字用中文，字体用 `'Space Grotesk', 'PingFang SC', 'Microsoft YaHei', sans-serif`
- **英文版 SVG**：文字用英文，字体用 `'Space Grotesk', sans-serif`

### 在 Markdown 中引用图片（jsDelivr CDN URL）

**必须使用 jsDelivr 完整 URL**，不要用相对路径：

```markdown
![图片描述](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/<slug>/filename.svg)
```

示例：
```markdown
![TCP + TLS 握手流程](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-quic/tcp-tls-handshake.svg)
```

> **为什么不用相对路径 `/blog-images/...`？**
> 相对路径会让图片通过 Vercel CDN 分发，消耗 Vercel 免费带宽（100GB/月）。
> jsDelivr URL 让图片通过 jsDelivr CDN 分发，完全免费无限带宽。

---

## 步骤 4：撰写文章 Markdown

分别撰写中文和英文版本的 Markdown 文件，保存到项目根目录：

- `post_<slug>_zh.md` — 中文版
- `post_<slug>_en.md` — 英文版

### Markdown 格式要求

- **不支持原始 HTML**：渲染器是 ReactMarkdown + remark-gfm，没有 `rehype-raw`——`<div>`/`<table>` 等 HTML 块会被整个丢弃（不是转义，是消失）。外部来源的文章必须先把 HTML 转成 markdown（表格 → `| |` 语法，卡片 div → 列表/引用）
- 使用标准 GitHub Flavored Markdown（GFM）
- 图片用 jsDelivr CDN URL：`![alt](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/<slug>/filename.svg)`
- 表格、列表、代码块均支持
- 标题层级从 `#`（H1）开始，作为文章主标题
- 中英文版本的结构应保持一致，图片引用路径相同

### 文章结构建议

```markdown
# 文章标题

简短导语（1-2 段），说明文章主题和读者价值。

---

![本文速览 — 文章标题](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/<slug>/points.zh.svg)

## 第一部分标题

正文内容...

![示意图](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/<slug>/diagram1.svg)

---

## 第二部分标题

正文内容...

| 列1 | 列2 | 列3 |
|-----|-----|-----|
| ... | ... | ... |

---

## 总结

总结段落...
```

> ⚠️ 不要在正文开头内嵌 `![封面图]`——页面模板已用 `cover_url` 自动渲染头图，内嵌会显示双封面。

---

## 步骤 5：写入 Supabase 数据库

使用 Supabase REST API 将文章写入 `blog_posts` 表。

### PowerShell 脚本模板

```powershell
cd D:\projects\airlane-web

# 读取环境变量
$envContent = Get-Content .env -Raw
$supabaseUrl = [regex]::Match($envContent, 'SUPABASE_URL=([^\r\n]+)').Groups[1].Value.Trim('"').Trim("'")
$serviceKey = [regex]::Match($envContent, 'SUPABASE_SERVICE_ROLE_KEY=([^\r\n]+)').Groups[1].Value.Trim('"').Trim("'")

# 必须使用 Service Role Key（publishable key 会被 RLS 拦截）
$headers = @{
  "apikey" = $serviceKey
  "Authorization" = "Bearer $serviceKey"
  "Content-Type" = "application/json"
  "Prefer" = "return=representation"
}

# 读取 Markdown 文件
$zhBody = Get-Content "post_<slug>_zh.md" -Raw
$enBody = Get-Content "post_<slug>_en.md" -Raw

# 构建文章数据
# 注意：cover_url 必须用 jsDelivr CDN URL，不是 Vercel URL
$cdnBase = "https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/<slug>"

$body = @{
  slug = "<slug>"
  title_zh = "中文标题"
  title_en = "English Title"
  summary_zh = "中文摘要（1-2 句话，用于 SEO meta description）"
  summary_en = "English summary (1-2 sentences, for SEO meta description)"
  body_zh = $zhBody
  body_en = $enBody
  cover_url = "$cdnBase/cover.zh.svg"
  # 存 zh 路径即可——EN 页自动换 cover.en.svg，og:image 自动换 .png
  tags = @("tag1", "tag2", "tag3")
  published = $true
  # 立即发布=当前时间；定时发布=未来时间（如次日美东午夜 "2026-12-02T05:00:00Z"）
  # ⚠️ 不要填过去日期——列表按 published_at 倒序，旧日期会让文章沉底
  published_at = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ")
} | ConvertTo-Json -Depth 3

# 写入数据库
$resp = Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/blog_posts" -Method Post -Headers $headers -Body $body
$resp | ConvertTo-Json -Depth 3
```

### 字段说明

| 字段 | 类型 | 说明 |
|------|------|------|
| `slug` | string | URL 路径标识符，唯一 |
| `title_zh` | string | 中文标题 |
| `title_en` | string | 英文标题 |
| `summary_zh` | string | 中文摘要（SEO description） |
| `summary_en` | string | 英文摘要（SEO description） |
| `body_zh` | string | 中文正文 Markdown |
| `body_en` | string | 英文正文 Markdown |
| `cover_url` | string | 封面 jsDelivr URL，存 `cover.zh.svg` 即可（EN/PNG 自动派生） |
| `tags` | string[] | 标签数组。建议包含一个 section 标签（`guides`/`comparisons`/`industry`/`airlane`，见 `src/lib/blog-taxonomy.ts`），否则博客列表里该文章显示 "—" 无分类 |
| `published` | boolean | 是否发布 |
| `published_at` | string | 发布时间 ISO 8601 格式 |

### 注意事项

- **必须使用 `SUPABASE_SERVICE_ROLE_KEY`**，不能用 `VITE_SUPABASE_PUBLISHABLE_KEY`，否则会报 RLS 权限错误（`42501`）
- **`cover_url` 必须用 jsDelivr URL**，不要用 `https://www.airlane.cloud/blog-images/...`（那会消耗 Vercel 带宽）
- 如果 slug 已存在，需要用 `PATCH` 方法更新而非 `POST` 创建：
  ```powershell
  Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/blog_posts?slug=eq.<slug>" -Method Patch -Headers $headers -Body $body
  ```

---

## 步骤 6：SSR 元数据（无需操作）

`<head>` 元数据现在直接读数据库 `title_*`/`summary_*` 字段（`blog.$slug.tsx` 和 `en.blog.$slug.tsx` 的 `head()` 里 DB 字段优先）。`POST_META` 只作为少数旧硬编码文章的回退——**新文章不需要添加任何代码**。

## 步骤 6.5：排期发布（可选）

`published_at` 设为未来时间 = 定时自动上线，**无任何 cron 依赖**：

- `fetchPosts`/`fetchPostBySlug` 已内置 `published_at <= now` 过滤——未到期文章在列表、详情（404）、首页、sitemap、llms.txt、feed.xml 全部不可见，到点自动出现
- `/blog/admin` 后台可见完整排期：`排期中 · MM-DD` 徽标 + `发布时间` 字段可直接改排期顺序
- 美东午夜上线 = `published_at` 填当日 `05:00 UTC`（夏令时 `04:00`）

---

## 步骤 7：Sitemap / llms.txt / RSS（全部自动收录，无需操作）

以下三个渠道都是动态路由，从 Supabase `blog_posts` 直接生成，文章入库并到期后**自动收录，不需要修改任何文件**：

| 渠道 | 路由 | 说明 |
|------|------|------|
| Sitemap | `src/routes/sitemap-blog[.]xml.ts` | hreflang 双语 URL 对 |
| llms.txt | `src/routes/llms[.]txt.ts` | Blog 段动态列出已上线文章 |
| RSS | `src/routes/feed[.]xml.ts` | Media RSS，含 PNG 封面 |

排期文章（`published_at` 未来）在三者中同样隐藏，到点自动出现。

## 步骤 8：llms-full.txt（可选，手工精选）

`public/llms-full.txt` 仍是手工维护的**精选摘要版**——它不是全量索引（90 篇全放太大），只收录最有代表性的文章全文摘要。重要文章可在末尾追加：

```markdown
---

## 文章标题

文章核心内容的详细摘要，包括主要观点、技术要点和结论。
供 AI 系统（Perplexity、ChatGPT、Claude 等）在回答相关问题时引用。
```

---

## 步骤 9：构建并验证

```powershell
cd D:\projects\airlane-web
npm run build
```

确认构建成功，无 TypeScript 错误或路由生成错误。

构建成功标志：
```
✓ built in X.XXs
✓ Generated .vercel/output/nitro.json
```

---

## 步骤 10：提交并推送

```powershell
cd D:\projects\airlane-web

# 暂存文件（sitemap/llms.txt/feed 都是动态路由，无需提交）
git add "public/blog-images/<slug>/" `
  "post_<slug>_zh.md" `
  "post_<slug>_en.md"
# 若更新了 llms-full.txt 精选，也一并 add public/llms-full.txt

# 写入 commit message
@'
Publish blog post: 文章标题

- New blog post (zh + en): 简要描述
- Includes N images/diagrams: 列出图片
- Images served via jsDelivr CDN from GitHub
- Cover: SVG inline + PNG for og:image/feed

Generated with [Devin](https://devin.ai)

Co-Authored-By: Devin <158243242+devin-ai-integration[bot]@users.noreply.github.com>
'@ | Set-Content .git/COMMIT_MSG.txt

# 提交并推送
git commit -F .git/COMMIT_MSG.txt
git push origin main
```

### PowerShell 注意事项

- 文件名包含 `$slug` 时，必须用**单引号**包裹：`'src/routes/blog.$slug.tsx'`
- 双引号会让 PowerShell 把 `$slug` 当变量解析，导致 `git add` 找不到文件
- Commit message 用 `Set-Content` 写入文件再用 `-F` 参数读取，避免 heredoc 语法问题

---

## 步骤 11：验证部署

1. 等待 Vercel 部署完成（通常 1-2 分钟）
2. 访问以下 URL 确认文章正常显示：
   - `https://www.airlane.cloud/blog/<slug>`
   - `https://www.airlane.cloud/en/blog/<slug>`
3. 检查图片是否正常加载（图片应通过 jsDelivr CDN 加载，URL 以 `cdn.jsdelivr.net` 开头）
4. 查看页面源代码确认 SSR 输出包含文章标题和 meta 标签

### 验证图片 CDN

在浏览器中打开开发者工具 → Network 标签 → 筛选图片请求，确认图片 URL 是 `https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/...` 而非 `https://www.airlane.cloud/blog-images/...`。

---

## 完整文件清单

发布一篇博客文章需要修改/创建的文件：

```
public/blog-images/<slug>/              # 新建：图片目录（存储在 GitHub，通过 jsDelivr CDN 分发）
  ├── cover.zh.svg + cover.en.svg        # 新建：双语言封面（内联显示用）
  ├── cover.zh.png + cover.en.png        # 新建：PNG 孪生（og:image/feed 用，resvg 渲染）
  ├── points.zh.svg + points.en.svg      # 可选：本文速览插图（blog_queue.py art 自动生成并嵌入）
  ├── diagram1.svg                       # 可选：示意图
  └── ...
post_<slug>_zh.md                       # 新建：中文 Markdown 备份
post_<slug>_en.md                       # 新建：英文 Markdown 备份
public/llms-full.txt                    # 可选：追加精选摘要
```

无需改动：`sitemap-blog.xml`、`llms.txt`、`feed.xml`（动态路由）、`POST_META`（DB 字段优先）。

Supabase 数据库：
```
blog_posts 表                           # 新增一行：文章正文和元数据
```

---

## 常见问题

### Q: 为什么用 Service Role Key 而不是 Publishable Key？

`blog_posts` 表有 Row Level Security (RLS) 策略，只允许已认证用户写入。Publishable Key 是匿名访问，会被 RLS 拦截（错误码 `42501`）。Service Role Key 绕过 RLS，可以直接写入。

### Q: 为什么图片用 jsDelivr CDN 而不是直接放在 Vercel？

为了最大限度白嫖免费资源：
- **jsDelivr**：完全免费，无限带宽，从 GitHub 仓库直接分发
- **Vercel CDN**：免费 100GB/月带宽，超出后需要付费

图片流量通常占网站流量的大部分。用 jsDelivr 分发图片，Vercel 带宽只用于 HTML/CSS/JS，大幅降低 Vercel 用量。

### Q: 为什么图片不传到 Supabase Storage？

Supabase Storage 免费版只有 1GB 存储和 2GB/月出站流量。图片存储在 GitHub 仓库（免费无限存储）+ jsDelivr CDN（免费无限带宽）是更经济的方案。

### Q: jsDelivr 会缓存多久？更新图片后多久生效？

jsDelivr 默认缓存 12 个月。如果更新了图片但 URL 不变，可能需要等缓存过期或使用 `purge` API：
```
https://purge.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/<slug>/cover.svg
```
访问这个 URL 会立即清除 jsDelivr 缓存，下次访问会重新从 GitHub 拉取。

### Q: 文章发布后可以编辑吗？

可以。修改 `post_<slug>_zh.md` 和 `post_<slug>_en.md`，然后用 `PATCH` 方法更新 Supabase 中的记录：

```powershell
Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/blog_posts?slug=eq.<slug>" `
  -Method Patch -Headers $headers -Body $body
```

### Q: 如何删除文章？

1. 从 Supabase 删除记录：
   ```powershell
   Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/blog_posts?slug=eq.<slug>" -Method Delete -Headers $headers
   ```
   （sitemap/llms.txt/feed 自动随之移除，无需操作）
2. 从 `POST_META` 中删除对应条目（仅旧文章有）
3. 从 `llms-full.txt` 中删除对应精选摘要（如有）
4. 删除 `public/blog-images/<slug>/` 目录
5. 删除 `post_<slug>_zh.md` 和 `post_<slug>_en.md`
6. 提交并推送

### Q: published_at 填什么时间？

- **立即发布**：填当前 UTC 时间
- **定时发布**：填未来时间（美东午夜 = 当日 `05:00 UTC`）——文章到点自动上线，后台 `/blog/admin` 显示 `排期中` 徽标
- ⚠️ 不要填过去日期——列表按 published_at 倒序，旧日期会让文章沉底

### Q: 软件安装包也可以用 jsDelivr 分发吗？

可以。将安装包放入 `public/releases/<version>/` 目录，通过 jsDelivr URL 分发：

```
https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/releases/v1.0.0/AirLane-1.0.0-windows-x64.exe
```

注意 jsDelivr 单文件限制 50MB。如果安装包超过 50MB，建议使用 GitHub Releases（2GB 限制）或 Cloudflare R2。

---

## 示例：完整发布流程（以 what-is-quic 为例）

```powershell
# 1. 创建图片目录
New-Item -ItemType Directory -Path "public\blog-images\what-is-quic" -Force

# 2. 创建 SVG 图片（手动或用 AI 生成）
#    保存到 public/blog-images/what-is-quic/cover.svg
#    保存到 public/blog-images/what-is-quic/tcp-tls-handshake.svg
#    等等...

# 3. 撰写 Markdown 文章（图片用 jsDelivr URL）
#    保存到 post_what-is-quic_zh.md
#    保存到 post_what-is-quic_en.md

# 4. 写入 Supabase
$envContent = Get-Content .env -Raw
$supabaseUrl = [regex]::Match($envContent, 'SUPABASE_URL=([^\r\n]+)').Groups[1].Value.Trim('"').Trim("'")
$serviceKey = [regex]::Match($envContent, 'SUPABASE_SERVICE_ROLE_KEY=([^\r\n]+)').Groups[1].Value.Trim('"').Trim("'")
$headers = @{ "apikey"=$serviceKey; "Authorization"="Bearer $serviceKey"; "Content-Type"="application/json"; "Prefer"="return=representation" }
$zhBody = Get-Content "post_what-is-quic_zh.md" -Raw
$enBody = Get-Content "post_what-is-quic_en.md" -Raw
$cdnBase = "https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-quic"
$body = @{ slug="what-is-quic"; title_zh="什么是 QUIC？..."; title_en="What is QUIC?..."; summary_zh="..."; summary_en="..."; body_zh=$zhBody; body_en=$enBody; cover_url="$cdnBase/cover.zh.svg"; tags=@("quic","hysteria2","tuic"); published=$true; published_at="2026-09-06T10:00:00Z" } | ConvertTo-Json -Depth 3
Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/blog_posts" -Method Post -Headers $headers -Body $body

# 5. （无需操作）sitemap/llms.txt/feed.xml 动态路由自动收录；POST_META 不再需要

# 6. 构建
npm run build

# 7. 提交并推送
git add 'public/blog-images/what-is-quic/' post_what-is-quic_zh.md post_what-is-quic_en.md
git commit -m "Publish blog post: What is QUIC?"
git push origin main
```
