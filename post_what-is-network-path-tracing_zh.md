# 网络路径追踪是什么，有什么用

路径追踪（path tracing / traceroute）是**看清你的包经过了哪些路由器**的诊断技术——不是"到不到"，是"怎么走到的"。`traceroute google.com` 显示你的包从你电脑出发，经过本地网关、ISP、骨干网、国际出口、目标 IDC，跳数清楚、每跳延迟清楚。它是排查"慢在哪一跳"和"路由是否最优"的唯一手段。

---


![本文速览 — 网络路径追踪是什么？有什么用](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-network-path-tracing/points.zh.svg)

## traceroute 的原理：TTL 的妙用

IP 包头有个字段叫 **TTL（Time To Live）**——每经过一个路由器减 1，减到 0 包被丢弃并回发一个 "Time Exceeded" 通知。traceroute 就是**故意从 TTL=1 开始发，逐次 +1**：

```
TTL=1 → 第一个路由器减到 0 → 回 "到不了" + 路由器 IP → 第 1 跳
TTL=2 → 第二个路由器减到 0 → 第 2 跳
...
TTL=N → 到达目标 → 目标回响应 → 路径结束
```

**每跳的"我过不去"通知里带着那台路由器的 IP**——你的包走过了谁，谁就主动报信。这是网络协议设计里的天才漏洞利用。

## 怎么看 traceroute 输出

```
traceroute to google.com:

 1  192.168.1.1      1.2ms   ← 本地网关
 2  100.64.x.x       4.5ms   ← ISP 接入
 3  202.97.x.x      12.3ms   ← 骨干网
 4  59.43.x.x       45.2ms   ← 国际出口
 5  * * *                    ← 防火墙/不回 ICMP（不代表死了）
 6  72.14.x.x      152.1ms   ← Google 骨干
 7  142.250.x.x    148.9ms   ← 目标
```

读法：

- **每跳一行**，时间是 RTT（往返）
- **跳数即路径长度**——7 跳比 12 跳通常更优
- **`* * *`** 表示那跳不回 ICMP——不是"死"，是"不回信"
- **某跳突然延迟暴涨**——瓶颈就在那里（如第 5→6 跳是跨洋段）

## mtr：traceroute 的进化版

`mtr`（My Traceroute）把 traceroute 和 ping 合体——**持续探测每一跳**，显示每跳的延迟、抖动、丢包：

```
mtr google.com:
HOST           Loss%   Snt   Last   Avg  Best  Wrst StDev
1. router       0.0%   100   1.2    1.4   0.9   3.2   0.4
2. isp-gw       0.0%   100   4.5    5.1   3.8  12.4   1.2
3. backbone     2.0%   100  15.2   18.4  12.1  45.7   6.8   ← 这跳有 2% 丢包
```

**mtr 是定位"问题在哪一跳"的王者工具**——traceroute 是快照，mtr 是视频。

## traceroute vs ping vs mtr

| 工具 | 回答什么 | 何时用 |
| --- | --- | --- |
| `ping` | 通不通 + 延迟多少 | 快速验证可达性 |
| `traceroute` | 走哪条路 + 每跳延迟 | 诊断慢在哪 |
| `mtr` | 每跳延迟+抖动+丢包 | 定位问题跳 + 长期观察 |

## traceroute 能看到/不能看到什么

**能看到**：

- 包经过的路由器（回了 ICMP 的）
- 每跳延迟、抖动、丢包（mtr）
- 路径跳数、是否绕路

**看不到**：

- 不回 ICMP 的路由器（很多骨干网设备静默）
- 反向路径（你→目标的来回可能走不同路——traceroute 只显示去程）
- 应用层性能（路径通不代表服务快）

## traceroute 在代理场景的用处

**诊断节点路径**：

```
traceroute <节点IP>
```

能看出你的流量到节点走了什么路——绕远路（比如经欧洲中转到美国节点）的节点就算"ping 通"也会慢。

**对比不同节点**：

```
traceroute hk-node   # 8 跳
traceroute jp-node   # 11 跳
traceroute us-node   # 15 跳 ← 跳数多通常 RTT 高
```

**验证路由优化**：换节点前后跑 mtr，看路径和延迟是否改善。

## 路径追踪的局限

- **ICMP 被过滤**：很多核心路由器不回 TTL Exceeded——`* * *` 是常态
- **反向路径不可见**：你去程走的是 A-B-C，回程可能是 C-X-A——不对称路由时 traceroute 只告诉你一半
- **MPLS/隧道隐藏跳数**：运营商内部用隧道，外层看是"一跳"，内层可能过了 5 个路由器
- **应用层无关**：路径再短服务慢还是慢——traceroute 只管网络层

## AirLane 的路径诊断

[AirLane](/download) 的诊断工具内置 traceroute/mtr 功能：

- 一键对节点跑 mtr——看"你到这台节点"的完整路径
- 可视化路径图——每一跳标地理位置和运营商
- **跨节点对比**：把多台候选节点的路径并排看——选路径最优的
- 内嵌在节点详情里——不用开终端

路径追踪让你**从"连接通不通"升级到"连接走得好不好"**——这是从"用户"到"网络工程师"的第一步。

相关阅读：[网络延迟](/blog/what-is-network-latency) · [抖动 vs 延迟 vs 丢包](/blog/jitter-vs-latency-vs-packet-loss) · [多节点架构](/blog/multi-node-proxy-architecture)
