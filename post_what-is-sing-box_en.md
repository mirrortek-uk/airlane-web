# What Is sing-box? A Complete Guide to the Universal Proxy Platform

sing-box is the **universal proxy core built by the SagerNet team**: one program natively speaks dozens of protocols (VLESS, Hysteria2, Trojan, Shadowsocks, WireGuard…), turning "pick a protocol" into "edit one config line". Since 2023 it's been the mainstream foundation for multi-protocol clients — and it's the kernel inside AirLane.

---


![In this guide — What Is sing-box? A Complete Guide to th…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-sing-box/points.en.svg)

## Positioning: not a client — a kernel

First separate sing-box from the client apps you actually use:

- **sing-box itself is a CLI program**: reads JSON config, runs the forwarding, has no UI
- **GUI clients build on top of it**: wrapping config and interaction into products — [AirLane](/en/download), the official sing-box GUIs, and various community clients are its shells
- Analogy: sing-box is the engine; clients are the cars built around it

## Why it won

| Dimension | sing-box | Previous gen (Clash/mihomo) |
| --- | --- | --- |
| Protocol coverage | 38+ native (VLESS/Reality, Hysteria2, TUIC, Trojan, SS/SSR, WireGuard…) | Mainstream few + plugins |
| Architecture | Unified core — protocols are config fields, not plugins | Per-protocol implementations |
| Inbound/outbound model | Unified abstraction — any protocol, any direction | Handled per protocol |
| DNS | Full subsystem (Fake-IP, split resolution, DoH/DoT) | Simpler |
| Routing | Powerful rules engine (domain/IP/GeoIP/rule-sets/process) | Clash-compatible rules |

The key difference is **protocol-as-config, not protocol-as-feature**: adding a Hysteria2 node is one JSON line — no new client, no waiting for releases.

## Core concepts at a glance

```
inbound (entry)  ──> route (rules)  ──> outbound (exit)
traffic enters      decides the exit    actual forwarding (node protocol)
```

- **inbound**: where traffic enters (TUN, SOCKS5, HTTP, mixed, virtual NIC)
- **route**: rules matching traffic to exits — domain/IP/GeoIP/process name
- **outbound**: where traffic goes (node protocol, direct, block, DNS module)

## Who it's for

- **Config writers**: raw JSON, docs at sing-box.sagernet.org
- **GUI users**: use a client built on it — [AirLane](/en/download) wraps sing-box's full power in a visual policy tree, no JSON needed
- **Developers**: embed it as a networking component

## The AirLane relationship

AirLane = sing-box core + visual orchestration layer:

- sing-box delivers **protocol coverage and forwarding performance** (38+ protocols, TUN, Fake-IP, rules engine)
- AirLane turns that into a **product** (policy tree, subscription import, health checks, decision tracing, Mesh)

You get all of sing-box's capability with product-grade UX instead of config files.

## Alternatives

- Stock sing-box: raw JSON for deep customization
- mihomo (Clash lineage): huge rules ecosystem, YAML configs
- All-in-one VPN: [MirrorSpeed](https://www.mirrorspeed.com/) — the zero-config option if you don't want to touch protocols

Related: [sing-box configuration](/en/blog/sing-box-configuration-guide) · [sing-box vs Clash](/en/blog/sing-box-vs-clash-2027) · [Protocol landscape](/en/blog/vpn-protocols-2027)
