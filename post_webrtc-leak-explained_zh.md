# VPN 知识扫描贴：什么是 WebRTC 泄漏

WebRTC 泄漏 = **浏览器的实时通信功能绕过 VPN，直接暴露你的真实 IP**。WebRTC 为了建点对点音视频连接，会收集本机所有网卡的 IP（包括局域网 IP 和公网 IP）——这个查询不经过 HTTP 代理，VPN/代理防护形同虚设。

「VPN 知识扫描贴」系列逐条拆解 VPN 的泄漏盲区——本篇讲最容易被忽略、但泄漏最直接的 WebRTC。

---


![本文速览 — WebRTC 泄漏 IP 是什么？怎么检测](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/webrtc-leak-explained/points.zh.svg)

## 为什么 WebRTC 会泄漏

WebRTC 是浏览器内置的视频通话技术（Google Meet、Discord 网页版都在用）。建立 P2P 连接需要知道"你能被谁直接连到"——所以它枚举本机所有候选地址（ICE candidates）：本地 IP、NAT 公网 IP、中继 IP。

问题：**这个枚举发生在浏览器层面，不走 HTTP 代理**。SOCKS5/HTTP 代理拦截不到它——你的代理配置管不到 WebRTC 的 UDP 流量。结果：浏览器表面是代理 IP，WebRTC 接口却把你的真实 IP 拱手交出，网站一行 JS 就能拿到。

![WebRTC 泄漏路径示意：HTTP 走隧道拿到代理 IP，ICE 枚举绕过代理把真实 IP 直送网站](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/webrtc-leak-explained/webrtc-leak.zh.svg)

## 泄漏什么

- **公网 IP**（最致命的）：你的真实身份暴露
- **局域网 IP**：`192.168.x.x` 之类，可辅助指纹识别
- **IPv6 地址**：未禁用 IPv6 时同样枚举

## 怎么检测

1. 连上 VPN/代理
2. 访问 `ipleak.net`、`browserleaks.com/webrtc` 或 `webrtc.org` 的检测页
3. 看显示的 IP：
   - ✅ 只显示 VPN/代理 IP + 本地网卡 IP = 安全
   - ❌ 显示你的真实公网 IP = 泄漏

## 怎么防护

| 方法 | 做法 | 适用 |
| --- | --- | --- |
| 关闭 WebRTC | Firefox: `about:config` → `media.peerconnection.enabled=false`；Chrome 需插件 | 彻底但影响通话网页 |
| 浏览器扩展 | WebRTC Leak Prevent、uBlock Origin 的 WebRTC 选项 | 按需开关，灵活 |
| 系统级接管 | TUN 模式代理接管整机流量，WebRTC 也走隧道 | 最干净的根治——[AirLane](/download) TUN 模式默认覆盖 |
| 禁用 IPv6 | 系统层关掉 IPv6 减少候选地址 | 辅助 |

## TUN 模式：根治方案

浏览器层的修补只能堵浏览器这一个口子——其他应用（Discord 桌面版、会议软件）同样有 WebRTC 或类似的 P2P 地址暴露。**TUN 模式代理在系统网卡层接管全部流量**，任何应用的 UDP 请求都走隧道，泄漏从根上消失。这是 AirLane 等现代代理客户端相比浏览器插件代理的本质优势。

## 相关产品

- 不折腾方案：[MirrorSpeed](https://www.mirrorspeed.com/) 隧道内 DNS + 应用层覆盖
- 根治方案：[AirLane](/download) TUN 模式系统级接管

相关阅读：[UDP DNS 泄漏](/blog/what-is-a-dns-leak) · [QUIC 泄漏](/blog/what-is-quic-leak) · [TUN 模式是什么](/blog/what-is-tun-mode)
