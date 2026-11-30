# What Is Network Latency and How Can You Reduce It?

Latency is **the time a packet takes from source to destination**, measured in milliseconds (ms). `ping google.com` showing `time=45ms` is latency — one packet needs 45 milliseconds there and back. It determines your network's "responsiveness" and, alongside bandwidth, forms the two dimensions of experience.

---


![In this guide — What Is Network Latency and How Can You…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-network-latency/points.en.svg)

## Latency vs bandwidth: two different axes

| | Latency | Bandwidth |
| --- | --- | --- |
| Measures | How long one packet round-trips | How much fits per second |
| Unit | ms | Mbps |
| Analogy | **Responsiveness** | **Pipe width** |
| Affects | Page TTFB, games, calls | Download speed, video quality |

Bandwidth is how many lanes the highway has; latency is how long the drive takes. **More lanes don't shorten the road** — that's why a 1000Mbps line still feels slow reaching foreign sites (distance didn't shrink).

## RTT: the standard metric

**RTT (Round-Trip Time)** = time for a packet to go there and back:

```
you ──→ target    outbound
you ←── target    return
RTT = outbound + return
```

`ping` reports RTT. Real paths are asymmetric (there and back may differ), so RTT approximates two-way delay.

## What latency is made of

A single access's latency is **stacked segments**:

```
total = your link + middle links + far link + server processing + app response
```

For `google.com`:

| Segment | Typical | Depends on |
| --- | --- | --- |
| You → local gateway | 1-3ms | Wi-Fi/Ethernet |
| Gateway → ISP backbone | 5-15ms | ISP quality |
| Backbone → international egress | 20-50ms | Geography |
| Egress → US node | 150-250ms | Physical distance |
| Node → google.com | 10-50ms | Node placement |
| Server processing | 5-20ms | Service load |

**Physical distance is latency's floor** — speed of light makes Shanghai→LA ~60ms one way; no optimization beats physics.

## Which scenarios are latency-sensitive

| Scenario | Sensitivity | Threshold |
| --- | --- | --- |
| Competitive games | Extreme | <50ms smooth, >150ms painful |
| Voice/video calls | High | <150ms natural, >300ms noticeable |
| Web browsing | Medium | <200ms feels fine |
| Video streaming | Low | buffering hides it |
| Downloads | Minimal | latency irrelevant if bandwidth holds |

## Practical latency reduction

1. **Pick geographically closer nodes** — Shanghai users on HK/JP nodes vs US nodes save 100ms+ RTT
2. **Avoid congested routes** — different nodes take different paths; MTR shows which segment chokes
3. **Use UDP/QUIC protocols** — TCP handshake alone is 1-2 RTTs; QUIC 0-RTT starts sending immediately
4. **Local DNS + Fake-IP** — DNS queries' 100-500ms is a hidden latency hit
5. **Fewer protocol layers**: WS+TLS wrapping adds delay per layer; native protocols are leaner

## Latency and proxies

A proxy **necessarily adds latency** — one extra hop:

```
Direct: you → target           RTT = D
Proxy:  you → node → target    RTT = D1 + D2
```

But **good node placement minimizes the addition**:

- A node midway geographically → D1+D2 only slightly above D
- A node near the target → D1 grows, D2 tiny; total ≈ "your latency to the node"

**Optimizing proxy latency = optimizing node placement** — hence "use HK nodes for US services": HK is the geographic midpoint; D1 small, D2 controlled.

## Latency work in AirLane

[AirLane](/en/download) tackles latency on several fronts:

- **Live node latency display** — decision tracing shows "which node carried this flow and its latency"
- **Auto low-latency selection** — urltest prefers low latency
- **Protocol-level wins**: QUIC protocols (Hy2/TUIC) cut handshake RTTs
- **Geo-split**: domestic direct — local traffic keeps native latency
- **Fake-IP**: removes the DNS-query latency

Latency is physics, but **scheduling finds the optimum within constraints** — closer nodes, better protocols, fewer detours.

Related: [Jitter vs latency vs loss](/en/blog/jitter-vs-latency-vs-packet-loss) · [Testing node latency](/en/blog/proxy-speed-test-guide) · [Auto selection](/en/blog/automatic-proxy-selection)
