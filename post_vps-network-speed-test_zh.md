# 怎么测 VPS 的网络速度、延迟和丢包

拿到 VPS 后**别急着当节点用**——先跑一套测速：延迟、带宽、丢包、路径四样全过一遍，才知道这台机器是"能跑"还是"废铁"。测速不用复杂工具，五个命令搞定。

---


![本文速览 — 怎么测 VPS 的网速、延迟和丢包](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/vps-network-speed-test/points.zh.svg)

## 测速的四个维度

| 维度 | 测什么 | 命令/工具 |
| --- | --- | --- |
| **延迟** | 到你本地/目标网站的 RTT | `ping` |
| **带宽** | 实际下载/上传速度 | `speedtest-cli` / `iperf3` |
| **丢包** | 包丢失率 | `mtr` / 长时间 `ping` |
| **路径** | 走哪条路、每跳延迟 | `traceroute` / `mtr` |

## 第一步：ping 看延迟和丢包

```
ping -c 100 google.com       # Linux：发 100 个包
ping -n 100 google.com       # Windows
```

看输出末尾的统计：

```
100 packets transmitted, 97 received, 3% packet loss
rtt min/avg/max/mdev = 145.2/152.8/189.4/8.2 ms
```

- **avg = 平均延迟**：到 Google ~150ms 是美国节点正常值
- **3% packet loss**：有点高——超过 1% 就该注意
- **mdev = 抖动**：8.2ms 算稳定；超过 50ms 就是抖

## 第二步：speedtest 看真实带宽

```
# 安装 Ookla 官方版
curl -s https://packagecloud.io/install/repositories/ookla/speedtest-cli/script.deb.sh | sudo bash
sudo apt install speedtest

speedtest
```

看三个数字：

```
Download:  850 Mbps   ← 下行带宽
Upload:    420 Mbps   ← 上行带宽
Idle Latency: 1.2ms   ← 测试服务器的延迟（就近机房，不是到你家）
```

**注意**：speedtest 测的是"你 VPS 到就近测速点"的速度——**不是"你 VPS 到你家"的速度**。要测到家的速度得从自己端测（见后）。

## 第三步：mtr 看路径

```
mtr google.com       # 持续探测每一跳
mtr --report google.com  # 跑完自动输出报告
```

看每跳的：

```
HOST           Loss%   Snt   Last   Avg   Best   Wrst  StDev
1. gateway      0.0%   100   0.3    0.4    0.2    1.1    0.1
2. isp         0.0%   100   1.8    2.1    1.5    5.2    0.5
3. backbone    2.0%   100  15.2   18.4   12.1   45.7    6.8   ← 这跳丢包
4. google      0.0%   100  10.5   11.2    9.8   14.1    0.9
```

**关键看哪跳延迟暴涨/丢包**——瓶颈就在那一跳。

## 第四步：从你家测到 VPS

在 VPS 上测的是"VPS 看世界"，更要紧的是"你家到 VPS"——在**本地电脑**上测：

```
# 本地对 VPS 跑延迟
ping <VPS-IP>

# 本地对 VPS 跑路径
mtr <VPS-IP>            # Linux/Mac
tracert <VPS-IP>        # Windows 基础版
WinMTR <VPS-IP>         # Windows 图形版 mtr
```

**VPS 到 google 快不代表你到 VPS 快**——两段要分别测。你到 VPS 的延迟才是"用这个节点时的实际延迟"。

## 第五步：跑代理实际测速

光看 ping/speedtest 还不够——**装上 sing-box 跑真实代理速度**：

1. VPS 装好 sing-box + 配好节点
2. 本地 AirLane/客户端连上节点
3. 本地跑 `speedtest` 或看 YouTube 4K 速度
4. 和直连速度对比——看代理实际损耗

**真实速度 = min（你到 VPS 的带宽, VPS 到目标的带宽, VPS 的 CPU 转发能力）**——任何一段短板都拖速。

## 测速结果的判断标准

| 指标 | 好 | 一般 | 差 |
| --- | --- | --- | --- |
| 你到 VPS 的延迟 | <100ms | 100-200ms | >200ms |
| VPS 到目标延迟 | <50ms | 50-150ms | >150ms |
| 丢包率 | <0.5% | 0.5-2% | >2% |
| 抖动 | <10ms | 10-30ms | >30ms |
| 实际带宽 | >100Mbps | 50-100Mbps | <50Mbps |

**国内用户参考**：香港/日本节点应 <80ms；美西 <150ms；美东 >200ms 就难受了。

## 常见测速误区

- **只看 speedtest 数字**：speedtest 走专门优化线路，不代表实际使用速度
- **不测丢包**：延迟低但丢包 5% 比延迟高但丢包 0.1% 差得多
- **不测到家路径**：VPS 自己跑得快不代表你家到它快
- **测一次就定**：高峰期和低谷期差距大——分时段测几次

## AirLane 的内置诊断

[AirLane](/download) 把这套测速做成了节点详情的一部分：

- **节点延迟实时显示**——决策追踪能看到每条连接的延迟
- **健康检测自动跑**——urltest + ping 周期性测，不用手动跑
- **多节点对比**——几台候选 VPS 的延迟/丢包并排看
- **路径可视化**——内置 mtr 类工具，看"你到这台节点"的路径

**测速应该是"自动后台跑"的——不是买 VPS 时跑一次的手工活**。AirLane 的持续健康检测就是这么做的。

相关阅读：[什么是延迟](/blog/what-is-network-latency) · [抖动 vs 延迟 vs 丢包](/blog/jitter-vs-latency-vs-packet-loss) · [IP 地理查询](/blog/ip-geolocation-lookup)
