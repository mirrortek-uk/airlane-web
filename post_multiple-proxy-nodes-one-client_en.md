# How to Configure Multiple Proxy Nodes in One Client

Multi-node configuration isn't "import all the nodes" — it's **"make dozens of nodes work together"**: grouped by region, pooled by purpose, auto-selected, auto-failed-over. A single node is a resource; **a node pool is a system**.

---


![In this guide — How to Configure Multiple Proxy Nodes in…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/multiple-proxy-nodes-one-client/points.en.svg)

## Why multiple nodes at all

Single-node problems:

- **Dies = offline**: IP banned, server crashes — single node = single point of failure
- **One region only**: Netflix needs unlock IPs, domestic needs direct — one node can't satisfy both
- **Load concentration**: all traffic on one node saturates its bandwidth

**Multi-node pools turn "node lifecycle" into an invisible event** — dead ones swap out, regions auto-assign, load spreads.

## Step 1: bulk import nodes

Three bulk-import paths:

### A. Subscriptions (easiest)

```
Import airport subscription → dozens of nodes enter the pool automatically
```

One action gets everything + auto-updates. **The primary source**.

### B. Bulk node links

```
vmess://xxx
ss://yyy
trojan://zzz
vless://aaa
...
```

Paste a block of links → use the client's "bulk import".

### C. Config files

```
Import Clash YAML / sing-box JSON → nodes + rules together
```

## Step 2: classify nodes into pools

A hundred ungrouped nodes is a disaster — **group by "purpose", not "protocol"**:

```
[US pool]        streaming/AI
[Japan pool]     low-latency general
[HK pool]        China-adjacent
[EU pool]        GDPR region/EU services
[Singapore pool] SEA
[Residential pool] PoolVIP (signup/scraping scenarios)
[Self-built pool]  my VPSes (backup)
[Fallback pool]    compatibility protocols (VMess+WS)
```

**Grouping is semantics** — later the policy tree assigns traffic "to pools", never "to nodes".

## Step 3: give each pool a selection policy

How a pool picks its current node:

| Policy | Effect | Best for |
| --- | --- | --- |
| **urltest** | Auto-pick fastest alive | Default for most pools |
| **fallback** | First alive in order | Clear primary/backup (self-built first, airport fallback) |
| **selector** | Manual lock | When you know which node you want |
| **load-balance** | Spread load | High-volume splitting |

**80% of cases want urltest** — auto-best, auto-switch on death.

## Step 4: policy tree maps flows to pools

This is where "multi-node" becomes "a system" — **assign by pool, not by node**:

```
google.com → US pool
netflix.com → unlock pool
openai.com → US pool
baidu.com → direct
ads.* → block
rest of foreign → auto group (urltest across pools)
```

**Rules say "which pool", never "which node"** — intra-pool selection handles the rest; node deaths don't touch the rules.

## Step 5: health checks + failover

Configure detection:

- **URL test**: every node every 3-5 min against `generate_204`
- **Hysteresis**: N failures to evict, M successes to rejoin — prevents flapping
- **Notifications**: alert on "all dead" or "frequent switching"

[AirLane](/en/download)'s pools ship with health checks — import a subscription and detection runs automatically.

## Common multi-node pitfalls

| Pit | Symptom | Fix |
| --- | --- | --- |
| All traffic on "fastest node" | one node saturates | use the tree to spread across pools |
| Chaotic node names | can't tell nodes apart | naming convention: region-protocol-N |
| One node per "pool" | fake multi-node | ≥2 nodes per pool |
| All same protocol | whole protocol class dies | mix Reality/Hy2/Trojan/SS-2022 |
| Overly-sensitive failover | nodes ping-ponging | add hysteresis thresholds |
| Test-traffic bloat | ~100MB/day of health checks | lengthen intervals or limit pool size |

## Advanced: diversify node sources

The most resilient setup is **mixed sourcing**:

```
Airport A  → primary (volume but single-vendor risk)
Airport B  → backup (different vendor spreads risk)
Self-built → emergency (fully yours)
PoolVIP    → special scenarios (residential IPs)
```

**Single-source wipeouts are non-zero probability** — multi-sourcing means "airport A dies" isn't the end.

## Multi-node management in AirLane

[AirLane](/en/download)'s exit pools + policy tree productize this:

- **Exit pools = grouped node pools**: each pool has its own selection policy and health checks
- **Policy tree = flow→pool mapping**: visually configure "which flows go to which pool"
- **Decision tracing**: every connection shows which pool/node it took — the scheduler isn't a black box
- **Subscription merging**: multiple airports + manual nodes unified

**The end state of multi-node**: you configure "traffic policy", not "node lists" — node lifecycle is a background event.

Related: [Proxy server groups](/en/blog/what-is-proxy-server-group) · [Failover](/en/blog/what-is-failover-routing) · [Multi-node architecture](/en/blog/multi-node-proxy-architecture)
