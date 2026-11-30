# What Is a Proxy Chain? How Multi-Hop Proxy Connections Work

A proxy chain makes traffic **traverse multiple proxy nodes in sequence** — `you → nodeA → nodeB → nodeC → destination`. Each hop rewrites the apparent source, multiplying the difficulty of tracing. The cost: stacked latency and compounding complexity.

---


![In this guide — What Is a Proxy Chain? How Multi-Hop Pro…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-proxy-chaining/points.en.svg)

## Single-hop vs multi-hop

**Single-hop (normal)**:

```
you → node → destination
destination sees: node IP
traceback: destination → node → you  (one hop back)
```

**Multi-hop (chain)**:

```
you → A (nearby) → B (relay) → C (exit) → destination
destination sees: C's IP
traceback: destination → C → B → A → you  (multiple cross-jurisdiction hops)
```

Each hop only sees its immediate neighbors — A doesn't know the destination, C doesn't know you. **No middle node can reconstruct the full chain** — that's where the anonymity comes from.

## How chains are built

Two client-side approaches:

**Protocol-layer nesting**: the node protocol supports "reach via another node" (e.g. sing-box's `detour` field) — B's connection is established through A

**Forward-layer concatenation**: use node A's local SOCKS exit as node B's "direct target" — the client chains them itself

sing-box's `detour` is declarative multi-hop: `"detour": "node-a"` means "this outbound reaches its destination via node-a" — arbitrarily nestable.

## Real uses for multi-hop

| Use | Mechanism |
| --- | --- |
| **Stronger anonymity** | Each hop sees only neighbors; tracing requires multi-jurisdiction cooperation |
| **Bypass exit blocking** | Target blocks A's IP → `A → B → target` uses B's egress |
| **Hybrid protocol stacking** | Domestic leg on an anti-censorship protocol, overseas leg on a fast one — best of both |
| **Enterprise audit** | Company → audit proxy → exit — middle layer logs |
| **Landing nodes** | Residential/dedicated IP as the last hop, high-speed relays before it |

## The costs: three downsides

- **Stacked latency**: each hop adds RTT; three hops can total 300ms+
- **Bandwidth floor**: the slowest hop caps the whole chain
- **Complexity**: any single hop failure kills the chain; debugging is hard

Bottom line: **everyday circumvention doesn't need multi-hop** — single-hop + a good protocol (Reality/Hy2) suffices. Multi-hop is for special needs (high anonymity, exotic egress).

## Tor vs proxy chains

Tor is essentially "a designed three-hop chain" — guard/middle/exit, encrypted per hop. The differences:

- **Tor is fixed architecture**: three hops, random nodes, auto-rotating paths
- **Proxy chains are hand-built**: you pick hop count, nodes, and per-hop protocol

Tor trades performance for anonymity guarantees; chains are the flexible custom version.

## Multi-hop in AirLane

[AirLane](/en/download) makes chaining visual:

- **Chain editor**: drag nodes into a chain — `entry → relay → exit`, each hop can use a different protocol
- **Auto-generated detours**: compiles to sing-box `detour` nesting underneath
- **Per-hop health**: independent latency per hop — spot which hop slows the chain
- **Hybrid protocol chains**: the common "domestic Reality + overseas Hysteria2" combo works out of the box
- **Mesh networking** is essentially controlled multi-hop — optimal paths picked automatically between devices

Most users never need multi-hop, but when you do want "one extra hop" (landing node, IP mixing), AirLane makes it cost about as much as single-hop.

Related: [Proxy server groups](/en/blog/what-is-proxy-server-group) · [sing-box inbounds/outbounds](/en/blog/sing-box-inbounds-outbounds) · [Tor vs VPN vs proxy](/en/blog/vpn-vs-proxy-vs-tor)
