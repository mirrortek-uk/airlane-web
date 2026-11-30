# HTTP 代理 vs SOCKS5：核心区别讲清楚

核心区别一句话：**HTTP 代理"看得懂"HTTP 流量（能读能改），SOCKS5 是"看不见内容"的通用转发**。看懂带来能力（缓存、改头、过滤），看不见带来通用性（任何协议、UDP）。

---


![本文速览 — HTTP 代理 vs SOCKS5：核心区别讲清楚](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/http-proxy-vs-socks5/points.zh.svg)

## 逐维度对比

| | HTTP 代理 | SOCKS5 代理 |
| --- | --- | --- |
| 工作层级 | 应用层（L7） | 会话层（L5） |
| 懂流量吗 | ✅ 解析 HTTP 语义 | ❌ 纯字节转发 |
| 支持的协议 | 仅 HTTP/HTTPS（CONNECT 隧道） | 任意应用层协议 |
| UDP | ❌ | ✅ |
| 缓存 | ✅ 可以缓存响应 | ❌ |
| 修改内容 | ✅ 可加头、改 UA、过滤 | ❌ |
| 认证 | 可配置 | 可配置 |
| 速度 | 稍慢（要解析） | 轻量 |
| 典型用途 | 爬虫、内容过滤、缓存加速 | 通用代理、P2P、UDP 应用 |

## HTTP 代理的两种模式

- **正向代理（Forward）**：客户端明确配置代理，代理转发 HTTP 请求。能看到请求内容（所以"看得懂"）
- **CONNECT 隧道**：对 HTTPS 流量，客户端发 `CONNECT host:443` 让代理建盲隧道——此时 HTTP 代理退化成纯转发，和 SOCKS5 行为几乎一样

## 什么时候选 HTTP 代理

- **爬虫/数据抓取**：需要改 UA、加 Cookie、控制请求头
- **内容缓存**：企业网关缓存常用资源加速
- **内容审计**：公司要"看"员工流量（防火墙/审计网关的工作方式）
- **只需要 HTTP 流量代理**：目标本来就是网页

## 什么时候选 SOCKS5

- **应用不支持 HTTP 代理但支持 SOCKS**：游戏、邮件客户端、P2P
- **需要 UDP**：视频通话、在线游戏、DNS
- **需要协议无关**：懒得想"这个应用是什么流量"——SOCKS5 全接
- **性能敏感**：不解析不缓存，转发更快

## 常见误区

- ❌ "SOCKS5 更高级所以更安全"：两者都不加密，加密靠套 TLS 或用现代代理协议
- ❌ "HTTP 代理只能代理浏览器"：任何发 HTTP 请求的客户端都能用——爬虫、API 调用都行
- ❌ "SOCKS5 能翻墙"：裸 SOCKS5 不加密，特征明文——翻墙必须套加密层

## 在代理客户端里的实际形态

现代代理客户端（[AirLane](/download) 等）通常在本地同时开 HTTP 和 SOCKS5 两个端口：应用选自己喜欢的协议接入，客户端统一用上游的加密协议（VLESS/Hysteria2）转发——**本地 HTTP/SOCKS5 是入口，远端伪装协议是出口**，分工明确。

相关阅读：[SOCKS5 是什么](/blog/what-is-socks5-proxy) · [代理客户端](/blog/what-is-a-proxy-client)
