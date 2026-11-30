# What Is a Proxy Server Group and How Does It Work?

A proxy server group (proxy group / outbound group) is a **logical grouping of nodes** — you classify dozens of servers by "purpose" into a few groups, and rules say "use the US group" rather than "use us-node-01". It's the abstraction layer of node management: nodes die, groups don't.

---


![In this guide — What Is a Proxy Server Group and How Doe…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-proxy-server-group/points.en.svg)

## Why group at all

Without groups, rules look like:

```
netflix → us-node-01
openai  → us-node-01
```

`us-node-01` dies → every rule pointing at it breaks, hand-edit each one.

With groups:

```
netflix → [US group]     ← auto-picks a live member
openai  → [US group]
```

`us-node-01` dies → `us-node-02/03/04` still in the group — **traffic switches invisibly, rules untouched**. The group is the nodes' fault-tolerance layer.

## Common group types

In sing-box, groups are just special outbounds:

| Type | Behavior | Scenario |
| --- | --- | --- |
| `selector` | Manual pick | The GUI dropdown — "use this one" |
| `urltest` | Periodically speed-test, auto-pick fastest | Default — leave it to the machine |
| `fallback` | First dies → auto-switch to next | Clear priority backup chain |

Clash adds `load-balance` (which sing-box approximates with urltest).

## Typical organization

By **geography**:

```
[US group] = us-01, us-02, us-03
[JP group] = jp-01, jp-02
[HK group] = hk-01 ... hk-04
```

By **purpose**:

```
[Streaming group] = Netflix-unlocking nodes (cross-region ok)
[AI group]        = low-latency + AI-reachable nodes
[Download group]  = fat pipes where latency doesn't matter
```

By **quality**:

```
[Fast group]   = urltest auto-pick
[Backup group] = fallback, manual safety net
```

## Composition: the policy tree

Groups get powerful through **nesting** — a sing-box selector/urltest can contain other groups:

```
[AI traffic] → selector([
    urltest(US group),    ← fastest US node normally
    fallback(JP group),   ← fall back to Japan if all US dies
    direct                ← last resort
])
```

This is the embryo of a "policy tree" — traffic follows branches, each with its own selection logic. Clash's "proxy group nesting" is just outbound composition in sing-box.

## AirLane's exit pools = visualized groups

[AirLane](/en/download) turns groups into **exit pools**:

- Nodes classified into pools by tag/region/purpose
- Each pool has a selection strategy (latency-aware / health-aware / manual / load-balanced)
- Policy-tree leaves point at pools, not concrete nodes
- Pool dashboard: which node is alive, which is slow, which pool needs capacity — at a glance

- When a node drops, the policy tree needs zero edits — the pool fails over internally

That's "nodes die, groups don't" turned into product: you configure topology and policy, not IPs.

Related: [Proxy nodes](/en/blog/what-is-a-proxy-node) · [sing-box inbounds/outbounds](/en/blog/sing-box-inbounds-outbounds) · [Proxy chains](/en/blog/what-is-proxy-chaining)
