# Shadowsocks vs SOCKS5：区别是什么

名字像，但层次完全不同：**SOCKS5 是通用转发协议（不加密），Shadowsocks 是基于 SOCKS5 思路改造的加密翻墙协议**。一句话：SOCKS5 是"中间人转发"，Shadowsocks 是"中间人转发 + 全程加密 + 专为抗审查设计"。

---


![本文速览 — Shadowsocks vs SOCKS5：区别是什么](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/shadowsocks-vs-socks5/points.zh.svg)

## 对比表

| | SOCKS5 | Shadowsocks |
| --- | --- | --- |
| 本质 | 通用代理协议 | 专用翻墙协议 |
| 加密 | ❌ 明文转发 | ✅ 全程加密（AES/ChaCha20） |
| 设计目标 | 通用转发 | 抗审查（流量像随机噪声） |
| 部署 | 系统级可用，常带认证 | 需要专门服务端 |
| 流量特征 | 普通代理流量明显 | 设计成无特征随机数据 |
| 典型用途 | 局域网代理、应用级转发、爬虫 | 翻墙、审查环境 |

## 谱系关系

Shadowsocks（2012，clowwindy 开发）可以理解成**"加了加密的 SOCKS5"**：

- 借鉴 SOCKS5 的转发模型：客户端 ↔ 本地端口 ↔ 远程服务器 ↔ 目标
- 加的东西：**对称加密**——流量从客户端到服务器全程加密，离开服务器后才变成普通请求
- 目的不一样：SOCKS5 解决"转发"，SS 解决"让转发看起来像随机噪声不被识别"

## 为什么 SS 曾统治翻墙十年

- **轻量**：比 VPN 协议简单得多，实现几百行
- **无特征**：加密流量像随机数据——不像 OpenVPN 有明显握手特征
- **生态**：机场时代的默认协议，所有客户端都支持

## SS 的现在：不是不能用，是别首选

- **主动探测**可以识别它：审查方发探针包，看服务器反应是不是 SS 行为
- **改进版**：SS-2022 修了加密套件和防重放，但本质特征仍在
- **2027 定位**：遗留协议——机场仍会发 SS 节点（兼容性好），但首选该是 VLESS+Reality/Hysteria2 这类更强的

## 什么时候用哪个

- **SOCKS5**：本地应用接代理的入口（`127.0.0.1:1080`）——现代客户端都暴露本地 SOCKS5 给应用
- **Shadowsocks**：机场节点遗留兼容——SS-2022 可继续用，裸 SS 慎选
- **客户端**：[AirLane](/download) 同时支持本地 SOCKS5 入口和 SS/SS-2022 节点出站——入口出口分工明确

相关阅读：[SOCKS5 是什么](/blog/what-is-socks5-proxy) · [协议全景](/blog/vpn-protocols-2027) · [SSR 已淘汰](/blog/vpn-protocols-2027)
