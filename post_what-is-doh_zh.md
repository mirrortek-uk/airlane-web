# VPN 知识扫盲贴：什么是 DoH（DNS over HTTPS）

DoH = **DNS over HTTPS（RFC 8484）**：把 DNS 查询装进 HTTPS 加密通道发送。传统 DNS 查询走 UDP 53 明文——运营商、公共 Wi-Fi 上的任何人都能看到你查了哪个域名；DoH 把同一个查询变成一段普通的 443 端口 HTTPS 流量，外部观察者分不清你是在查域名还是在开网页。

「VPN 知识扫盲贴」系列把隐私圈高频出现的术语逐个讲明白——本篇是 DoH，加密 DNS 里的头号选手。

---

![本文速览 — VPN 知识扫盲贴：什么是 DoH](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-doh/points.zh.svg)

## 先补一课：DNS 为什么是隐私短板

DNS 协议诞生于 1983 年，那个年代根本没考虑隐私：查询走 UDP 53 端口，一问一答全程明文。后果有两层：

- **全程可见**：从你的设备到 DNS 服务器的每一跳（路由器、运营商机房、Wi-Fi 热点）都能读到你在查什么域名——这就是 [UDP DNS 泄漏](/blog/what-is-a-dns-leak) 的根源
- **可被篡改**：明文的应答可以被中间人半路替换，把你导到假网站——即 [DNS 劫持](/blog/dns-hijacking-explained)

加密 DNS 就是要堵这两个窟窿：既不让别人看，也不让别人改。

![传统 DNS 明文 vs DoH 加密路径：UDP 53 裸奔被运营商看到篡改，DoH 混进 HTTPS 443 流量无法区分](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-doh/doh-path.zh.svg)

## DoH 怎么工作（RFC 8484 讲了什么）

RFC 8484（2018 年发布）把 DoH 定成了标准而不是某个厂商的私有方案，核心就三句话：

1. **DNS 报文原样封装**——还是那条 DNS 查询，用 `application/dns-message` 格式塞进 HTTPS 请求的 body（POST）或 query 参数（GET，base64url 编码）
2. **发到固定端点**——DoH 服务器就是一个 HTTPS 接口，例如 `cloudflare-dns.com/dns-query`、`dns.google/resolve`
3. **走 TCP 443**——和其他所有网页流量同一个端口、同一层 TLS 加密

第三点是 DoH 的杀手锏：加密只是手段，**"混形"才是目的**——你的 DNS 查询和打开网页在网络上看不出区别，想针对性封锁 DNS 就得封锁全部 HTTPS，代价没人付得起。

## DoH vs DoT vs DoQ：三种加密 DNS 怎么选

| 协议 | 端口 | 传输层 | 隐蔽性 | 现状 |
| --- | --- | --- | --- | --- |
| 传统 DNS | UDP/TCP 53 | 明文 | 完全透明 | 仍是默认 |
| DoT（RFC 7858） | TCP 853 | TLS | 加密但端口专属——一眼被认出 | 安卓 Private DNS 用它 |
| **DoH（RFC 8484）** | **TCP 443** | **HTTPS** | **加密 + 混形，和网页无法区分** | Chrome/Firefox 主推 |
| DoQ（RFC 9250） | UDP 853 | QUIC | 加密 + 低延迟，端口仍专属 | AdGuard 等尝鲜 |

一句话：DoT 是"加密但有专属门牌"，DoH 是"加密且藏进人群"，DoQ 是"未来的高速选项"。想细看加密 DNS 之间的取舍，之后还有一篇 [DoH vs DoT 专门对比](/blog/encrypted-dns-doh-vs-dot)。

## 好处和代价：DoH 不是银弹

**好处**：防偷窥（运营商看不到你查了啥）、防篡改（中间人换不了应答）、抗封锁（想封它得先封整个 HTTPS）。

**四个常被忽略的坑**：

- **集中化**：浏览器默认 DoH 多指向 Cloudflare、Google——从"运营商看"变成"大厂看"，选的是信任谁
- **只保浏览器**：浏览器里开的 DoH 只管浏览器，其他应用的 DNS 照旧裸奔
- **可能制造冲突**：开着 VPN/代理时浏览器独立 DoH 会绕过客户端的 DNS 接管——结果可能是"DNS 不泄漏了，但解析绕过了你的分流规则"，详见 DNS 泄漏篇
- **管理网络会拦它**：企业/校园网常主动禁 DoH（它绕过了网关的域名管控），所以有些网络里 DoH 反而连不上

## DoH 和 VPN/代理是什么关系

**互补，不是替代**。DoH 只加密"查域名"这一小步——流量本体、你的真实 IP、访问目标的连接该暴露还是暴露。要类比的话：DoH 是给电话簿上了锁，VPN/代理是把整台车罩了起来。

现代代理客户端的思路更进一步：不只给 DNS 上锁，而是**把 DNS 处理整个收进代理核心**——[Fake-IP 模式](/blog/what-is-fake-ip-dns)让查询根本不出设备，隧道内解析让运营商连"你在解析"这个事实都看不到。DoH 是 DNS 的加密层，VPN/代理是全流量的保护壳，理想状态是两者配合而不是二选一。

## 怎么开启（自己动手版）

- **Chrome / Edge**：设置 → 隐私和安全 → 安全 → 使用安全 DNS，选 Cloudflare 或其他提供商
- **Firefox**：设置 → 常规 → 网络设置 → 启用基于 HTTPS 的 DNS
- **Windows 11**：设置 → 网络 → 适配器属性 → DNS 服务器编辑 → 加密选"仅加密"
- **注意**：以上都是应用/系统单点开关；要全设备统一接管，还是得靠系统层方案

## 相关产品

- **不想折腾**：一体化 VPN [MirrorSpeed](https://www.mirrorspeed.com/) 的 DNS 托管在隧道内——加密 DNS、防泄漏、防劫持默认全开，不用自己配端点
- **想看+想控**：[AirLane](/download) 把 DNS 处理收进代理核心，Fake-IP/隧道内解析可按需切换，配合「流量转发路径」可视化能直接看到每个域名到底在哪解析、走没走隧道

相关阅读：[UDP DNS 泄漏](/blog/what-is-a-dns-leak) · [DNS 劫持](/blog/dns-hijacking-explained) · [Fake-IP 模式](/blog/what-is-fake-ip-dns) · [QUIC 泄漏](/blog/what-is-quic-leak) · [WebRTC 泄漏](/blog/webrtc-leak-explained)
