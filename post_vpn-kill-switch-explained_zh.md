# VPN Kill Switch 是什么？为什么你需要它

Kill Switch（网络锁）是 VPN 的保险丝：**一旦 VPN 隧道断开，立刻切断你的全部网络连接**，防止流量在未被保护的状态下裸奔出去。没有它，VPN 断连的那几秒，你的真实 IP 和流量会直接暴露。

---


![本文速览 — VPN Kill Switch 是什么？为什么你需要它](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/vpn-kill-switch-explained/points.zh.svg)

## 问题场景

```
正常:  设备 ──[VPN 隧道]──> 服务器 ──> 网站 (看到你=服务器 IP)
断线:  设备 ───────────────X──────────> 网站 (看到你=真实 IP ⚠️)
```

VPN 断连的原因很多：网络切换、服务器抖动、Wi-Fi 波动、电脑休眠唤醒。系统发现隧道断了会自动回落到直连——**这个回落是无声的**：你以为还在保护中，实际已经裸连。

没有 Kill Switch 的典型泄漏窗口：休眠唤醒后重连前的几秒、Wi-Fi 切 5G 的瞬间、服务器过载踢人的一刻。BT 下载、敏感工作、翻墙场景里这几秒足够暴露身份。

## 两种实现方式

| 类型 | 原理 | 优缺点 |
| --- | --- | --- |
| 系统级（防火墙规则） | 防火墙只允许到 VPN 服务器的出站流量，隧道一断全部丢包 | ✅ 最可靠，断线时零泄漏 |
| 应用级 | App 监测隧道状态，断了就杀指定进程或断网 | ⚠️ 依赖 App 本身存活，崩溃时失效 |

## 哪些场景必须有它

- **BT/P2P 下载**：断线=向 tracker 暴露真实 IP，DMCA 风险
- **翻墙/审查环境**：裸连窗口不仅是隐私问题，是安全问题
- **远程办公访问内网**：断线后应用可能直连失败或走错路由
- **公共 Wi-Fi 上的敏感操作**：网银、工作系统

## 检验你的 VPN 有没有真的 Kill Switch

1. 开 VPN，访问 `ipleak.net` 记录当前 IP
2. 手动断开 VPN（不是正常关闭——拔线/强杀进程模拟意外断开）
3. 立即刷新网页：能连上且显示真实 IP = Kill Switch 失效或没有

## 比 Kill Switch 更强的方案

Kill Switch 是"断了就切"的被动方案。更进一步是**分流+故障转移**：隧道断了不是断网，而是自动切到备用出口——AirLane 的出口健康检测 + failover 就是这个思路，连接性永不中断的同时流量始终走受控路径。[下载 AirLane](/download)

日常用户则选自带 Kill Switch 的 VPN 即可——[MirrorSpeed](https://www.mirrorspeed.com/) 付费档内置该功能。

相关阅读：[无日志 VPN](/blog/what-is-no-logs-vpn) · [故障转移路由](/blog/what-is-failover-routing)
