# What Is a Proxy Node? Understanding Servers and Connections

A proxy node is **one specific server that relays your traffic** — a concrete combination of IP/hostname + port + protocol + credentials. Your client's "node list" is just a directory of hundreds of these servers; picking one means picking an exit point.

---


![In this guide — What Is a Proxy Node? Understanding Serv…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-a-proxy-node/points.en.svg)

## Anatomy of a node

The minimal fields of a node config:

```
server:    us-west-01.provider.example  (or IP)
port:      443
protocol:  vless / vmess / trojan / hysteria2 / ...
credential: uuid / password / public_key
transport: ws / grpc / tcp / quic
camouflage: tls / reality / none
```

Fields differ across protocols, but it always boils down to: **"where + how to connect + how to authenticate"**.

## The node lifecycle

```
Deploy (self-built or provider-added)
  ↓
Join the node pool
  ↓
Periodic health checks (latency, availability)
  ↓
Healthy → selected as exit
Unhealthy → marked down / auto-switched
  ↓
Blocked/retired → removed
```

Nodes are **perishable resources** — IPs get blocked, servers expire, performance drifts. Node management isn't "configure once", it's "continuously maintain pool health".

## Four quality dimensions

| Metric | Meaning | How to test |
| --- | --- | --- |
| **Latency** | RTT to the node | ping / urltest |
| **Bandwidth** | Actual throughput | speedtest |
| **Loss/jitter** | Stability | mtr / sustained ping |
| **Exit capability** | What it can unlock (streaming, AI, regional services) | Actual access |

"Low latency" ≠ "good node" — a 20ms node that can't saturate bandwidth loses to an 80ms one that can.

## Where nodes come from

- **Airport subscriptions**: provider maintains the pool, subscription syncs it — most users' source
- **Self-built VPS**: buy a VPS, install a sing-box/xray server — full control
- **Free public nodes**: unstable and a security risk — don't rely on them
- **Premium IP services**: residential/dedicated IPs like PoolVIP — commercial scenarios

## Think in pools, not nodes

Any single node will eventually die; the healthy pattern is **pooling**:

- Multiple nodes available → client picks by latency/load
- Node dies → automatic failover, invisible switch
- Scenario routing → streaming on unlockable nodes, AI on low-latency ones, domestic direct

[AirLane](/en/download)'s node management works exactly this way: imported nodes go into a unified **exit pool**, health checks run continuously, the policy tree decides "which traffic gets which pool" — you don't track "which node is alive", you declare "what each flow needs".

Related: [Proxy server groups](/en/blog/what-is-proxy-server-group) · [Proxy subscriptions](/en/blog/what-is-proxy-subscription) · [Proxy clients](/en/blog/what-is-a-proxy-client)
