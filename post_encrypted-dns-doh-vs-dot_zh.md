# 加密 DNS 是什么：DoH vs DoT 详解

加密 DNS 是把 DNS 查询包在 TLS/HTTPS 里传输的协议——**传统 DNS 是明文 UDP（谁都能看、谁都能改），加密 DNS 让查询变成和 HTTPS 流量同级的密文**。两个主流方案：DoH（走 443 端口 HTTPS）和 DoT（走 853 端口专用 TLS）。

---


![本文速览 — 加密 DNS 是什么？DoH 和 DoT 的区别](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/encrypted-dns-doh-vs-dot/points.zh.svg)

## 为什么 DNS 需要加密

传统 DNS（53 端口 UDP）的三宗罪：

| 问题 | 后果 |
| --- | --- |
| 明文 | ISP/中间人看见你查的每个域名——相当于交出浏览日记 |
| 无认证 | 任何人能假冒应答——DNS 污染/劫持的技术基础 |
| 无完整性 | 应答被篡改检测不到 |

加密 DNS 把查询装进 TLS 隧道——**内容保密 + 应答认证 + 完整性保护**，三件事一次解决。

## DoH：DNS over HTTPS

```
应用 → HTTPS 请求 (port 443) → DoH 服务器
    POST https://dns.google/dns-query
    Content-Type: application/dns-message
```

- **走 443 端口**——和正常 HTTPS 流量混在一起，端口层面无法区分
- **HTTP/2、HTTP/3 都可承载**
- 主流公共 DoH：Cloudflare `1.1.1.1`、Google `8.8.8.8`、阿里 `223.5.5.5`、腾讯 `119.29.29.29`

## DoT：DNS over TLS

```
应用 → TLS 连接 (port 853) → DoT 服务器
```

- **专用端口 853**——一看就是加密 DNS
- 协议更精简（直接 TLS 包 DNS，没有 HTTP 层）
- 安卓"私人 DNS"就是 DoT

## DoH vs DoT 对比

| | DoH | DoT |
| --- | --- | --- |
| 端口 | 443（混在 HTTPS 里） | 853（专用） |
| 可识别性 | **难识别**——和网页流量同端口 | **一眼可辨**——853 只有 DNS |
| 协议开销 | HTTP 层多一些 | 更精简 |
| 生态 | 浏览器、公共 DNS 广支持 | 安卓原生支持 |
| 抗封锁 | **强**——封 443 = 封全网 | **弱**——封 853 就完 |

**关键差异是"可识别性"**：DoH 把自己伪装成普通 HTTPS，审查者封它的代价是封掉所有加密网页；DoT 占专用端口，一掐就死。这就是为什么在抗审查场景 DoH 几乎是唯一选项。

## DoQ：第三个玩家

DoQ（DNS over QUIC）走 UDP+QUIC——性能更好（QUIC 的 0-RTT、多路复用），2027 年生态在铺开。和 DoH 一样走 443，同样难封锁。

## 公共加密 DNS 一览

| 提供方 | DoH 地址 | 特点 |
| --- | --- | --- |
| Cloudflare | `https://1.1.1.1/dns-query` | 快、隐私承诺强 |
| Google | `https://8.8.8.8/dns-query` | 全球可达性好 |
| 阿里 | `https://223.5.5.5/dns-query` | 国内直连快 |
| 腾讯 | `https://119.29.29.29/dns-query` | 国内直连快 |
| AdGuard | `https://dns.adguard-dns.com/dns-query` | 内置广告过滤 |

## 代理客户端里的加密 DNS

现代客户端把加密 DNS 当作国内直连流量的标配：

```
国内域名 → 阿里/腾讯 DoH（直连、快、不污染）
国外域名 → 走代理让远端解析，或 Cloudflare DoH
```

[AirLane](/download) 的 DNS 配置里 DoH 是默认直连上游——Fake-IP 处理代理流量，DoH 处理直连域名，两层配合。你不需要管 853 或 443 的选择，分流规则已经内置。

## 现实预期

- **加密 DNS 防"查询被偷窥/篡改"**，不防"你访问什么网站"——SNI 依然暴露目标域名（除非配合 ECH/代理）
- **DoH 不是 VPN**：它只保护 DNS 这一环，流量内容本身没加密
- 公共 DoH 服务器本身知道你的查询——选可信的提供商（Cloudflare/Quad9 的无日志承诺）

相关阅读：[DNS 劫持](/blog/dns-hijacking-explained) · [Fake-IP 模式](/blog/what-is-fake-ip-dns) · [什么是 DNS 泄漏](/blog/what-is-a-dns-leak)
