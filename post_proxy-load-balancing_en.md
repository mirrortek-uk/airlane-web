# What Is Load Balancing in Proxy Networks?

Proxy load balancing is **spreading traffic across multiple nodes** — not "pick the fastest one", but "use several simultaneously, sharing the total load". It's failover's sibling: failover is "one dies, switch to next"; load balancing is "everyone works together".

---


![In this guide — What Is Load Balancing in Proxy Networks…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/proxy-load-balancing/points.en.svg)

## failover vs load balancing vs urltest

| | failover | urltest | load balancing |
| --- | --- | --- | --- |
| Concurrent nodes | 1 (backup idle) | 1 (fastest) | **Multiple at once** |
| Goal | Availability | Latency optimum | **Capacity sharing** |
| Typical scenario | Fault tolerance | Daily single-user | High traffic/multi-user |

Load balancing's purpose is usually **"no single-node bottleneck"** — one node's bandwidth is finite; spreading across many is horizontal scaling.

## Load-balancing strategies

### Round-Robin

```
conn1 → nodeA
conn2 → nodeB
conn3 → nodeC
conn4 → nodeA (wraps around)
```

Simplest — **sequential distribution**, ignoring current node load. Adequate when nodes are similar.

### Weighted

```
nodeA (weight 3) → 50% of traffic
nodeB (weight 2) → 33%
nodeC (weight 1) → 17%
```

Different-capacity nodes share proportionally — **expensive nodes do more, cheap ones less**.

### Least-Connections

Look at each node's live connection count — **pick the least busy**. Suits uneven session durations.

### Consistent Hashing

```
hash(destination domain) → always the same node
```

Same domain → same node forever — **the point: services see a stable source IP** (some are IP-flap sensitive).

## What makes proxy LB special

Classic web LB (Nginx/HAProxy) is a **server-side** concept; proxy LB happens at **the client or gateway** — spreading outbound flows across proxy nodes.

Key differences:

- **Exit IP flapping**: each connection may exit from a different node — IP-sensitive services (banks/account logins) can trip fraud detection. **Consistent hashing mitigates this**
- **Speed isn't constant**: nodes fast today, slow tomorrow — weights need periodic re-measurement
- **Heterogeneous nodes**: mixing protocols/latencies/bandwidths in one pool makes weighting harder than homogeneous pools

## When you actually need LB

| Scenario | Need it? |
| --- | --- |
| Personal daily use (<100Mbps) | ❌ urltest suffices |
| Multi-device shared pools | ✅ spreads pressure |
| Bulk downloads/scraping | ✅ essential — one node can't hold it |
| Commercial high-availability egress | ✅ LB + failover combo |
| IP-flap-sensitive services | ⚠️ consistent-hash version only |

**Most personal users don't need load balancing** — urltest's fastest-node pick is already optimal. LB is what you add once traffic exceeds a single node's capacity.

## Load balancing in sing-box

sing-box has no native `load-balance` outbound (Clash does), but combinations approximate it:

- `urltest` pools periodically re-measure members — effectively **avoiding piling all traffic on a single slow node**
- Policy trees/rules can **manually split flows across groups** — "half the domains to group A, half to group B" is manual LB
- `selector` + multiple groups can emulate weighted distribution

## Load balancing in AirLane

[AirLane](/en/download)'s exit pools carry built-in LB strategies:

- **Pool-level balancing**: automatic weighted spread (weight = inverse latency × bandwidth estimate)
- **Consistent-hash option**: same domain → same node — avoids IP-flap fraud triggers
- **Health awareness**: degraded nodes auto-lose weight — LB and failover in one
- **Policy-tree integration**: high-volume branches can target "LB pools" — critical flows on dedicated nodes, bulk on balanced pools

For most users LB is "optional scaling tech" — know it exists, enable it when needed.

Related: [Failover routing](/en/blog/what-is-failover-routing) · [Automatic selection](/en/blog/automatic-proxy-selection) · [Proxy server groups](/en/blog/what-is-proxy-server-group)
