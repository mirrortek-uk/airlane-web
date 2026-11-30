# 网络应用中的 TUN 接口是什么

TUN（network TUNnel）是操作系统提供的**虚拟三层网络接口**——一块"不存在的网卡"，内核把 IP 包丢给它，用户态程序读走；用户态程序写进去的包，内核当作收到的包处理。它是 TUN 模式、VPN 客户端、WireGuard 的底层原语。

---


![本文速览 — 网络应用里的 TUN 接口是什么](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-tun-interface/points.zh.svg)

## TUN vs TAP vs 物理网卡

| | TUN | TAP | 物理网卡 |
| --- | --- | --- | --- |
| 层级 | 三层（IP 包） | 二层（以太网帧） | 二层+物理层 |
| 传输内容 | IP packet | Ethernet frame | 电信号/帧 |
| 典型用途 | VPN、代理接管 | 桥接、虚拟机 | 真实上网 |

- **TUN 只处理 IP 层**：没有 MAC 地址、没有 ARP，纯粹读写 IP 包
- **TAP 模拟完整以太网**：有 MAC、能桥接——虚拟机常用
- 代理/VPN 只需要 IP 层，所以全用 TUN

## TUN 的数据通路

以 Linux 为例，设备文件 `/dev/net/tun`：

```
读方向（应用→网络）：
用户态程序 write() → 内核网络栈 → 路由 → 出物理网卡

写方向（网络→应用）：
物理网卡收包 → 内核路由到 tun 接口 → 用户态程序 read()
```

**TUN 是个双向字节流管道，里面流的是裸 IP 包**。谁创建了它，谁就能读走"本机所有流向该网段的包"。

## 创建和接管流量的两个步骤

**第一步：建接口**

```
Linux:    ip tuntap add dev tun0 mode tun
          ip addr add 10.0.0.1/24 dev tun0
          ip link set tun0 up
Windows:  wintun / tap-windows 驱动
macOS:    utun 接口
```

**第二步：让流量流进来**

改路由表——把默认路由（或特定网段）指向 tun0：

```
ip route add default dev tun0    # 全接管
```

或者更精细：只把 1.0.0.0/8、8.8.0.0/16 等段指过去（部分接管）。

## TUN 接口在代理栈里的位置

```
物理网卡 ←→ 内核 ←→ tun0 ←→ [代理客户端读写] ←→ 远端节点
```

代理客户端做的事：

1. 建 tun0，配上虚拟 IP（如 `172.19.0.1/30`）
2. 改路由让流量流进 tun0
3. `read()` 出 IP 包 → 解析目标 → 按规则分流
4. 要代理的包：封装进协议发到节点
5. 要直连的包：从物理网卡正常发出

应用完全不知道 tun0 存在——它们只是发 IP 包，路由表把它们喂给了虚拟网卡。

## 为什么 TUN 成了标配

- **内核级接管**：路由表层面生效，任何应用都逃不掉
- **UDP/ICMP 全支持**：SOCKS 层做不到的，TUN 层天然有
- **Fake-IP 的基础**：TUN 能截获 DNS 请求并返回假 IP——SOCKS 模式做不到
- **跨平台成熟**：Linux 原生、Windows 有 wintun、macOS 有 utun、移动端 VpnService/NEPacketTunnel 本质也是 TUN

## 注意事项

- **权限**：建 TUN 要 root/管理员——所以客户端第一次开 TUN 会弹授权
- **回环风险**：客户端自己发向节点的流量不能再被 tun 接管——要加排除路由（direct 出口走原默认网关）
- **MTU**：TUN 接口 MTU 通常设 1500 以下，过大要分片影响性能
- **驱动质量**：Windows 上 tap-windows6 vs wintun 性能差不少——现代客户端（包括 [AirLane](/download)）都用 wintun

TUN 是"看不见的网卡"，但它改变了代理客户端的天花板——从"应用自愿配合"到"系统级接管"。

相关阅读：[TUN 模式](/blog/what-is-tun-mode) · [sing-box 入站出站](/blog/sing-box-inbounds-outbounds) · [什么是 Fake-IP](/blog/what-is-fake-ip-dns)
