# Jitter vs Latency vs Packet Loss: What's the Difference?

Latency, jitter, and packet loss are **three independent dimensions of network quality** — latency is "how fast", jitter is "how steady", loss is "how reliable". Most people only check ping, but **a 50ms connection with 100ms jitter feels worse than a stable 150ms one** — which is why "low latency" doesn't mean "good network".

---


![In this guide — Jitter vs Latency vs Packet Loss: What's…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/jitter-vs-latency-vs-packet-loss/points.en.svg)

## The three metrics

| Metric | Meaning | Unit | Affects |
| --- | --- | --- | --- |
| **Latency** | Packet round-trip time | ms | Responsiveness |
| **Jitter** | Variance of that latency | ms | Smoothness/real-time |
| **Packet Loss** | Fraction of packets that never arrive | % | Integrity/throughput |

## Latency: speed

How long a packet takes on average — **the "average responsiveness"**.

```
ping results:
  packet1: 45ms
  packet2: 47ms
  packet3: 44ms
  packet4: 46ms
avg latency ≈ 45ms  ← stable and low
```

## Jitter: steadiness

**How much latency varies** — each packet differs; the spread is jitter:

```
ping results:
  packet1: 40ms
  packet2: 180ms   ← sudden spike
  packet3: 50ms
  packet4: 220ms   ← another
avg ≈ 122ms, jitter ≈ ±90ms  ← unstable
```

Jitter's felt effects: **voices breaking up in calls**, games stuttering mid-frame, video quality suddenly smearing. **Stable latency beats low latency** — a steady 100ms beats an average 50ms with ±80ms jitter.

## Packet loss: reliability

The fraction of packets that never arrive:

```
100 sent, 97 received → 3% loss
```

Loss's impact **amplifies non-linearly**:

- **TCP retransmits on loss** — 3% loss can halve effective bandwidth
- **Realtime apps can't recover** — 1% loss in voice is audible crackle
- **Congestion-control cascades** — TCP reads loss as congestion and slows down

## How they relate

```
loss ↑ → TCP retransmits ↑ → effective latency ↑ + effective bandwidth ↓
congestion ↑ → queueing delay ↑ → jitter ↑ (variance grows)
bad link quality → loss↑ + latency↑ + jitter↑ (shared cause)
```

**They often degrade together** — but each can fail alone (fiber has near-zero loss but inherent distance latency).

## Sensitivity matrix

| Application | Latency | Jitter | Loss |
| --- | --- | --- | --- |
| Competitive games | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ |
| Voice calls | ⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐ |
| Video meetings | ⭐⭐ | ⭐⭐⭐ | ⭐⭐ |
| Web browsing | ⭐⭐ | ⭐ | ⭐ |
| Video streaming | ⭐ | ⭐ | ⭐ |
| Downloads | ⭐ | ⭐ | ⭐⭐ (throughput) |

**Realtime apps are sensitive to all three** — "low ping but still laggy" is usually jitter or loss.

## Measuring all three

- **Latency**: `ping` / AirLane node latency display
- **Jitter**: variance across repeated pings / `mtr` per-hop spread / iperf3's jitter report
- **Loss**: long `ping` runs' `% packet loss` / `mtr` showing which hop drops

**`mtr` (my traceroute) is the king tool** — per-hop latency, jitter, and loss at once; it shows *which* hop is the problem.

## Proxy-specific considerations

Through a proxy, all three metrics are **dominated by node quality**:

```
Direct link:   0.1% loss, 20ms latency, 5ms jitter
Node link:     2% loss, 150ms latency, 40ms jitter
Total ≈ dominated by the node (that hop is the bottleneck)
```

**"Good node" ≠ just low latency** — loss and jitter matter just as much. urltest measures only latency — a blind spot. [AirLane](/en/download)'s health checks track latency, loss, and reachability together, picking for "most stable" not just "fastest".

## Optimizing per metric

| Problem | Fix |
| --- | --- |
| High latency | Closer node / UDP protocols (fewer handshakes) |
| High jitter | Off-peak use / stable nodes / QoS priority |
| High loss | Different node / TCP-class protocol (loss-tolerant) / enable BBR |

Related: [What is latency](/en/blog/what-is-network-latency) · [Testing node quality](/en/blog/proxy-speed-test-guide) · [Network path tracing](/en/blog/what-is-network-path-tracing)
