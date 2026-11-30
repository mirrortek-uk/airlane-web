# Trojan 代理协议是什么

Trojan 是一个**把代理流量完全伪装成 HTTPS 网站访问**的代理协议——客户端和服务器跑正常的 TLS 握手，握手完成后把代理数据当 HTTPS 内容传。审查者看到的是"和某个网站的标准 HTTPS 会话"，协议本身不留指纹。

---


![本文速览 — Trojan 代理协议是什么？它是怎么工作的](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-trojan-proxy/points.zh.svg)

## 先澄清：Trojan ≠ 木马病毒

这个名字是作者开的玩笑——**"最危险的地方就是最安全的地方"**。Trojan 协议的设计哲学是"藏在 HTTPS 里"（像特洛伊木马藏士兵），所以叫 Trojan。**它是合法的代理协议，和恶意软件同名而已**——这是最容易被误解的点，甚至有技术文章把它写成了病毒分析。

## 工作原理

```
客户端                    服务端（伪装网站）
  │  TLS ClientHello  →
  │  ← TLS ServerHello + 真证书（真网站的证书）
  │  真 TLS 握手完成     │
  │                    │
  │  [代理数据当 HTTPS 内容发]
  │  trojan:// 认证头 + 目标地址 + 数据
  │                    │
  └─→ 服务端解密认证 → 转发到真实目标
```

关键设计：

- **完整的真实 TLS**：不是模拟，是跑一遍正常握手，服务端持有真域名证书
- **认证藏在握手后**：TLS 建立后第一个数据包是密码哈希——错了就当正常 HTTPS 请求处理（回落到伪装网站）
- **失败回落**：密码错误或探测请求 → 服务端把这个连接当普通 HTTPS 交给背后的 Nginx/网站——**探测者看到的就是一个正常网站**

## 为什么 Trojan 曾经是最强伪装

在 Trojan 之前，SS/VMess 的 TLS 是"套在代理上"（TLS-in-proxy），证书是自签或 Let's Encrypt 临时签的——主动探测能发现"这个'网站'背后没有真实内容"。

Trojan 的做法反过来——**代理藏在真实 HTTPS 后面**：

- 服务端真的运行一个网站（Nginx 托管）
- 只有知道密码的客户端发对认证头才被识别为代理
- 探测者扫端口 → 看到的就是那个网站 → 无法分辨

这招叫 **"完全伪装"（full camouflage）**。

## Trojan vs 其他协议

| | SS | VMess+TLS | Trojan |
| --- | --- | --- | --- |
| 伪装层次 | 随机噪声 | TLS 包装 | **真实 HTTPS 后端** |
| 证书 | 无 | 自签/临时 | **真证书（网站持有）** |
| 探测应答 | 超时/拒绝 | 协议特征 | **回落到真网站** |
| 抗主动探测 | 弱 | 中 | **强** |

## Trojan 的局限（2027 视角）

- **UDP 支持弱**：原生 TCP 协议，UDP-over-TCP 补丁不成熟——游戏/QUIC 场景不合适
- **Reality 上位**：VLESS+Reality 把"借真网站证书"做得更极致（连证书都不用自己有），Trojan 的"要真站点+真证书"显得重
- **生态仍在**：机场依然广泛提供 Trojan 节点，兼容性没问题

## 什么时候用 Trojan

- **节点服务端就是 Trojan**：很常见，机场存量大
- **TCP 场景**：网页浏览、API、非实时流量
- **Reality 节点的备份**：Reality 不可用时 Trojan 是合格的备胎

[AirLane](/download) 原生支持 Trojan——订阅里的 Trojan 节点直接进出口池，和其他协议统一调度。

## 2027 年的定位

Trojan 是"完全伪装"思路的开创者，理念被 VLESS+Reality 继承并发扬。**它不是过时，是被同思路的更强者超越**——就像 iPhone 发布后 Android 依然伟大。现在选协议优先考虑 Reality/Hy2，Trojan 作为兼容性备选长期存在。

相关阅读：[VLESS vs VMess](/blog/vless-vs-vmess) · [协议全景 2027](/blog/vpn-protocols-2027) · [什么是代理节点](/blog/what-is-a-proxy-node)
