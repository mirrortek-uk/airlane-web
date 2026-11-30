# How Does Automatic Proxy Server Selection Work?

Automatic proxy selection is the client **picking nodes for you** — no hand-trying each one; it picks the current best by latency/bandwidth/health. The most common implementations are sing-box's `urltest` and Clash's `url-test`/`fallback` group policies. It turns "choose a node" from manual labor into a background service.

---


![In this guide — How Does Automatic Proxy Server Selectio…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/automatic-proxy-selection/points.en.svg)

## Manual vs automatic

**Manual**: open the node list → pick one by feel → notice it's slow/dead → switch again... with 50 nodes this is impossible.

**Automatic**: the client runs health checks in the background → picks per policy → you never touch it. **What it does for you: periodic measurement, current-best selection, auto-switch on death**.

## Three automatic strategies

### urltest (latency-first)

Periodically probes each group member (e.g. `https://cp.cloudflare.com/generate_204`), picks the **lowest-latency alive node**:

```
Every 3 min:
  nodeA: 80ms
  nodeB: 120ms
  nodeC: timeout → unavailable
  nodeD: 95ms
Pick nodeA → use it until the next round
```

**The most common policy** — in daily use, "low latency" ≈ "good experience".

### fallback (order-first)

Pick the **first alive node in list order** — doesn't compare latency, just wants "alive":

```
Order: nodeA → nodeB → nodeC
Check: A dead, B alive → use B
A recovers → back to A (primary restore)
```

Suits **clear primary/backup relationships** — "good expensive nodes first, cheap ones as floor".

### load-balance

Use multiple nodes concurrently — covered last article; it's "use several", not "pick one".

## urltest internals

`urltest` is the 2027 default answer, but several parameters shape its behavior:

| Parameter | Role | Typical |
| --- | --- | --- |
| `interval` | How often to test | 3-5 min |
| `tolerance` | Latency tolerance (ms) | 50-100 |
| `url` | Test endpoint | `generate_204`-style light URL |
| `idle_timeout` | When to test less | 30 min |

**Tolerance matters**: it's not "strictly pick fastest" — if the current node is only 50ms worse than the best, don't switch; avoids flapping.

## Automatic selection's blind spots

- **Latency ≠ bandwidth**: an 80ms node at full speed may beat a 50ms node on a narrow pipe — urltest only sees latency
- **Latency ≠ unlock ability**: a fast node that can't reach Netflix is useless for streaming — latency and capability are different axes
- **Test traffic costs**: 50 nodes every 3 min ≈ 100MB/day of test traffic — matters on metered plans
- **The test URL itself may be blocked**: Cloudflare is unreachable in some regions — keep fallback URLs or regional endpoints

## Advanced: layered auto-selection

Mature setups **nest policies**:

```
[AI traffic] → selector:
            urltest(US low-latency group)   ← auto-pick fastest US node
            fallback(US backup group)        ← floor when all die
            direct                           ← last resort (visible failure)
```

Each layer is "automatic" — you declare "candidates + priority logic"; which machine answers changes constantly.

## Auto-selection in AirLane

[AirLane](/en/download)'s exit pools carry built-in selection:

- **Multiple strategies**: latency-best / ordered fallback / load-balanced / manual lock — per-pool config
- **Adaptive health-check cadence**: tighter under load, relaxed when idle — balances sensitivity vs overhead
- **Multi-dimensional health**: beyond latency — loss, unlock capability ("streaming-ok"/"AI-ok" tags)
- **Decision tracing**: see "which node is selected now and why" — automation isn't a black box

Auto-selection is basic hygiene for proxy clients — once tuned, node births, deaths, and drift are background events. You only manage "what each flow needs".

Related: [Failover routing](/en/blog/what-is-failover-routing) · [Load balancing](/en/blog/proxy-load-balancing) · [Proxy server groups](/en/blog/what-is-proxy-server-group)
