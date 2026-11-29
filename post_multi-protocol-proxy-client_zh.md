# 什么是多协议代理客户端

多协议代理客户端 = **一个客户端同时支持多种代理协议**（VLESS、Hysteria2、Trojan、Shadowsocks、WireGuard…）——不再一个协议装一个软件，而是一个内核调度所有协议，按流量类型选最合适的。

![Multi-Protocol Proxy Client](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/multi-protocol-proxy-client/cover.zh.svg)

---

## 为什么单协议客户端被淘汰

早期生态是一个协议一个客户端：Shadowsocks-Windows 跑 SS、v2rayN 跑 VMess、单独装 Trojan。问题随演化暴露：

- **协议有生命周期**：SS 被探测、VMess 被识别、Reality 上位——客户端跟着换，用户反复折腾
- **机场多协议混发**：现在一个订阅里常有 SS + VLESS + Hysteria2 混合节点，单协议客户端吃不下
- **网络环境差异**：同一协议在不同网络表现天差地别，需要随时切换

多协议客户端把协议从"选一个"变成"全都有、随时换"——协议变成可插拔的传输层，不再是绑死的产品形态。

## 两代多协议实现

| 代际 | 代表 | 思路 |
| --- | --- | --- |
| 内核+插件式 | Clash、mihomo | 每个协议单独实现，统一规则引擎调度 |
| 统一内核式 | **sing-box** | 一个通用内核原生支持所有协议，协议只是配置项 |

sing-box 的"通用内核"思路是 2023 年后的方向：协议差异被收敛到配置层，底层是统一的路由/出站/入站引擎——这正是 [AirLane](/download) 采用的内核。

## 多协议的实际价值

### 协议轮换对抗识别

敏感时期协议被批量识别时，VLESS→Reality→Hysteria2 切换即恢复——多协议客户端让"备用协议"从建议变成内置能力。

### 按流量分配协议

```
AI 工具    → VLESS+Reality（隐蔽稳定）
流媒体     → Hysteria2（快）
国内站点   → 直连
P2P/下载   → WireGuard 节点
```

不同需求用不同协议——这在单协议时代要装四个客户端。[AirLane](/download) 的策略树把这套编排可视化：拖一条规则就给一类流量指定协议和出口池。

### 订阅全兼容

机场发的任何节点（无论它选了什么协议）都直接导入即用——不再有"这个节点我这个客户端不支持"的拒绝。

## 怎么选

- **订阅混合协议 + 要控制**：[AirLane](/download)（sing-box 内核，38+ 协议）
- **写配置文件党**：mihomo/sing-box 原版
- **不想懂协议**：一体化 VPN（[MirrorSpeed](https://www.mirrorspeed.com/)）把协议选择藏在后面

相关阅读：[sing-box 是什么](/blog/what-is-sing-box) · [2027 协议全景](/blog/vpn-protocols-2027) · [代理客户端](/blog/what-is-a-proxy-client)
