# 代理客户端是什么？新手完全指南

代理客户端是装在你设备上的软件，负责**接管流量、按规则转发到代理服务器**。如果说代理服务器是"中转站"，代理客户端就是"调度中心"——决定哪条流量走哪条路、用什么协议、走哪个节点。

---


![本文速览 — 代理客户端是什么？新手完全指南](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-a-proxy-client/points.zh.svg)

## 代理客户端 vs VPN：先有客户端还是先有协议？

经常混淆的一组关系：

| | 代理客户端 | VPN |
| --- | --- | --- |
| 本质 | 流量调度软件（不含服务器） | 整套服务（客户端+服务器+协议打包卖给你） |
| 服务器 | 你自己接入（订阅/自建） | 服务商自带 |
| 协议 | 支持多种（VLESS/Hysteria2/Trojan/SS…） | 通常固定几种（WireGuard/OpenVPN） |
| 典型代表 | sing-box、mihomo(Clash)、v2rayN、AirLane | ExpressVPN、MirrorSpeed |

一句话：**VPN 是成品，代理客户端是引擎**——引擎需要配燃料（节点/订阅）。

## 代理客户端干什么

1. **接管流量**：通过虚拟网卡（TUN）或系统代理设置，把所有或指定流量截获
2. **按规则分流**：这个域名走代理、那个域名直连、这个 App 走美国、那个走日本
3. **协议封装**：把你的流量按节点协议（VLESS、Hysteria2、Trojan…）加密伪装后发出
4. **节点调度**：订阅自动更新、延迟测试、故障切换

## 三代代理客户端的演化

| 代际 | 代表 | 特点 |
| --- | --- | --- |
| 第一代：单协议客户端 | Shadowsocks-Windows、v2rayN | 一个客户端一种协议，朴素直接 |
| 第二代：规则代理 | Clash/mihomo | 配置文件驱动，规则+代理组体系成熟，生态庞大 |
| 第三代：编排平台 | **sing-box 内核 + AirLane 类 GUI** | 多协议通用内核 + 可视化策略树 + 可观测性 |

第二代把"规则引擎"带进来，第三代把"规则从配置文件变成可视化产品"——这是 AirLane 的定位：sing-box 内核负责协议覆盖，策略树负责把编排变成普通人能用的东西。

## 什么时候你需要代理客户端

- 有机场订阅或自建节点 → 需要客户端消化这些资源
- 需要精细分流（AI 走美区、国内直连、流媒体走解锁区）→ 规则引擎
- 需要多个协议/节点混合用 → 多协议内核
- 需要看到"这条流量实际怎么走的" → 可观测性

不需要客户端的场景：只想一键上网 → 用一体化 VPN（[MirrorSpeed](https://www.mirrorspeed.com/)）。

## 怎么选

- **有订阅+想省心**：[AirLane](/download)——订阅一键导入，策略树可视化，38+ 协议全支持
- **有订阅+愿意写 YAML**：mihomo/sing-box 原版配置文件
- **没有订阅+不想折腾**：一体化 VPN 更适合

相关阅读：[sing-box 是什么](/blog/what-is-sing-box) · [TUN 模式](/blog/what-is-tun-mode) · [代理订阅](/blog/what-is-proxy-subscription)
