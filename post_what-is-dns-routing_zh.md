# DNS 路由是什么，为什么它重要

DNS 路由是**"按域名特征把 DNS 查询分发给不同的解析器"**的策略——`google.com` 的查询走代理解析或 Cloudflare DoH，`baidu.com` 的查询走阿里 DNS 直连，广告域名直接返回 `0.0.0.0`。它是代理客户端 DNS 模块的核心——决定了"每个域名找谁问路"。

---


![本文速览 — DNS 路由是什么？为什么它很重要](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-dns-routing/points.zh.svg)

## 为什么 DNS 也需要"路由"

单一 DNS 在代理场景下会出三种问题：

- **用国内 DNS 解析国外域名**：结果被污染或返回次优 CDN 节点（比如解析 google.com 到欧洲镜像，延迟爆炸）
- **用国外 DNS 解析国内域名**：绕一圈再回来，慢——且国内 CDN 按访问来源分配节点，国外 DNS 会拿到错误地区的最优 IP
- **广告/追踪域名也走正常解析**：浪费

**DNS 路由的本质就是"为不同域名选最优的解析路径"**——和流量分流是同构的。

## DNS 路由的规则维度

和流量规则几乎一样，只是作用对象是 DNS 查询：

```
domain(google.com)      → 代理解析 / Cloudflare DoH
domain-suffix(cn)       → 阿里 DoH 直连
geosite(ads)            → 黑洞（返回 0.0.0.0）
geoip(cn)               → 国内 DNS
default                 → 系统 DNS
```

**先匹配，再分发——命中哪条用哪个解析器**。

## 四种 DNS 出口

| 出口 | 机制 | 适用 |
| --- | --- | --- |
| **本地 DNS**（`local`） | 系统默认 | 国内域名、兜底 |
| **国内公共 DoH** | 阿里/腾讯 223.5.5.5 | 国内域名精准解析 |
| **国外加密 DNS** | Cloudflare/Google DoH | 国外域名（须走代理或直接可达） |
| **远端解析**（`remote`） | 让代理节点代解析 | 国外域名（最准，解析结果即节点侧最优 IP） |
| **Fake-IP** | 本地编假 IP | 默认策略 |
| **黑洞** | 返回 0.0.0.0 | 广告/追踪 |

## "远端解析"为什么是金标准

最优雅的方案：**让代理节点替你做 DNS**——

```
应用问 google.com
  → 客户端把 DNS 查询转发到代理节点
  → 节点本地解析 google.com（美国视角）
  → 返回美国 CDN 最优 IP
  → 连接走代理到这个 IP
```

**你拿到的是"节点视角的最优答案"**——CDN 按节点位置分配 IP，远端解析天然拿到正确答案。这就是为什么 sing-box 配置里 `dns.rules` 常把国外域名指向 `remote`。

## DNS 路由的典型配置

sing-box 里 `dns.servers` + `dns.rules` 对应这套：

```json
{
  "servers": [
    {"tag": "local",   "address": "223.5.5.5"},
    {"tag": "remote",  "address": "https://1.1.1.1/dns-query", "detour": "proxy"},
    {"tag": "block",   "address": "rcode://refused"}
  ],
  "rules": [
    {"geosite": "ads",     "server": "block"},
    {"geosite": "cn",      "server": "local"},
    {"geosite": "google",  "server": "remote"},
    {"geosite": "openai",  "server": "remote"}
  ]
}
```

读法：**广告黑洞、国内直连、国外远端**——DNS 路由的三段式骨架。

## DNS 路由和 Fake-IP 的关系

两者是**互补的**：

- **Fake-IP 管"应答层"**：应用拿到的假 IP 触发后续域名分流
- **DNS 路由管"解析层"**：真需要解析时（代理流量远端解析、直连流量本地解析）用哪个解析器

完整链路：应用问 → Fake-IP 立刻应答（记录域名）→ 应用连假 IP → 分流到"代理"→ **代理侧用 remote DNS 真正解析** → 建立连接。

## 常见坑

- **国外域名走 local**：拿到污染/次优 IP，代理流量被引到错误 CDN 节点
- **国内域名走 remote**：绕远 + 返回国外视角的 CDN IP，慢
- **DoH 地址本身被墙**：Cloudflare 的 `1.1.1.1` 在国内不可直连——remote DNS 必须走 `detour: proxy` 才能用
- **DNS 规则顺序**：和流量规则一样，第一条命中生效——`geosite-ads` 要在 `geosite-cn` 前（否则国内广告域名先命中直连规则）

## AirLane 里的 DNS 路由

[AirLane](/download) 的 DNS 配置把这套做成了预设 + 可调：

- **三段式骨架默认开**：广告黑洞 / 国内直连 DoH / 国外远端解析
- `detour: proxy` 自动配置——不用理解"远端解析怎么走代理"，默认就对
- DNS 决策追踪：每个域名查询显示"走了哪个 DNS 出口"——排错直接看
- 可覆盖：高级用户能把某个域名指到特定解析器

相关阅读：[DNS 劫持](/blog/dns-hijacking-explained) · [Fake-IP 模式](/blog/what-is-fake-ip-dns) · [DoH vs DoT](/blog/encrypted-dns-doh-vs-dot)
