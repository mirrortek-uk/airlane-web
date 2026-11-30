# How to Design a Reliable Multi-Node Proxy Architecture

A multi-node proxy architecture is **system design that assumes no single node can be trusted** — nodes will die, but your network must not die with them. It elevates nodes from "resources" to "pools", and composes health checks, auto-selection, load balancing, failover, and multi-protocol redundancy into **a system that assumes failure by default**. This is the engineering behind AirLane's exit pools.

---


![In this guide — How to Design a Reliable Multi-Node Prox…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/multi-node-proxy-architecture/points.en.svg)

## Why a single node is doomed

Every node faces:

- **IP blocking**: the most common death, unpredictable
- **Server failures**: VPS crashes, carrier maintenance, quota exhaustion
- **Path degradation**: mid-link congestion — node fine but latency explodes
- **Protocol identification**: GFW upgrades; a protocol suddenly stops working

**A single-node architecture's ceiling is the node's own availability** — 99% uptime means ~14 minutes down daily. Multi-node turns "a point failed" into "the system remains".

## The five layers

### 1. Node layer: pooling

```
US pool:    [us-01, us-02, us-03, us-04]
JP pool:    [jp-01, jp-02]
EU pool:    [de-01, nl-01]
Backup pool: [backup-01]
```

Grouped by geography/purpose, each holding N≥2 — **redundancy inside every pool**.

### 2. Health-check layer

Perpetual URL tests against every node — latency, availability, loss. Death flagged, recovery rejoined, flapping dampened. **Pools without health checks are blind**.

### 3. Selection-policy layer

How a pool picks its current node:

- `urltest`: fastest alive
- `fallback`: first alive in order
- `load-balance`: spread across several
- `selector`: manual lock

### 4. Split-routing layer (policy tree)

Which flows go to which pool — AI to the US pool, streaming to the unlock pool, domestic direct. Split and selection are separate concerns: **the tree decides "which pool", the pool decides "which member"**.

### 5. Protocol-redundancy layer

Topmost redundancy is **the protocol itself** — auto-swap when one fails:

```
Primary:  VLESS+Reality (strong TCP camouflage)
Backup:   Hysteria2 (UDP performance)
Fallback: VMess+WS+TLS (broadest compatibility)
```

Protocols die for different reasons (TCP QoS vs UDP cut vs fingerprinting) — multi-protocol redundancy survives "a whole class gets taken out".

## A real deployment

A medium-scale architecture:

```
[Client]
    │
    ├─ TUN capture
    │
    ├─ Policy tree:
    │   ├─ AI → US pool (urltest)
    │   ├─ Streaming → unlock pool (fallback)
    │   ├─ Domestic → direct
    │   └─ Fallback → auto pool (urltest)
    │
    ├─ Exit pools (health + failover):
    │   ├─ US:     us-01~04 (VLESS+Reality)
    │   ├─ Unlock: sg-01~02 (Hysteria2)
    │   ├─ Backup: hk-01    (VMess+WS+TLS)
    │
    └─ Node sources: subscription A + B + self-built VPS
```

Key features:

- **N≥2 per pool**: intra-pool redundancy as first defense
- **Multiple sources**: airport A dies → airport B remains
- **Protocol diversity**: TCP/UDP classes mixed
- **Failover at every layer**: node → pool → protocol, three lines of defense

## Common architecture mistakes

| Mistake | Consequence |
| --- | --- |
| All nodes same protocol | Protocol dies = everything dies |
| Single subscription source | Provider exit = all nodes die together |
| One node per "pool" | Fake multi-node, still a SPOF |
| No health checks | Dead nodes squatting in rotation |
| Failover without hysteresis | Flapping worse than downtime |
| Cold backup nodes | Failover into a cold start — latency spikes |

## Self-built vs airport multi-node thinking

**Airport users**: subscribe to multiple providers + client-side pooling — sourcing outsourced, management local

**Self-built users**: multiple VPSes + different regions + different protocols + different vendors — sourcing self-owned; **the disaster case is same-vendor/same-region wipes**

Hybrid is most common: **airport subscriptions primary + a self-built VPS as last resort**.

## The architecture in AirLane

[AirLane](/en/download) productizes the whole stack:

- **Exit pools**: built-in health checks + failover + optional LB — pool-level availability
- **Policy tree**: inter-pool routing and degradation paths visualized
- **Multi-protocol mixing**: 38+ protocols — VLESS+Reality/Hy2/Trojan/SS-2022 in any pool
- **Subscription merging**: multiple airports + manual nodes unified
- **Decision tracing**: every layer's reasoning inspectable — architecture isn't a black box

Multi-node design in one line: **assume nodes die, then make their deaths invisible**.

Related: [Failover routing](/en/blog/what-is-failover-routing) · [Proxy server groups](/en/blog/what-is-proxy-server-group) · [Mesh networks](/en/blog/what-is-mesh-network)
