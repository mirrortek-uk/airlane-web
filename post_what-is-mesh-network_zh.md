# Mesh 网络是什么：实用入门

Mesh 网络是**设备间直接互联、多路径转发、无中心节点**的拓扑——传统网络是"所有设备连一个中心路由器"，Mesh 是"每个设备都能和其他设备直连，流量按当前最优路径走"。它是 AirLane Mesh 组网的底层思想，也是现代 VPN（Tailscale/ZeroTier 系）的基础。

---


![本文速览 — Mesh 组网是什么？实用入门](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-mesh-network/points.zh.svg)

## 星型 vs Mesh

**传统星型拓扑**：

```
   A ─┐
   B ─┼─ [中心路由器/服务器] ── 所有流量必经
   C ─┘
A 和 B 通信：A → 中心 → B
中心挂了 = 全网瘫痪
```

**Mesh 拓扑**：

```
   A ──── B
   │  ╲  ╱ │
   │   ╳   │      每台设备都能直连其他设备
   │  ╱ ╲  │
   D ──── C
A 和 B 通信：A → B（直连）或 A → C → B（经 C 中转）
任何一台挂了，其他路径还能通
```

## Mesh 的三个核心特征

| 特征 | 说明 |
| --- | --- |
| **去中心化** | 没有"服务器"概念，每个节点平等 |
| **多路径** | A→B 有多条可能路径，按延迟/可用性动态选 |
| **自愈合** | 节点掉线自动绕路，不用人工干预 |

## Mesh 网络的现实形态

### 家用 Wi-Fi Mesh

最常见的大众 Mesh——多个路由器节点互联：

```
[主路由] ── Mesh ── [客厅节点] ── Mesh ── [卧室节点]
```

解决大户型覆盖死角——你移动时设备自动切到信号最强的节点。

### Mesh VPN（设备级）

Tailscale/ZeroTier 这类——**你的笔记本、手机、NAS、服务器互相直连成一个私有网络**：

```
笔记本 ── WireGuard 直连 ── NAS
   │
手机 ── WireGuard 直连 ── VPS
```

不管设备在地球的哪个角落，它们像在同一个局域网——**底层是 WireGuard + 分布式密钥管理 + NAT 穿透**。

### 无线 Mesh（工业/物联网）

Zigbee、Thread、LoRaWAN——传感器间自组网。不是我们要讲的 Mesh。

## Mesh VPN 的工作方式（Tailscale 为例）

1. **控制平面**：中央协调服务器（coordination server）管理设备注册、密钥分发、NAT 穿透策略——**只控制，不过流量**
2. **数据平面**：设备间直接 WireGuard 加密隧道——流量不经过控制服务器
3. **NAT 穿透**：STUN/DERP 中继 + UDP 打洞——大多数情况能直连，打不通走 DERP 中继

**"控制集中、数据分散"**——这是现代 Mesh VPN 的标准架构。

## Mesh 用在什么场景

- **远程访问家里设备**：笔记本 → 家里 NAS/摄像头，不用端口映射
- **多设备互联**：手机 + 笔记本 + 服务器组成一个"虚拟内网"
- **替代传统 VPN**：不再"拨进公司 VPN"单点，而是设备间任意直连
- **混合云组网**：多台 VPS + 本地设备组成一个私有网络

## AirLane 的 Mesh 组网

[AirLane](/download) 的 Mesh 是**代理 + Mesh 的混合体**：

- **设备互联**：多台跑 AirLane 的设备组成私有 mesh——就像 Tailscale，但出口可选
- **组网 + 分流一体化**：mesh 内部的流量可以按策略树分流——"访问家庭 NAS 走 mesh 直连、上公网走代理节点"
- **WireGuard 底层**：Mesh 内传输基于 WireGuard，加密现代、性能好
- **出口共享**：一台设备的出口节点可共享给 mesh 里其他设备——"手机走笔记本的代理出口"是天然用法

和 Tailscale 的区别：**AirLane 的 Mesh 不是为了"设备互通"而互通，是"互通 + 可控路由"**——mesh 内部流量也走策略树。

## Mesh 的边界

- **依赖控制平面**：Tailscale 类方案的协调服务器是单点（虽然不过流量，但服务挂了新设备进不来）
- **NAT 打洞有失败率**：极端对称 NAT 下只能走中继，性能下降
- **规模有限制**：几十台设备以内没问题，上千台 mesh 全互联会有广播风暴问题

Mesh 不是"更好的网络"，是"**另一种网络组织方式**"——适合设备互联、远程访问、分布式协作的场景。要"全公司集中管控"反而传统架构更顺。

相关阅读：[Mesh VPN vs 传统 VPN](/blog/mesh-vpn-vs-traditional-vpn) · [多节点架构](/blog/multi-node-proxy-architecture) · [什么是 TUN 接口](/blog/what-is-tun-interface)
