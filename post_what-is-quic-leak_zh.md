# VPN 知识扫描贴：什么是 QUIC 泄漏

QUIC 泄漏 = **浏览器悄悄把流量切换到 HTTP/3 走 UDP，绕过只接管 TCP 的代理或 VPN**——你以为开了全局代理，`ipleak.net` 也显示代理 IP，但访问 Google、YouTube、Cloudflare 系站点时，真实 IP 却在直连裸奔。这是三种泄漏里最隐蔽的一种：DNS 和 WebRTC 泄漏好歹全程都漏，QUIC 泄漏只在部分站点漏，半开半掩最难察觉。

「VPN 知识扫描贴」系列逐条拆解 VPN 的泄漏盲区——本篇讲最新的 QUIC/HTTP3 泄漏。

---

![本文速览 — VPN 知识扫描贴：什么是 QUIC 泄漏](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-quic-leak/points.zh.svg)

## QUIC 是什么（30 秒版）

QUIC 是 HTTP/3 的传输协议，基于 **UDP** 而不是 TCP。它由 Google 发明、Cloudflare 大力推广，主打握手更快、移动网络切换不掉线。关键行为：**浏览器遇到支持 HTTP/3 的站点会自动升级**——你在地址栏看到的还是同一个网址，底层的传输协议已经从 TCP 悄悄换成了 UDP 443。想深入看协议本身，参考 [QUIC 协议是什么](/blog/what-is-quic-protocol)。

## 为什么会泄漏：TCP 隧道的盲区

绝大多数代理和 VPN 的隧道只接管 TCP：

- HTTP/SOCKS 系统代理——本身就是 TCP 协议，UDP 天然不在管辖范围
- 老式 VPN 隧道——很多实现只对 TCP 做了路由接管，UDP 放任自流
- 部分协议实现——Shadowsocks 等需显式开 UDP relay，没开就等于没管

于是形成一条隐蔽的漏出路径：你的 HTTP/1.1、HTTP/2 流量老老实实走隧道，但只要目标站点支持 HTTP/3，浏览器就自动升级到 QUIC——**UDP 443 流量绕过隧道直接从本机网卡出去**，网站看到的是你的真实 IP。

![QUIC 泄漏路径示意：HTTP/2 走 TCP 隧道，HTTP/3 自动升级走 UDP 绕过隧道把真实 IP 直送网站](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-quic-leak/quic-leak.zh.svg)

## 什么时候会漏

| 条件 | 结果 |
| --- | --- |
| 站点支持 HTTP/3（Google 系、YouTube、Facebook、Cloudflare CDN 上的海量站点） | 浏览器自动升级 QUIC，开始漏 |
| 代理/VPN 只接管 TCP | UDP 443 直出本机网卡 |
| 浏览器开了 QUIC（Chrome/Edge/Brave 默认开，Firefox 默认开） | 升级行为自动发生，无提示 |

三个条件同时满足才漏——但现实里这三个条件**恰好都是默认值**，所以大量"我明明挂了代理"的用户正在裸奔而不自知。更麻烦的是它的表现是**混合型泄漏**：访问 Google 真实 IP、访问 GitHub 代理 IP，传统的"查一下 IP 对不对"根本测不出来。

## 怎么检测

最实用的对比测试法：

1. 连上代理/VPN，先访问 `ipleak.net` 记下显示的 IP
2. Chrome 地址栏输入 `chrome://flags`，搜 `quic`，把 **Experimental QUIC protocol 设为 Disabled**，重启浏览器
3. 再刷新 `ipleak.net` 和 Google 系站点：
   - 关掉 QUIC 前后 IP 一致 = 没漏（或者该站本就不走 H3）
   - 关掉 QUIC 后显示的 IP 变了 = 之前 QUIC 在直连
4. 进阶验证：防火墙临时拦掉出站 UDP 443，访问 YouTube——秒开说明走 QUIC；变慢但仍能开说明正确回退到了 TCP/HTTP2

## 怎么堵

|| 方法 | 做法 | 评价 |
| --- | --- | --- |
| 浏览器关 QUIC | `chrome://flags` → Disabled；Firefox `about:config` → `network.http.http3.enable=false` | 治标——只管浏览器，且 QUIC 性能优势没了 |
| 防火墙拦 UDP 443 | 系统/路由器层阻断 UDP 443，强制回退 TCP | 全局生效，但等于放弃 H3 的速度红利 |
| 换支持 UDP 的隧道 | WireGuard、Hysteria2、TUIC 等原生承载 UDP | 协议层根治，性能也好 |
| TUN 模式接管 | 虚拟网卡接管 TCP+UDP 全部流量 | 最彻底——QUIC 想直连也出不去，[AirLane](/download) TUN 模式默认覆盖 |

## TUN 是治本方案

和 WebRTC 泄漏同一个结论：**凡是"应用层代理管不到的流量"，都得靠系统层接管来兜底**。TUN 在网卡层收走所有 IP 包，TCP 也好 UDP 也好，想绕过隧道根本没有路径——QUIC 流量一样走隧道到节点，HTTP/3 的速度优势还保住了。这也是 [TUN 模式](/blog/what-is-tun-mode) 相对系统代理的本质优势之一——细节对比见 [TUN vs 系统代理怎么选](/blog/tun-vs-system-proxy)。

## 相关产品

- **不想折腾**：一体化 VPN [MirrorSpeed](https://www.mirrorspeed.com/) 隧道原生覆盖 UDP，不用关心 QUIC 漏不漏——全流量本来就都在隧道里，免费档可先用
- **想看+想控**：[AirLane](/download) TUN 模式系统级接管全部 TCP/UDP，配合「流量转发路径」可视化，某条连接到底有没有走隧道一目了然

相关阅读：[QUIC 协议是什么](/blog/what-is-quic-protocol) · [UDP DNS 泄漏](/blog/what-is-a-dns-leak) · [WebRTC 泄漏](/blog/webrtc-leak-explained) · [TUN vs 系统代理](/blog/tun-vs-system-proxy)
