# 故障转移路由是什么，它如何提高可靠性

故障转移路由（failover routing）是**主路径失效时自动切到备用路径**的机制——节点 A 挂了，流量无缝切到节点 B，用户感知不到中断。它是"节点会死"这个现实的产品级解法：不追求"节点不死"，追求"死了也不影响你"。

![Failover Routing](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-failover-routing/cover.zh.svg)

---

## 为什么需要 failover

代理节点的真实可用性远不到 100%：

- **IP 被墙**：最常见的死法，一死死一片
- **服务器宕机**：VPS 重启/超售爆炸/流量超限
- **网络闪断**：中间链路问题，节点本身没死但连不上
- **拥塞**：节点没死但慢到不可用

没有 failover 的客户端体验：**挂一个节点 = 你得手动换**。一天换几次，代理就变成日常工作。

## failover 的核心机制

```
检测：节点 A 健康检查失败（连续 N 次超时/丢包）
  ↓
标记：A 标记为 "down"，从可用列表摘除
  ↓
切换：受影响流量改走备用节点 B
  ↓
恢复：A 恢复后重新加入可用池（可配置 hysteresis 防抖）
```

四个关键组件：**健康检测、摘除策略、切换动作、恢复策略**。

## 健康检测的类型

| 检测方式 | 机制 | 优点 | 缺点 |
| --- | --- | --- | --- |
| **ICMP ping** | ping 节点 IP | 轻量 | 节点 ping 通≠代理可用 |
| **TCP connect** | 连节点端口 | 能测服务端口 | 不测实际代理能力 |
| **URL test** | 经节点访问测试 URL（如 `cp.cloudflare.com`） | 端到端真实 | 有流量开销 |
| **被动检测** | 观察真实流量的失败率 | 零开销 | 发现慢 |

现代客户端（sing-box/Clash.Meta/AirLane）默认用 **URL test**——过节点访问一个轻量 URL，端到端测真实可用性。

## failover 的粒度

**连接级 failover**：新连接走活节点，旧连接让它自然死——最少打扰，最常见。

**会话级 failover**：把已有连接强制迁移到新节点——无缝体验但实现复杂（QUIC 的连接迁移勉强支持）。

**池级 failover**：整个节点池标记为不可用，触发更高层的备用路径——灾难场景。

大多数实现走**连接级**——代价最小，体验也够用。

## failover vs urltest vs fallback

这三个词在客户端里是相关的但不同：

| | failover | urltest | fallback |
| --- | --- | --- | --- |
| 本质 | 容错机制总称 | **按延迟选最快**的组策略 | **按顺序选第一个可用**的组策略 |
| 触发 | 节点失效 | 定期重测 | 当前节点失效 |
| 优选逻辑 | 活就行 | 最快 | 列表顺序优先 |
| 适用 | 所有场景 | 追求速度 | 明确主备关系 |

`urltest` 是 failover 的"智能版"（选最快的活节点）；`fallback` 是 failover 的"朴素版"（按顺序找活的）。

## 防抖与恢复陷阱

**flapping（抖动）**：节点在可用/不可用间反复横跳——流量来回切换体验比卡死还差。

对策：

- **hysteresis**：恢复要连续 M 次检测成功才加回（失败要 N 次才摘除——不对称阈值防抖）
- **恢复延迟**：摘除后强制冷却一段时间再考虑加回
- **半开探测**：恢复初期先用少量流量试，稳了再全量

## AirLane 的 failover 实现

[AirLane](/download) 的 failover 是多层叠加的：

- **健康检测**：URL test 为主，ICMP/TCP 兜底——配置按节点类型自动选
- **池内 failover**：节点死了，池自动换下一个——策略树不用改
- **池间 failover**：池 A 全挂 → 策略树可配"退到池 B"的降级路径
- **协议级 failover**：某协议被 QoS → 自动试备选协议（UDP 不通退 TCP 节点）
- **决策追踪可视化**：failover 事件全记录——"什么时候为什么切换"可查

failover 不是"配一次就完"——是"**持续的节点健康管理**"。配置良好的 failover 让你感知不到节点的生灭。

相关阅读：[代理服务器组](/blog/what-is-proxy-server-group) · [自动选节点](/blog/automatic-proxy-selection) · [负载均衡](/blog/proxy-load-balancing)
