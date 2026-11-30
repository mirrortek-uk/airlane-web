# What Is Network Path Tracing and Why Is It Useful?

Path tracing (traceroute) is the diagnostic technique of **seeing which routers your packets actually traverse** — not "can it get there", but "how did it get there". `traceroute google.com` shows your packet leaving your machine, crossing your gateway, ISP, backbone, international egress, and the destination DC — hop by hop, with per-hop latency. It's the only way to answer "which hop is slow" and "is my route optimal".

---


![In this guide — What Is Network Path Tracing and Why Is…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-network-path-tracing/points.en.svg)

## How traceroute works: the TTL trick

Every IP packet carries a **TTL (Time To Live)** — decremented at each router; at zero the packet dies and a "Time Exceeded" notice comes back. Traceroute **deliberately starts at TTL=1 and increments**:

```
TTL=1 → first router decrements to 0 → replies "can't make it" + its IP → hop 1
TTL=2 → second router hits 0 → hop 2
...
TTL=N → reaches target → target replies → path complete
```

**Each hop's "I can't" notice carries that router's IP** — whoever your packet passed through volunteers its identity. A genius exploitation of protocol design.

## Reading traceroute output

```
traceroute to google.com:

 1  192.168.1.1      1.2ms   ← local gateway
 2  100.64.x.x       4.5ms   ← ISP access
 3  202.97.x.x      12.3ms   ← backbone
 4  59.43.x.x       45.2ms   ← international egress
 5  * * *                    ← firewall/no ICMP reply (not dead)
 6  72.14.x.x      152.1ms   ← Google backbone
 7  142.250.x.x    148.9ms   ← target
```

Reading it:

- **One hop per line**; time is RTT
- **Hop count = path length** — 7 hops usually beats 12
- **`* * *`** = that hop doesn't answer ICMP — "silent", not "down"
- **A sudden latency jump** — the bottleneck lives there (hops 5→6 = the transoceanic leg)

## mtr: traceroute evolved

`mtr` (My Traceroute) merges traceroute + ping — **continuously probes every hop**, showing per-hop latency, jitter, and loss:

```
mtr google.com:
HOST           Loss%   Snt   Last   Avg  Best  Wrst StDev
1. router       0.0%   100   1.2    1.4   0.9   3.2   0.4
2. isp-gw       0.0%   100   4.5    5.1   3.8  12.4   1.2
3. backbone     2.0%   100  15.2   18.4  12.1  45.7   6.8   ← 2% loss at this hop
```

**mtr is the king of "which hop is the problem"** — traceroute is a photo, mtr is a video.

## traceroute vs ping vs mtr

| Tool | Answers | Use when |
| --- | --- | --- |
| `ping` | Reachable? Latency? | Quick reachability check |
| `traceroute` | Which path? Per-hop delay? | Diagnosing where it's slow |
| `mtr` | Per-hop delay+jitter+loss | Locating the problem hop, long-term watch |

## What traceroute can and can't see

**Can see**:

- Routers that answer ICMP
- Per-hop latency, jitter, loss (mtr)
- Hop count, detours

**Can't see**:

- Routers that stay silent (many backbone devices)
- Return paths (outbound and inbound can differ — traceroute shows only outbound)
- Application-layer performance (a clear path doesn't mean a fast service)

## Path tracing in the proxy context

**Diagnosing node paths**:

```
traceroute <node IP>
```

Reveals the actual route your traffic takes to the node — a node reachable via Europe-to-US detours is "pingable but slow".

**Comparing nodes**:

```
traceroute hk-node   # 8 hops
traceroute jp-node   # 11 hops
traceroute us-node   # 15 hops ← more hops usually means higher RTT
```

**Verifying optimization**: run mtr before and after switching nodes; check whether path and latency improved.

## Path tracing's limits

- **ICMP filtering**: many core routers never reply — `* * *` is normal
- **Reverse path invisible**: your outbound might go A-B-C while inbound takes C-X-A — traceroute tells half the story
- **MPLS/tunnels hide hops**: carrier-internal tunnels look like "one hop" outside, may be five routers inside
- **App-layer agnostic**: a short path doesn't guarantee a fast service — traceroute only sees network layer

## Path diagnostics in AirLane

[AirLane](/en/download) bundles traceroute/mtr into its diagnostics:

- One-click mtr against any node — see the full "you → node" path
- Visualized path maps — each hop labeled with geography and carrier
- **Cross-node comparison**: line up several candidates' paths side by side — pick the optimal route
- Embedded in node details — no terminal needed

Path tracing upgrades you from **"does it connect" to "does it connect well"** — the first step from user to network engineer.

Related: [Network latency](/en/blog/what-is-network-latency) · [Jitter vs latency vs loss](/en/blog/jitter-vs-latency-vs-packet-loss) · [Multi-node architecture](/en/blog/multi-node-proxy-architecture)
