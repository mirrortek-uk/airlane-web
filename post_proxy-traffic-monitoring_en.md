# How to Monitor Network Traffic in a Proxy Client

Traffic monitoring is a proxy client's "cockpit" — **watching every connection's destination, exit, and volume in real time**. It's the shared foundation of debugging, performance tuning, and security auditing. The best policy tree means nothing if monitoring is a black box.

---


![In this guide — How to Monitor Network Traffic in a Prox…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/proxy-traffic-monitoring/points.en.svg)

## Five questions monitoring answers

| Question | Data |
| --- | --- |
| Who's using traffic? | Per-process/app stats |
| Where to? | Per-domain/IP stats |
| Via which path? | Per-exit/node/policy-branch stats |
| How much? | Totals, rates, time distributions |
| What's slow/dead? | Per-connection latency, failure rates |

## Three levels of client-side monitoring

### 1. Overview (dashboard)

```
Current rate:  ↓12.4MB/s ↑0.8MB/s
Today:         ↓3.2GB ↑280MB
Active conns:  147
Node health:   23/25 alive
```

The glance layer — "is the network okay right now, is traffic normal".

### 2. Connection layer (per-flow detail)

Each live connection's fields:

```
process     chrome.exe
target      openai.com:443
protocol    TCP / TLS
exit        US group → node-us-03 (Hysteria2)
policy hit  AI group → urltest → us-03
total       ↓45MB ↑2MB
duration    12m34s
```

**This is the debugging battleground** — "why isn't this site proxied" resolves here: rule didn't match, or the exit picked wrong.

### 3. History layer (trends/audit)

- Hourly/daily traffic curves
- Usage distribution by node/policy branch
- Anomaly logs (failovers, node deaths, rule misfires)

## Client monitoring vs OS tools

| | Client (inside proxy stack) | OS tools (netstat/TaskMgr) |
| --- | --- | --- |
| Exit visibility | ✅ knows which node | ❌ only sees IP connections |
| Process attribution | ✅ | ✅ |
| Policy hits | ✅ | ❌ |
| Protocol detection | ✅ (TLS/QUIC) | ⚠️ coarse |

**In-client monitoring is contextual** — it knows which policy routed this flow through which exit; OS tools see "a TCP connection".

## Three typical debugging scenarios

**Case 1: a site isn't proxied**

Check the connection layer: its "policy hit" is `direct` — the rules classified it as domestic (domain uncovered or GeoIP misjudged). Fix the rule.

**Case 2: sudden slowdown**

Overview shows one node overloaded → connection layer pins a background process pumping traffic (cloud sync / OS updates) → re-route it to direct or throttle.

**Case 3: frequent disconnects**

History shows failovers every 5 minutes → a node is flapping → swap it or add hysteresis.

## Monitoring and privacy

**Monitoring data is sensitive** — it records every domain you visit:

- Client monitoring lives **locally** — don't share screenshots casually
- Anyone on a shared device sees connection history — clean it periodically
- If you expose a remote Web UI, **authentication is mandatory** — otherwise anyone sees your entire traffic picture

## Traffic monitoring in AirLane

[AirLane](/en/download) implements this as **decision tracing**:

- **Full context per connection**: process, target, protocol, policy-tree path, exit node, counters — one record explains "why this flow went here"
- **Live dashboard**: rates/connections/node health visualized
- **Historical replay**: revisit past connections — debugging doesn't require reproduction
- **Local storage**: never leaves the device; configurable retention
- **Low overhead**: monitoring never touches the forwarding path; async persistence

An unmonitored proxy is flying blind — with decision tracing, every flow's story is explainable.

Related: [Rule-based routing](/en/blog/what-is-rule-based-routing) · [Path tracing](/en/blog/what-is-network-path-tracing) · [Failover](/en/blog/what-is-failover-routing)
