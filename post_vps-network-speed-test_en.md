# How to Test VPS Network Speed, Latency and Packet Loss

After provisioning a VPS, **don't deploy it as a node yet** — run a speed test suite first: latency, bandwidth, loss, and path. Only then do you know whether it's usable or scrap. Five commands cover it all.

---


![In this guide — How to Test VPS Network Speed, Latency a…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/vps-network-speed-test/points.en.svg)

## Four dimensions to test

| Dimension | What | Tool |
| --- | --- | --- |
| **Latency** | RTT to your home/targets | `ping` |
| **Bandwidth** | Real download/upload | `speedtest-cli` / `iperf3` |
| **Packet loss** | Drop percentage | `mtr` / long `ping` |
| **Path** | Which route, per-hop delay | `traceroute` / `mtr` |

## Step 1: ping for latency and loss

```
ping -c 100 google.com       # Linux: 100 packets
ping -n 100 google.com       # Windows
```

Read the summary:

```
100 packets transmitted, 97 received, 3% packet loss
rtt min/avg/max/mdev = 145.2/152.8/189.4/8.2 ms
```

- **avg = mean latency**: ~150ms to Google is normal for a US node
- **3% loss**: slightly high — anything over 1% deserves attention
- **mdev = jitter**: 8.2ms is stable; >50ms is shaky

## Step 2: speedtest for real bandwidth

```
# Install Ookla's official client
curl -s https://packagecloud.io/install/repositories/ookla/speedtest-cli/script.deb.sh | sudo bash
sudo apt install speedtest

speedtest
```

Three numbers:

```
Download:  850 Mbps   ← downstream
Upload:    420 Mbps   ← upstream
Idle Latency: 1.2ms   ← to the nearby test server (not to your home)
```

**Note**: speedtest measures "your VPS → nearby test point" — **not "your VPS → your home"**. For home latency, measure from your side (below).

## Step 3: mtr for the path

```
mtr google.com            # continuous per-hop probing
mtr --report google.com   # auto-report when done
```

Per-hop view:

```
HOST           Loss%   Snt   Last   Avg   Best   Wrst  StDev
1. gateway      0.0%   100   0.3    0.4    0.2    1.1    0.1
2. isp         0.0%   100   1.8    2.1    1.5    5.2    0.5
3. backbone    2.0%   100  15.2   18.4   12.1   45.7    6.8   ← loss at this hop
4. google      0.0%   100  10.5   11.2    9.8   14.1    0.9
```

**Look for hops where latency spikes or loss appears** — that's where the bottleneck lives.

## Step 4: test from home to the VPS

The VPS-side test shows "VPS sees the world"; the more important direction is "your home → VPS" — test from **your local machine**:

```
# Latency to VPS
ping <VPS-IP>

# Path to VPS
mtr <VPS-IP>            # Linux/Mac
tracert <VPS-IP>        # Windows basic
WinMTR <VPS-IP>         # Windows GUI mtr
```

**A fast VPS→google doesn't mean fast home→VPS** — measure both legs. Your latency to the VPS is what you actually feel when using it as a node.

## Step 5: real-proxy speed test

Ping/speedtest aren't enough — **install sing-box and measure real proxied speed**:

1. Install sing-box on the VPS, configure the node
2. Connect via AirLane/your client locally
3. Run `speedtest` locally or check YouTube 4K throughput
4. Compare against direct connection — see actual proxy overhead

**Real speed = min(home→VPS bandwidth, VPS→target bandwidth, VPS CPU forwarding capacity)** — any weak link drags everything down.

## Interpreting results

| Metric | Good | Okay | Bad |
| --- | --- | --- | --- |
| Home→VPS latency | <100ms | 100-200ms | >200ms |
| VPS→target latency | <50ms | 50-150ms | >150ms |
| Packet loss | <0.5% | 0.5-2% | >2% |
| Jitter | <10ms | 10-30ms | >30ms |
| Real bandwidth | >100Mbps | 50-100Mbps | <50Mbps |

**For China users**: HK/JP nodes should be <80ms; US-West <150ms; US-East >200ms gets uncomfortable.

## Common testing mistakes

- **Only reading speedtest numbers**: speedtest takes optimized routes — not representative of real use
- **Skipping loss checks**: low latency + 5% loss loses badly to high latency + 0.1% loss
- **Skipping home→VPS**: VPS's own speed doesn't mean your path to it is good
- **Single test as verdict**: peak vs off-peak differ hugely — test at multiple times

## AirLane's built-in diagnostics

[AirLane](/en/download) builds this test suite into node details:

- **Live latency display** — decision tracing shows each connection's latency
- **Automatic health checks** — urltest + ping running periodically, no manual runs needed
- **Multi-node comparison** — latency/loss of candidate VPSes side by side
- **Path visualization** — built-in mtr-style tools showing "you → this node"

**Speed testing should be automatic background work — not a one-time manual task at purchase**. AirLane's continuous health checks do exactly that.

Related: [Network latency](/en/blog/what-is-network-latency) · [Jitter vs latency vs loss](/en/blog/jitter-vs-latency-vs-packet-loss) · [IP geolocation](/en/blog/ip-geolocation-lookup)
