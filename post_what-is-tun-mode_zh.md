# TUN 模式代理是什么

TUN 模式是代理客户端最彻底的流量接管方式——**建一块虚拟网卡，把整机所有流量都路由进代理栈**。应用完全不感知代理的存在，不"支持代理"的程序也能被接管。它是现代客户端（sing-box/Clash 系）的默认推荐模式。

---


![本文速览 — TUN 模式代理是什么？它是怎么工作的](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-tun-mode/points.zh.svg)

## 没有 TUN 时，代理怎么工作

传统模式客户端开本地端口：

```
127.0.0.1:1080 (SOCKS5)
127.0.0.1:7890 (HTTP)
```

应用得**主动支持代理**并配置指向这些端口：

- ✅ 浏览器：设置里配代理，或者 SwitchyOmega 插件
- ✅ curl/git：`http_proxy` 环境变量
- ❌ 很多应用：没有代理设置，流量直连不走代理
- ❌ UDP/ICMP：SOCKS5 对 UDP 支持有限，ICMP 完全不行

问题：**接管是"自愿的"**——应用不合作就漏。

## TUN 模式做了什么

TUN = **虚拟三层网络接口**。客户端向系统注册一块网卡：

```
[应用] → 正常发 IP 包
   ↓
[系统路由表] → 默认路由指向 TUN 网卡
   ↓
[TUN 网卡] → 客户端读走所有 IP 包
   ↓
[代理栈] → 按规则分流 → direct/节点/block
```

应用以为自己在正常上网——实际上每个 IP 包都被客户端截获。**接管从"自愿"变成"强制"**。

## TUN 模式的优势

- **全接管**：所有 TCP/UDP/ICMP 都走代理栈，包括不支持代理的应用
- **UDP 正常**：游戏、QUIC、WireGuard 都能被接管
- **真 DNS 接管**：配合 Fake-IP 模式，DNS 泄漏从根上消除
- **应用零配置**：不用在每个 app 里填代理

## TUN 的代价

- **需要权限**：建虚拟网卡要管理员/root 权限（Windows 装驱动、macOS 授权、Linux 配置 capability）
- **路由冲突**：和企业 VPN、Docker 网络、虚拟机的网卡配置可能打架
- **排错更难**：流量被接管后"为什么没网"的排查比 SOCKS 模式复杂

## TUN vs 系统代理 vs per-app

| | TUN | 系统代理 | 应用内配置 |
| --- | --- | --- | --- |
| 接管范围 | 全部 IP 流量 | 仅遵守系统代理的应用 | 单个应用 |
| UDP | ✅ | ❌（大多数） | 看应用 |
| 应用感知 | 无感 | 无感但部分不遵守 | 需要手动配 |
| 权限 | 管理员 | 普通 | 普通 |
| 排错 | 复杂 | 简单 | 简单 |

2027 年的结论：**默认用 TUN，特殊场景退到系统代理**。

## TUN 在 AirLane 里

[AirLane](/download) 用 TUN 作为默认接管模式（可关）：

- 一键开关——开 TUN = 整机接管，关 TUN = 仅 SOCKS/HTTP 端口
- **进程级分流**——TUN 层能拿到发起流量的进程信息，配合策略树做"这个 exe 走这个出口"
- DNS 接管 + Fake-IP 模式，DNS 泄漏根治
- 和其他 VPN/虚拟机共存的兼容性预设

TUN 让"接管"从配置问题变成开关问题——这大概是近五年代理客户端体验上最大的进步。

相关阅读：[sing-box 入站出站](/blog/sing-box-inbounds-outbounds) · [什么是代理客户端](/blog/what-is-a-proxy-client) · [什么是 TUN 接口](/blog/what-is-tun-interface)
