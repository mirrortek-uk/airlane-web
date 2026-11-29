# 按域名分流流量：实用指南

按域名分流是代理客户端最常用的分流方式——**根据"目标域名"决定连接走哪条路**：`google.com` 走代理、`baidu.com` 直连、`ads.tracker.com` 直接丢弃。它精准、可维护、贴近人的直觉（我们说的是"上 Google"而不是"连 142.250.x.x"）。

![Domain-Based Routing](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/domain-based-routing/cover.zh.svg)

---

## 为什么域名是最自然的分流维度

和 IP 分流对比就清楚：

| | 域名分流 | IP 分流 |
| --- | --- | --- |
| 人可读性 | ✅ `google.com` | ❌ `142.250.66.46` |
| CDN 适用 | ✅ 一条规则覆盖所有 IP | ❌ 一个域名对应几十 IP |
| 稳定性 | ✅ 域名不变 IP 变 | ❌ IP 池会漂移 |
| 规则规模 | ✅ `geosite-google` 一条 | ❌ 要列所有 IP 段 |

一个域名可能对应几十个 IP（CDN），但一个 IP 几乎一定只服务少数域名——**域名是更稳定的"身份"**。

## 域名匹配的四种粒度

按精确度从高到低：

```
domain        www.google.com        → 精确匹配单个域名
domain-suffix google.com            → 匹配 google.com 及所有子域
domain-keyword google               → 包含 "google" 的域名（粗）
domain-regex  ^.*\.google\.com$     → 正则（灵活但慢）
```

实际用法：

```
domain-suffix baidu.com → direct       # 百度全家直连
domain google.com → proxy             # 仅主域走代理，子域不受影响
domain-keyword ads → block            # 含 ads 的全挡（粗但有效）
```

**推荐用 `domain`/`domain-suffix` 为主，`keyword`/`regex` 作为补充**——后两者容易误伤（`googleapis.cn` 这种不算 Google）。

## 域名分流的前提：客户端要"看见"域名

这是最容易忽略的点——客户端分流时拿到的是 IP 包，要分流得先知道**这个包对应哪个域名**。三个途径：

| 方式 | 机制 | 可靠度 |
| --- | --- | --- |
| **Fake-IP** | DNS 查询时记录 `假IP↔域名` 映射 | ⭐⭐⭐⭐⭐ 最准 |
| **Sniffing** | 从 TLS SNI/HTTP Host 嗅探域名 | ⭐⭐⭐⭐ 好 |
| **DNS 反查** | 拿 IP 反查 PTR | ⭐⭐ 不可靠 |

**Fake-IP 模式下域名分流是完美的**——应用在问 DNS 时就已经告诉了客户端它要去哪。Sniffing 是补充手段（没走 DNS 的直连连接也靠它识别）。

## 典型域名分流配置

```
# 广告/追踪
domain-suffix doubleclick.net → block
domain-suffix ads.yahoo.com → block
geosite category-ads-all → block

# 国内直连
domain-suffix cn → direct
geosite cn → direct
domain-suffix qq.com → direct

# AI 服务走专用出口
domain-suffix openai.com → 美国组
domain-suffix anthropic.com → 美国组
domain-suffix gemini.google.com → 美国组

# 流媒体走解锁出口
geosite netflix → 解锁组
geosite disney → 解锁组

# 兜底
→ 自动组
```

## 域名规则集的生态

手写规则太痛苦——社区维护的域名规则集覆盖常见需求：

- **geosite**：v2ray 项目维护的域名分类库，`geosite-cn`、`geosite-google`、`geosite-ads`、`geosite-openai` 等
- **专用集**：流媒体、AI、广告、恶意域名——按需加载
- **自定义集**：自己的特殊需求可以打包成本地规则集

sing-box 的 SRS 二进制规则集支持远程更新——规则集可以像订阅一样自动拉新版。

## 常见坑

- **规则顺序**：`domain-suffix com` 放前面会把所有 `.com` 都匹配掉——通用规则永远放最后
- **keyword 误伤**：`domain-keyword ads` 会匹配 `downloads.com`——优先 suffix
- **裸 IP 应用**：不用域名直接连 IP 的应用，域名分流管不着——IP 规则做兜底
- **泛域名**：`*.google.com` 很多子域，suffix 规则会全匹配——要排除用 domain 精确匹配放前面

## AirLane 的域名分流

[AirLane](/download) 策略树的"域名节点"就对应这套：

- 条件块选"域名"→ 填入 suffix/exact/keyword
- 自动附 Fake-IP 映射表支持——不用管 sniffing 细节
- 内置 geosite 规则集订阅——`cn`/`ads`/`openai` 这种现成分类直接拖进树
- **域名决策追踪**：每条连接显示命中了哪条域名规则——误分流一眼可查

域名分流是"分流"概念里最接近直觉的一层——配好它，80% 的分流需求就解决了。

相关阅读：[规则路由](/blog/what-is-rule-based-routing) · [分流是什么](/blog/what-is-split-routing) · [IP 分流](/blog/ip-based-routing)
