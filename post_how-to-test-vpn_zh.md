# 怎么检查你的 VPN 是不是真的在工作

三分钟自检法：**查 IP、查 DNS、查 WebRTC、查速度**——四项全过才算 VPN 真在保护你，缺一都是漏洞。

---


![本文速览 — 怎么检查你的 VPN 是不是真的在工作](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/how-to-test-vpn/points.zh.svg)

## 第一步：IP 变了没有（30 秒）

1. 不开 VPN，访问 `ipinfo.io` 或 `ipleak.net`，记录你的真实 IP 和归属地
2. 开 VPN，刷新页面
3. ✅ 显示 VPN 服务器的位置和 IP = IP 隐藏生效
   ❌ 还是你的真实 IP = VPN 没接管流量

## 第二步：DNS 泄漏（1 分钟）

同一检测页（`ipleak.net` 或 `dnsleaktest.com` Extended Test）看 DNS 服务器：

- ✅ 显示 VPN 服务商/Cloudflare 的 DNS = 无泄漏
- ❌ 显示你本地运营商 DNS = 泄漏——流量加密了，目的地查询还裸奔

详见 [DNS 泄漏](/blog/what-is-a-dns-leak)。

## 第三步：WebRTC 泄漏（30 秒）

同一页面看 WebRTC 部分：显示本地网卡 IP + VPN IP = 安全；显示真实公网 IP = 泄漏。修法见 [WebRTC 泄漏](/blog/webrtc-leak-explained)。

## 第四步：速度和稳定性（1 分钟）

- `speedtest.net` 测速：和裸速对比，>50% 损失说明节点/协议/时段有问题
- `ping` 常用目标：看 RTT 是否可接受（<150ms 一般可用）
- 实际浏览几个目标网站：能不能正常打开、流媒体能不能解锁

## 专项检测

| 你要验证的 | 方法 |
| --- | --- |
| 分流是否生效 | 分流名单内外的网站分别 `ipleak.net` 看 IP 是否不同 |
| Kill Switch 是否生效 | 强杀 VPN 进程后立即刷新 ipleak——显示真实 IP=失效 |
| 特定服务解锁 | 流媒体/AI 服务是否放行（IP 质量相关） |
| IPv6 是否漏网 | `test-ipv6.com` 看 IPv6 是否也走了隧道 |

## 为什么"能连上"不等于"在保护"

VPN 客户端显示"已连接"只代表隧道存在——不代表：

- DNS 走了隧道（可能泄漏）
- WebRTC 被接管（浏览器层面绕过）
- 流量真的加密（老旧/假加密协议）
- 分流规则按你的预期走

这就是要做四项检查的原因：**"已连接"是必要条件，四项全过才是充分条件**。

## 一劳永逸的做法

与其每次手动测，不如让工具告诉你：[AirLane](/download) 连接页直接显示当前出口 IP、DNS 状态、链路追踪——异常一眼可见，健康检测持续测每个出口的实际质量。简单用户用 [MirrorSpeed](https://www.mirrorspeed.com/) 即可——它的连接状态就是实测的出口状态。

相关阅读：[Kill Switch](/blog/vpn-kill-switch-explained) · [代理速度测试](/blog/proxy-speed-test-guide)
