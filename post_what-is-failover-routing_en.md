# What Is Failover Routing and How Does It Improve Reliability?

Failover routing is the mechanism of **automatically switching to a backup path when the primary fails** — node A dies, traffic moves to node B seamlessly, the user never notices. It's the product-level answer to "nodes die": not "make nodes immortal", but "dying shouldn't affect you".

---


![In this guide — What Is Failover Routing and How Does It…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-failover-routing/points.en.svg)

## Why failover is needed

Real-world proxy node availability is far below 100%:

- **IP blocked**: the most common death — often kills whole batches
- **Server crashes**: VPS reboots / oversold hosts / quota exhaustion
- **Network blips**: intermediate link problems — node alive but unreachable
- **Congestion**: alive but unusably slow

A client without failover means: **a node dies = you hand-switch**. Do that several times daily and the proxy becomes a job.

## Core mechanics

```
Detect: node A fails health checks (N consecutive timeouts/losses)
  ↓
Mark: A flagged "down", removed from available set
  ↓
Switch: affected traffic reroutes to backup node B
  ↓
Recover: A rejoins the pool once healthy (configurable hysteresis)
```

Four components: **health checks, eviction policy, switch action, recovery policy**.

## Types of health checks

| Method | Mechanism | Pros | Cons |
| --- | --- | --- | --- |
| **ICMP ping** | Ping the node IP | Lightweight | Pingable ≠ proxyable |
| **TCP connect** | Connect to the port | Tests the service port | Doesn't test actual proxy ability |
| **URL test** | Fetch a test URL via the node (`cp.cloudflare.com`) | End-to-end truth | Costs traffic |
| **Passive** | Watch real-flow failure rates | Zero overhead | Slower detection |

Modern clients (sing-box/Clash.Meta/AirLane) default to **URL tests** — fetch a light endpoint through the node for ground-truth availability.

## Failover granularity

**Connection-level**: new connections go to live nodes, old ones die naturally — minimal disruption, most common.

**Session-level**: migrate existing connections to the new node — seamless but complex (QUIC connection migration barely supports it).

**Pool-level**: mark an entire pool dead, trigger higher-layer backup paths — disaster scenario.

Most implementations do **connection-level** — cheapest, and good enough.

## failover vs urltest vs fallback

Related but distinct:

| | failover | urltest | fallback |
| --- | --- | --- | --- |
| Essence | Umbrella term | **Pick fastest** group policy | **First alive in order** policy |
| Trigger | Node failure | Periodic retest | Current node failure |
| Selection logic | Any alive | Fastest | List order |
| Best for | Everything | Speed-seeking | Clear primary/backup |

`urltest` is failover's "smart edition" (fastest alive); `fallback` is the "naive edition" (first alive in order).

## Flapping and recovery traps

**Flapping**: a node oscillates between alive/dead — traffic ping-pongs worse than a clean outage.

Countermeasures:

- **Hysteresis**: rejoin requires M consecutive successes; eviction requires N failures — asymmetric thresholds prevent flapping
- **Cooldown**: forced wait before rejoin consideration
- **Half-open probing**: trickle a little traffic first, ramp up when stable

## Failover in AirLane

[AirLane](/en/download)'s failover is layered:

- **Health checks**: URL test primary, ICMP/TCP backup — auto-selected per node type
- **Intra-pool failover**: node dies → pool rotates to the next — policy tree untouched
- **Inter-pool failover**: pool A fully dead → tree can degrade to pool B
- **Protocol failover**: a protocol gets QoS'd → auto-try alternates (UDP dead → TCP nodes)
- **Visual decision tracing**: failover events logged — "when and why it switched" is auditable

Failover isn't "configure once" — it's **continuous node health management**. Well-tuned failover makes node birth and death invisible to you.

Related: [Proxy server groups](/en/blog/what-is-proxy-server-group) · [Automatic selection](/en/blog/automatic-proxy-selection) · [Load balancing](/en/blog/proxy-load-balancing)
