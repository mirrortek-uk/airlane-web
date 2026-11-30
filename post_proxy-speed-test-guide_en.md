# How to Test Your Proxy Server Speed: A Complete Guide

"Is this node fast?" is more complex than it seems — latency, bandwidth, and jitter are three independent dimensions with completely different measurement methods. This guide covers the right way to test proxy speed: **what to measure, with what, and how to interpret it**.

---


![In this guide — How to Test Proxy Speed, Latency and Con…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/proxy-speed-test-guide/points.en.svg)

## Three separate dimensions

| Metric | Unit | Affects | How to test |
| --- | --- | --- | --- |
| **Latency** | ms | page response, gaming ping | urltest/ping |
| **Bandwidth** | Mbps | downloads, 4K streaming | actual download tests |
| **Jitter** | ms | video calls, game stability | consecutive ping variance |

**Key**: these are independent — a low-latency node may have small bandwidth, a high-bandwidth node may have high jitter.

## Testing latency

### Built-in client speed tests

The "latency" in proxy clients (sing-box urltest, Clash delay test) is actually **HTTP request duration** — full time from request to response, including:

```
latency = TCP handshake + TLS handshake + proxy forwarding + target response
```

**Note**: this isn't pure RTT — higher than ping, but **closer to real experience**.

### Usage

- Hit "test" on a node group in the client → per-node latency
- urltest auto-tests every 3–5 min → picks lowest
- **tolerance setting** prevents flapping: don't switch within 50ms differences

### Interpretation

- `<50ms`: excellent (same region)
- `50–150ms`: good (cross-region usable)
- `150–300ms`: mediocre (usable but unpleasant)
- `>300ms`: slow (find another node)

**Latency is geographically bounded** — 150ms trans-Pacific is near the physical limit; don't expect 50ms.

## Testing bandwidth

Latency tests **can't measure bandwidth** — a fast small response doesn't mean fast large transfers.

### Actual download tests

```
# Real throughput via proxy
curl -o /dev/null -w "Speed: %{speed_download}\n" \
     -x socks5://127.0.0.1:1080 \
     https://speed.cloudflare.com/__down?bytes=100000000
```

Or in a browser through the proxy:

- Visit speedtest.net / fast.com
- Read the displayed Mbps

### Interpretation

- `>50Mbps`: 4K streaming fine
- `20–50Mbps`: smooth 1080p
- `5–20Mbps`: 720p or general browsing
- `<5Mbps`: stuttering

**Timing matters**: peak vs off-peak can differ 10x — test multiple time windows.

### Don't trust a single measurement

- **The test server itself may be the bottleneck**: compare fast.com/speedtest/Cloudflare
- **Exit determines ceiling**: bandwidth to US ≠ bandwidth to Japan
- **Short tests are unreliable**: 10s vs 60s differ — extend test duration

## Testing jitter

Average latency doesn't matter; **variance affects experience**:

```
# Consecutive pings for jitter
ping -c 100 8.8.8.8

# check min/avg/max/stddev
# stddev >20ms = jittery, games will stutter
```

**Jitter causes**:

- Node load variance
- Path instability (route flapping)
- UDP QoS (carrier periodic throttling)

**Mitigation**:

- Swap nodes (this one's inherently jittery)
- Swap protocols (UDP jittery → try TCP-class)
- failover auto-switching (swap before it dies)

## Testing pitfalls

### 1. Picking nodes by latency alone

Low latency ≠ high bandwidth — a 10ms node with 5Mbps still stutters on 4K. **Test latency and bandwidth separately**.

### 2. Skipping peak hours

Fine in tests, collapses at peak — **oversold nodes only reveal themselves at peak**. Test at least one peak window (8–11pm).

### 3. Wrong test server

speedtest.net picks the nearest point — if you're actually hitting US sites, test against US servers. **Test targets must match real targets**.

### 4. Believing "video loads instantly" means fast

YouTube instant-load only means "homepage bandwidth is fine" — **4K actually pulling data reveals real bandwidth**. Use sustained large transfers.

## Automated testing

Continuous monitoring beats one-off tests:

- **urltest auto latency monitoring**: tests every 5 min, auto-selects best
- **Periodic bandwidth tests**: scheduled curl downloads, record history
- **MTR path monitoring**: track path stability long-term

## AirLane's testing toolkit

[AirLane](/en/download) builds all of this in:

- **urltest auto latency monitoring**: pool nodes tested every 3–5 min, auto-selects best
- **Real bandwidth**: each node shows recent actual throughput (not just latency numbers)
- **Historical curves**: latency/bandwidth over time — see peak-hour behavior
- **Jitter metrics**: latency variance displayed directly — stability at a glance

**Test data ultimately serves decisions** — a good speed-test system's value is turning data into "automatically picking the right node."

## Practical checklist

Run through this before committing to a node:

```
1. Latency test (client) → <150ms pass
2. Actual download (Cloudflare) → >20Mbps pass
3. Re-test at peak → >50% of off-peak pass
4. 24h observation → no periodic drops pass
5. Cross-target tests (US/JP/EU) → confirm your direction works
```

Related: [What is latency](/en/blog/what-is-network-latency) · [Latency, jitter, packet loss](/en/blog/jitter-vs-latency-vs-packet-loss) · [Automatic node selection](/en/blog/automatic-proxy-selection)
