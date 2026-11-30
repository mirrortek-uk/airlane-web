# Fake-IP DNS 模式是什么

Fake-IP 是代理客户端的一种 DNS 应答策略——**对所有 DNS 查询立即返回假 IP（`198.18.0.0/16` 段），同时记住"假 IP ↔ 域名"映射；应用连假 IP 时客户端查表还原域名再分流**。它把"解析"变成了"路由钩子"，DNS 延迟归零且分流精准到域名。

---


![本文速览 — Fake-IP 模式是什么？它是怎么工作的](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-fake-ip-dns/points.zh.svg)

## 它解决的问题

传统模式下 DNS 和分流是**分离的两步**：

```
1. 应用发 DNS 查询 → 真实 DNS 服务器 → 返回真 IP（慢，可能被污染）
2. 应用连真 IP → 客户端截获 → 按 IP 分流
```

问题：

- DNS 查询本身有延迟（100-500ms），拖慢首字节
- 应答可能被污染
- 按 IP 分流不准——一个 IP 可能对应多个域名（CDN）

## Fake-IP 怎么工作

```
应用问：google.com 在哪？
  ↓
客户端（内置 DNS）立刻答：198.18.0.5（假的，本地生成，0ms）
  ↓ 记录映射：198.18.0.5 ↔ google.com
应用连接 198.18.0.5
  ↓ TUN 截获
客户端查映射表：这是 google.com
  ↓
按域名规则分流：google.com → 美国组 → 走代理
  ↓
客户端内部解析真 IP（走加密 DNS/代理）→ 建立真实连接
```

**应用从头到尾没见过真 IP**——它拿到的假地址只是客户端内部的"句柄"。

## Fake-IP 的三个杀手级优点

| 优点 | 说明 |
| --- | --- |
| **DNS 零延迟** | 本地生成应答，应用感知不到解析时间 |
| **免疫污染** | 应答是客户端自己编的，污染无从下手 |
| **精准域名分流** | 分流发生在域名层，不依赖 IP——规则可写 `google.com` 而不是一堆 IP 段 |

CDN 场景尤其受益：`example.com` 对应十几个 IP 时，按域名分流仍然一条规则搞定。

## Fake-IP vs redir-host

Clash 系的另一种模式：

| | Fake-IP | redir-host |
| --- | --- | --- |
| DNS 应答 | 假 IP（本地） | 真 IP（需真实解析） |
| 解析延迟 | 0 | 有 |
| 分流依据 | 域名映射表 | IP（可能不准） |
| 污染风险 | 无 | 有（除非配合 DoH） |
| 兼容性 | 极好（应用不知道） | 好 |

2027 年 fake-ip 基本是默认推荐，redir-host 只在 fake-ip 兼容性出问题时用。

## Fake-IP 的边界情况

不是完美的：

- **某些应用按 IP 判断本地性**：看到 `198.18.x.x` 以为是局域网设备——需要把这类域名加到 fake-ip-filter 白名单（返回真 IP）
- **STUN/NAT 打洞场景**：需要真实 IP 的应用（如部分 P2P）要绕过 fake-ip
- **IP 直连型应用**：不用域名直接连 IP 的，fake-ip 帮不上忙——按 IP 规则走

所以实际配置是**fake-ip + 白名单**：默认全走 fake-ip，例外名单（NTP、STUN、部分国内服务）走真解析。

## AirLane 里的 Fake-IP

[AirLane](/download) 的 TUN 模式默认启用 Fake-IP：

- `198.18.0.0/16` 整段映射池
- 内置常用 fake-ip-filter 白名单（NTP/STUN/微软服务/国内域名）
- 可视化映射表——能实时看到"哪个假 IP 对应哪个域名"
- 白名单可自定义扩展

Fake-IP 是"看起来最黑科技、用起来最无感"的特性——开了之后 DNS 问题基本从这个客户端消失。

相关阅读：[DNS 劫持与客户端 DNS](/blog/dns-hijacking-explained) · [TUN 模式](/blog/what-is-tun-mode) · [什么是 DNS 泄漏](/blog/what-is-a-dns-leak)
