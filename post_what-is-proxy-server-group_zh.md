# 代理服务器组是什么

代理服务器组（proxy group / outbound group）是**节点的逻辑分组**——把几十个节点按"用途"归类成几个组，规则只写"走美国组"而不是"走 us-01 这台服务器"。它是节点管理的抽象层：节点会死，组不会。

---


![本文速览 — 代理服务器组是什么？它是怎么工作的](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-proxy-server-group/points.zh.svg)

## 为什么要分组

不分组时规则长这样：

```
netflix → us-node-01
openai → us-node-01
```

`us-node-01` 挂了，所有指向它的规则全废，得一个个改。

分组后：

```
netflix → [美国组]     ← 组内自动选活节点
openai → [美国组]
```

`us-node-01` 挂了，组内还有 `us-node-02/03/04`——**流量无感切换，规则不用动**。组的本质是"节点的容错层"。

## 常见的组类型

sing-box 里组就是特殊 outbound：

| 类型 | 行为 | 场景 |
| --- | --- | --- |
| `selector` | 手动选一个节点 | GUI 下拉菜单，你想"就用这台" |
| `urltest` | 定时测速自动选最快 | 默认场景，交给机器 |
| `fallback` | 首节点挂了自动切下一个 | 优先级明确的备用链 |

Clash 里还多一个 `load-balance`（负载均衡），sing-box 用 urltest 近似覆盖。

## 组的典型组织方式

按**地理**：

```
[美国组] = us-01, us-02, us-03
[日本组] = jp-01, jp-02
[香港组] = hk-01, hk-02, hk-03, hk-04
```

按**用途**：

```
[流媒体组] = 解锁Netflix的节点（可能跨地区）
[AI组] = 低延迟+AI服务可达的节点
[下载组] = 带宽大不在意延迟的节点
```

按**质量**：

```
[高速组] = urltest 自动选
[备份组] = fallback 手动兜底
```

## 组的组合：策略树

组的真正威力在**嵌套和组合**——sing-box 的 selector/urltest 内部还能套别的组：

```
[AI流量] → selector([
    urltest(美国组),    ← 平时用最快的美国节点
    fallback(日本组),   ← 美国全挂时退到日本
    direct             ← 全挂直连兜底
])
```

这就是"策略树"的雏形——流量按条件走分支，每个分支有自己的选择逻辑。原文 Clash 的"策略组嵌套"在 sing-box 里就是 outbound 组合。

## AirLane 的出口池 = 服务器组的可视化

[AirLane](/download) 把"组"做成**出口池**（exit pool）：

- 节点按标签/地区/用途归类成池
- 池有自己的选择策略（延迟感知/健康感知/手动/负载均衡）
- 策略树的叶子节点指到池，不是具体节点
- 节点池可视化管理：哪台活、哪台慢、哪个池该加节点，一眼看清

- 节点掉线时，策略树不需要任何修改——池内自动 failover

这正是"节点会死、组不会"的产品化体现：你配置的是拓扑和策略，不是具体 IP。

相关阅读：[什么是代理节点](/blog/what-is-a-proxy-node) · [sing-box 入站出站](/blog/sing-box-inbounds-outbounds) · [什么是代理链](/blog/what-is-proxy-chaining)
