# sing-box 是什么？通用代理平台完全指南

sing-box 是 **SagerNet 团队开发的通用代理内核**：一个程序原生支持几十种协议（VLESS、Hysteria2、Trojan、Shadowsocks、WireGuard…），把"代理协议"从"选一个客户端"变成"改一行配置"。2023 年后成为多协议客户端的主流底层——AirLane 的内核就是它。

---


![本文速览 — sing-box 是什么？通用代理平台完全指南](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-sing-box/points.zh.svg)

## 定位：不是客户端，是"内核"

先分清 sing-box 和你日常用的客户端的关系：

- **sing-box 本身是命令行程序**：读 JSON 配置、跑代理转发，没有界面
- **GUI 客户端建立在它之上**：把配置和交互包装成产品——[AirLane](/download)、sing-box 官方 GUI、各类 sing-box 客户端都是它的壳
- 类比：sing-box 是引擎，客户端是装了这台引擎的车

## 为什么它赢了

| 维度 | sing-box | 上一代（Clash/mihomo） |
| --- | --- | --- |
| 协议覆盖 | 38+ 原生（VLESS/Reality、Hysteria2、TUIC、Trojan、SS/SSR、WireGuard…） | 主流几个 + 插件 |
| 架构 | 统一内核——协议是配置项不是插件 | 每协议独立实现 |
| 入站/出站模型 | 统一抽象——任何协议任何方向 | 按协议分开处理 |
| DNS | 完整 DNS 子系统（Fake-IP、分流解析、DoH/DoT） | 相对简单 |
| 路由 | 强大规则引擎（域名/IP/GeoIP/规则集/进程） | Clash 兼容规则 |

关键差异在**协议当配置而不是功能**：想加一个 Hysteria2 节点，改一行 JSON 就有了——不用装新客户端不用等版本更新。

## 核心概念速览

```
inbound（入站）  ──> route（路由规则） ──> outbound（出站）
本地接收流量        决定走哪个出站         实际转发（节点协议）
```

- **inbound**：流量从哪进来（TUN、SOCKS5、HTTP、mixed、tun 虚拟网卡）
- **route**：路由规则——按域名/IP/GeoIP/进程名匹配流量分配到哪个出站
- **outbound**：流量去哪（节点协议、直连、block、DNS 模块）

## 谁能用

- **写配置党**：直接配 JSON，文档在 sing-box.sagernet.org
- **GUI 用户**：用基于它的客户端——[AirLane](/download) 把 sing-box 的能力包装成可视化策略树，不写 JSON 也能用全部功能
- **开发者**：作为网络组件嵌入自己的应用

## 和 AirLane 的关系

AirLane = sing-box 内核 + 可视化编排层：

- sing-box 负责**协议覆盖和转发性能**（38+ 协议、TUN、Fake-IP、规则引擎）
- AirLane 负责**把这些能力变成产品**（策略树、订阅导入、健康检测、决策追踪、Mesh）

你得到的是 sing-box 的全部能力，但交互是产品而不是配置文件。

## 替代方案

- 原生态 sing-box：裸 JSON 配置，适合深度定制
- mihomo（Clash 系）：规则生态庞大，YAML 配置
- 一体化 VPN：[MirrorSpeed](https://www.mirrorspeed.com/)——不想碰协议的零配置选项

相关阅读：[sing-box 配置入门](/blog/sing-box-configuration-guide) · [sing-box vs Clash](/blog/sing-box-vs-clash-2027) · [代理协议全景](/blog/vpn-protocols-2027)
