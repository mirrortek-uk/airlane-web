# 规则路由是什么：实用指南

规则路由（rule-based routing）是代理客户端的核心能力——**按"流量的特征"决定每条连接走哪条出路**：域名是 `google.com` → 走美国节点；是 `baidu.com` → 直连；是广告域名 → 直接丢弃。它把代理从"全局开关"变成"按流量精修的调度系统"。

---


![本文速览 — 规则路由是什么？实用指南](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-rule-based-routing/points.zh.svg)

## 没有规则时：两种极端

早期代理只有两种模式：

- **全局代理**：所有流量都走节点——国内网站也绕美国一圈，慢且费流量
- **全局直连**：什么都不代理——要翻墙时手动开关

规则路由的出现让"该走代理的走、不该走的不走"成为自动行为——**一次配置，长期无感**。

## 规则的样子

一条规则 = **匹配条件 + 动作**：

```
domain(google.com)      → proxy-us
domain-suffix(baidu.com) → direct
geoip(cn)               → direct
domain-keyword(ads)     → block
process-name(chrome.exe) → proxy-jp
port(22)                → direct
```

**按顺序匹配，第一条命中的规则生效**——规则顺序就是优先级。

## 匹配维度

现代客户端（sing-box/Clash/AirLane）能按这些特征匹配：

| 维度 | 例子 | 说明 |
| --- | --- | --- |
| **域名** | `domain`、`domain-suffix`、`domain-keyword` | 最常用，Fake-IP 模式下精准 |
| **IP/网段** | `ip-cidr`、`geoip` | IP 直连应用、地域分流 |
| **端口** | `port`、`port-range` | 22 直连、443 走代理 |
| **协议** | `network(tcp/udp)`、`protocol(bittorrent)` | UDP 分流、BT 识别 |
| **进程** | `process-name`、`process-path` | Windows 上按 exe 分流 |
| **用户/接口** | `user`、`interface` | 多用户/多网卡场景 |

## 动作类型

- `direct`：直连不走代理
- `proxy`/`selector(组)`：走代理/指定节点组
- `block`：黑洞（广告/恶意域名）
- `dns-out`：DNS 查询专用
- `reject`：直接拒绝连接（比 block 更主动）

## 规则集的威力：社区维护的规则库

手写规则太累——社区有现成的规则集（rule-set）：

- **geosite**：按域名分类（`geosite-google`、`geosite-cn`、`geosite-ads`）
- **geoip**：按 IP 归属地（`geoip-cn`）
- **专用列表**：流媒体解锁列表、AI 服务列表、广告域名库

sing-box 时代规则集是二进制 SRS 文件（远胜 Clash 的 YAML 大列表——加载快、可远程更新）。

## 典型规则栈

一个合理的国内用户规则配置长这样（从上到下）：

```
1. 广告域名           → block
2. 公司内网/IP 直连   → direct
3. 国内域名/IP        → direct
4. AI 服务            → 美国组
5. 流媒体             → 解锁组
6. 其他国外           → 自动选择组（urltest）
7. 兜底               → direct
```

规则越靠上越具体、越靠下越兜底——**"具体优先、通用兜底"是规则排序的基本原则**。

## 规则路由的工程问题

- **规则顺序即语义**：顺序错了优先级就错——`block` 放最后等于白配
- **规则集版本**：geosite/geoip 会更新，旧库可能误杀或漏杀
- **Fake-IP 配套**：域名规则依赖客户端拿到域名——没有 Fake-IP/sniffing 时只能按 IP 粗分
- **性能**：几千条规则匹配每条连接——规则集二进制化（SRS）和预编译是关键

## AirLane 的策略树 = 可视化的规则路由

[AirLane](/download) 把这套"规则列表"做成了**策略树**：

- 每个节点是匹配条件（域名/IP/进程/协议…），分支是动作
- 拖拽分支调整优先级——不用记"越上越优先"，树结构天然表达
- 内置规则集自动更新——geosite/geoip 远程拉取，不用手动维护
- **决策追踪**：每条连接显示"它命中了哪条规则"——排错不用猜

策略树本质就是把 sing-box 的 `route.rules` 数组变成图——同样的逻辑，可理解的形态。

相关阅读：[分流是什么](/blog/what-is-split-routing) · [域名分流](/blog/domain-based-routing) · [sing-box 配置](/blog/sing-box-configuration-guide)
