# VPN 知识扫描贴：什么是 UDP DNS 泄漏（DNS Leak）

DNS 泄漏 = **流量走了隧道，但域名查询还在裸奔**。你访问 google.com 的流量可能加密着，但"查询 google.com 对应哪个 IP"这个动作明文发给了运营商——等于你做的事全藏了，但你要去的目的地全暴露了。因为 DNS 默认走 UDP 53，它也是"UDP 类泄漏"里最经典的一种。

「VPN 知识扫描贴」系列逐条拆解 VPN 的泄漏盲区——本篇从最经典的 DNS 泄漏讲起。

---


![本文速览 — DNS 泄漏是什么？如何预防](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-a-dns-leak/points.zh.svg)

## 为什么会泄漏

DNS 是互联网的电话簿：输入域名前先查它对应哪个 IP。正常情况下 VPN 会把 DNS 查询也塞进隧道；泄漏发生在这些场景：

- **系统 DNS 未接管**：VPN 没正确配置系统 DNS，查询仍走运营商的 DNS 服务器
- **协议不覆盖**：SOCKS5 代理只管 TCP 流量，UDP 的 DNS 查询绕过
- **IPv6 漏网**：VPN 只接 IPv4，IPv6 的 DNS 走默认网卡
- **智能 DNS 分流**：Windows 的 Smart Multi-Homed Name Resolution 并发查询所有网卡——最快的响应（通常是本地 DNS）胜出
- **浏览器 DoH 独立**：浏览器自己跑 DoH 到 Cloudflare，绕过了 VPN 的 DNS 控制

![DNS 泄漏路径示意：网页流量加密走隧道，DNS 查询明文直连运营商；修复后 DNS 在隧道出口解析](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-a-dns-leak/dns-leak-path.zh.svg)

## 怎么检测

1. 连上 VPN/代理
2. 访问 `ipleak.net` 或 `dnsleaktest.com` 的 Extended Test
3. 看 DNS 服务器列表：
   - ✅ 显示 VPN/代理服务器的 DNS（Cloudflare、VPN 自有 DNS）= 无泄漏
   - ❌ 显示你本地运营商的 DNS（电信/联通/当地 ISP）= 泄漏

## 怎么修复

| 层面 | 做法 |
| --- | --- |
| VPN 端 | 用内置 DNS 接管的服务商；检查"DNS leak protection"开关 |
| 系统端 | 手动把网卡 DNS 改 1.1.1.1 / 8.8.8.8 或加密 DNS（DoH/DoT） |
| 客户端端 | AirLane 等现代客户端把 DNS 处理放进代理核心——Fake-IP 模式让查询根本不离开本地，从根上消除泄漏 |
| 浏览器端 | 关掉浏览器独立 DoH（和 VPN DNS 冲突）或统一走同一出口 |

## Fake-IP：比"修复泄漏"更优的思路

传统思路是让 DNS 查询正确走隧道；Fake-IP 思路更彻底——**本地直接回一个假 IP，真正的域名解析在代理服务器端做**。你的设备从头到尾没发过任何 DNS 查询，自然无泄漏可言，还顺带把 DNS 延迟降为零。这是 AirLane、mihomo 等现代代理客户端的标准做法。

## 相关产品

- 一体方案：DNS 处理内置 —— [MirrorSpeed](https://www.mirrorspeed.com/)
- 想看自己的 DNS 到底怎么走：[AirLane](/download) DNS 配置可视化 + Fake-IP 模式

相关阅读：[WebRTC 泄漏](/blog/webrtc-leak-explained) · [QUIC 泄漏](/blog/what-is-quic-leak) · [DNS 劫持](/blog/dns-hijacking-explained) · [Fake-IP 模式](/blog/what-is-fake-ip-dns)
