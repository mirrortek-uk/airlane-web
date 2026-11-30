# SOCKS5 代理是什么？它是怎么工作的

SOCKS5 是最流行的通用代理协议：**它不关心流量内容，只做"转发"**——把应用的数据包原样送到目标服务器再原样送回。支持 TCP 和 UDP，兼容任何应用层协议（HTTP、SMTP、P2P…），是"万能中间人"。

---


![本文速览 — SOCKS5 代理是什么？它是怎么工作的](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-socks5-proxy/points.zh.svg)

## SOCKS5 的核心特征

| 特征 | 说明 |
| --- | --- |
| 协议无关 | 不关心转发的是什么流量——HTTP、FTP、BitTorrent 都行 |
| TCP + UDP | SOCKS4 只支持 TCP，SOCKS5 加了 UDP（游戏、语音、DNS） |
| 认证支持 | 可配置用户名密码（也可无认证） |
| 不加密 | ⚠️ 本身只是转发协议，不加任何加密 |

**关键事实**：SOCKS5 是不加密的转发协议。用它翻墙必须套一层加密（SSH、TLS）或者干脆用自带加密的现代代理协议（Shadowsocks 就是"加密的 SOCKS5"思路的产物）。

## SOCKS5 vs HTTP 代理

| | SOCKS5 | HTTP 代理 |
| --- | --- | --- |
| 层级 | 会话层（L5），通用转发 | 应用层（L7），懂 HTTP 语义 |
| 流量类型 | 任意协议 | 仅 HTTP/HTTPS |
| UDP | ✅ 支持 | ❌ 不支持 |
| 性能 | 轻（不理解内容） | 稍重（解析 HTTP） |
| 缓存 | 无 | 可缓存内容 |

HTTP 代理"看得懂"流量所以能改头、缓存；SOCKS5 看不懂所以更通用——要爬网页选 HTTP 代理，要通用代理选 SOCKS5。

## SOCKS5 的典型用途

- **应用级代理**：让某个 App（浏览器、下载器、IRC）走代理而不影响系统其他流量
- **P2P/种子**：BitTorrent 客户端支持 SOCKS5，转发 P2P 流量
- **防火墙穿透**：SSH 动态转发（`ssh -D`）在本地开 SOCKS5 端口，把流量从远程服务器转出去
- **爬虫多 IP**：代理池给每个请求分配不同 SOCKS5 出口

## SOCKS5 在翻墙体系中的位置

SOCKS5 本身不是翻墙协议（不加密），但它是**生态里的通用接口**：

- 本地代理客户端普遍提供本地 SOCKS5 端口：`127.0.0.1:1080` 让任何应用接入代理
- 上游协议（VLESS/Hysteria2 等）负责加密翻墙，客户端出口统一暴露 SOCKS5 给本地应用
- 需要"应用直连节点"的场景，很多节点软件也直接暴露 SOCKS5 入口

## 怎么实际用

- **一体化方案**：不接触 SOCKS5 概念，[MirrorSpeed](https://www.mirrorspeed.com/) 一键搞定
- **有节点的用户**：[AirLane](/download) 导入订阅后，本地自动暴露 SOCKS5 端口给需要的应用——本地 SOCKS5 + 远端伪装协议的组合

相关阅读：[HTTP vs SOCKS5](/blog/http-proxy-vs-socks5) · [代理链](/blog/what-is-proxy-chaining) · [Shadowsocks vs SOCKS5](/blog/shadowsocks-vs-socks5)
