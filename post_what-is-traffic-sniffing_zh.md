# 代理客户端的流量嗅探是什么

流量嗅探（traffic sniffing）是代理客户端**从连接本身"偷看"出目标域名/协议**的能力——应用只发了个连 `142.250.x.x` 的 TCP 包，但 sniffing 从 TLS 握手的 SNI 里读出"这是 google.com"。它让域名分流在**应用跳过 DNS 的场景**下依然有效。

---


![本文速览 — 代理客户端的流量嗅探是什么](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-traffic-sniffing/points.zh.svg)

## 为什么需要嗅探

域名分流的理想前提是"客户端知道目标域名"——Fake-IP 模式下从 DNS 查询就知道。但现实流量有 DNS 看不见的：

- **应用内置 IP**：直接连 IP 不走 DNS
- **应用自带 DNS**：用 DoH 走自己的解析（如 Chrome 走 Google 的 DoH）
- **长连接复用**：域名解析过一次就不再问
- **P2P/UDP 应用**：协议层不标准 DNS

这些流量到客户端手里只有 IP——**域名分流对它们失效**。Sniffing 就是给客户端装上"看数据包内容"的眼睛。

## 嗅探怎么工作

连接进来的前几个字节，客户端**只读不改**地解析协议特征：

| 协议 | 从哪读出域名 | 原理 |
| --- | --- | --- |
| **HTTP** | `Host:` 头 | 明文请求第一行就有 |
| **TLS/HTTPS** | ClientHello 的 SNI | 握手扩展里带目标域名（明文） |
| **QUIC/HTTP3** | Initial 包的 SNI | QUIC 握手同样携带 SNI |
| **DNS** | 查询域名本身 | 顺带看到 |

**sniffing 不破解加密**——它只是读握手阶段"必须明文"的字段（SNI 本来就是为了让服务器知道你要连谁）。

## sniffing 的实际收益

```
应用 → 连 142.250.x.x:443
  ↓
客户端看到 IP（域名未知）
  ↓ 开 sniffing
读到 TLS ClientHello 的 SNI = google.com
  ↓
现在可以按域名分流了：google.com → 美国组
```

没 sniffing 这条流量只能按 IP 分流（可能命中 `geoip-us → 自动组`，不精准）。有了 sniffing，**域名规则依然能用**——这是它最大的价值。

## sniffing 的局限

- **ECH（Encrypted ClientHello）**：TLS 1.3 + ECH 把 SNI 也加密——sniffing 读不到域名了。这是未来趋势，ECH 普及后 sniffing 会退化
- **DoH/DoT 应用内置 DNS**：应用走加密 DNS，Fake-IP 也帮不上
- **只看握手头几包**：流量已经跑起来的连接没法补嗅
- **误判可能**：某些域名没有 SNI 或有多个——分流可能不准

## sniffing vs Fake-IP

两者目的相同（拿到域名分流），机制不同：

| | Fake-IP | Sniffing |
| --- | --- | --- |
| 原理 | DNS 应答时记录映射 | 从握手读 SNI |
| 覆盖 | 走 DNS 的所有应用 | 所有 TLS/HTTP 连接 |
| 域名可得性 | 应用问 DNS 就有 | 握手就有 |
| ECH 抗性 | ✅ 不受影响 | ❌ ECH 加密 SNI 后失效 |
| 漏网 | 绕过 DNS 的应用 | 非 TLS 流量 |

**两者是互补而非替代**——Fake-IP 管"主动告知"，sniffing 管"被动发现"。现代客户端常同时启用。

## sniffing 的副作用：DNS 泄漏注意

sniffing 开的客户端**会把域名用于分流但不必再解析它**——目标已经知道是 google.com 就不用本地再查 DNS（查询本身可能泄漏）。sniffing 拿到的域名往往直接用于"连接走哪条路"，而不是触发真 DNS 查询。

## AirLane 里的 sniffing

[AirLane](/download) 默认启用多协议 sniffing：

- HTTP/TLS/QUIC SNI 识别
- 嗅探到的域名进入分流决策，和 Fake-IP 映射表合并
- **连接列表可显示"这个连接的域名是嗅探来的"**——排错时知道流量识别依据
- ECH 场景自动退化到 IP 分流——不会因为嗅不到就失效

sniffing 是"隐形的实用主义"——它让域名分流在假想的 DNS 失效场景下依然工作，补上分流体系的最后一块盲区。

相关阅读：[域名分流](/blog/domain-based-routing) · [Fake-IP 模式](/blog/what-is-fake-ip-dns) · [规则路由](/blog/what-is-rule-based-routing)
