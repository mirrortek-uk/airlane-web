# 如何提升 VPN 连接速度与稳定性

VPN 提速的核心思路：**缩短路径、换对协议、避开拥挤**。按效果排序：换近节点 > 换协议 > 付费带宽 > 分流减负 > 调 MTU。

![Improve VPN Speed](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/improve-vpn-speed/cover.zh.svg)

---

## 先定位瓶颈再动手

不要盲目调参——先测出瓶颈在哪：

```
测速 → 延迟高？    → 换近的节点
     → 吞吐低？    → 换协议/换带宽
     → 抖动大？    → 换链路/换协议（QUIC）
     → 时快时慢？  → 节点拥挤，错峰或付费
```

`ping`/`speedtest.net` 连前后各测一次，延迟、下载、上传三项分别看。

## 提速手段（按效果排序）

### 1. 换最近的节点（收益最大）

延迟是物理决定的：美西节点对中国用户 ~150ms，日本 ~60ms，香港 ~30ms。解锁需求允许范围内选最近——看 Netflix 美区选美西而不是美东。

### 2. 换更快的协议

| 场景 | 换到 |
| --- | --- |
| 一般提速 | OpenVPN → WireGuard（轻 2-3 倍） |
| 跨洲际高延迟 | TCP 协议 → Hysteria2/TUIC（QUIC 抗丢包） |
| UDP 被限速 | UDP → TCP 类（VLESS+Reality） |
| TCP 被探测 | 换伪装协议 |

### 3. 付费带宽

免费档共享带宽高峰必挤。$3/月的付费档就是买专属带宽——如果每天重度使用，这个钱性价比最高。[MirrorSpeed](https://www.mirrorspeed.com/) 付费档解锁 20+ 节点最高 1000 Mbps。

### 4. 分流减负

别让不需要的流量也挤隧道：国内直连、只有翻墙流量走代理。隧道带宽全留给真正需要的流量。[AirLane](/download) 策略树可视化配置。

### 5. MTU 调优

隧道封装让包变大，MTU 不匹配产生分片。常见修法：客户端 MTU 设 1420（WireGuard）或 1380-1400。网页打开慢但测速正常时优先怀疑 MTU。

### 6. 避开运营商 QoS

晚高峰被限：换端口（443 最难被限）、换协议（UDP→TCP 或反之）、换协议家族（传统 VPN → 伪装协议）。

## 稳定性同样重要

速度之外的三个稳定性杀手：

- **DNS 泄漏/异常**：解析走隧道外导致超时——见 [DNS 泄漏](/blog/what-is-a-dns-leak)
- **MTU 分片**：表现为"测速快但网页卡"
- **节点健康**：长期在线的节点不一定健康，定期测延迟丢包才准——AirLane 健康检测自动做这件事

## 一键检查清单

```
□ ping 目标延迟 < 你的预期
□ 换协议后测速对比
□ 付费节点 vs 免费节点对比
□ MTU 试 1420
□ 分流配置：不必要的流量不进隧道
```

相关阅读：[VPN 会拖慢网速吗](/blog/does-vpn-slow-internet) · [测代理速度](/blog/proxy-speed-test-guide)
