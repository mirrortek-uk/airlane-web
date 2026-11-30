# What Are Proxy Inbounds and Outbounds in sing-box?

sing-box's pipeline has exactly three parts: **inbound (where traffic enters) → route (how it splits) → outbound (where it exits)**. Inbounds are the "entry doors", outbounds are the "destinations" — every config is permutations of these two endpoints.

---


![In this guide — What Are Proxy Inbounds and Outbounds in…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/sing-box-inbounds-outbounds/points.en.svg)

## inbound: the entry doors

How traffic gets into sing-box:

| Type | Scenario |
| --- | --- |
| `tun` | Virtual NIC capturing everything — cleanest takeover, apps unaware |
| `mixed` | SOCKS5 + HTTP ports together, apps pick either |
| `socks` | SOCKS5-only entry (the classic `127.0.0.1:1080`) |
| `http` | HTTP-proxy-only entry |
| `redirect`/`tproxy` | Linux transparent proxying, router/gateway setups |

Typical client setup: **TUN for full capture + mixed for app self-selection** — two inbounds side by side.

## outbound: the destinations

Where traffic ultimately goes:

| Type | Scenario |
| --- | --- |
| `vless`/`vmess`/`trojan`/`shadowsocks`/`hysteria2`/`tuic`/`wireguard` | Node outbounds — 38+ protocols |
| `direct` | Direct connection (no proxy) |
| `block` | Blackhole (ad/malware domains) |
| `dns` | DNS resolution module |
| `selector` | Manual picker (the GUI dropdown is this) |
| `urltest` | Auto-pick the fastest node |

## How they pair up

```
[app traffic] → inbound(tun)
   ├─ route: openai.com → outbound(vless-us)
   ├─ route: netflix.com → outbound(hysteria2-de)
   ├─ route: cn geoip → outbound(direct)
   └─ route: ads.com → outbound(block)
```

**Inbound decides "who gets in", route decides "where it goes", outbound decides "how it leaves"**. They're decoupled — one TUN entry can fan out to dozens of different exits.

## Common outbound combinations

- **Node pool + urltest**: multiple nodes in a `urltest` outbound, auto-picks lowest latency
- **selector + manual nodes**: the "pick node" dropdown in GUIs = a `selector` outbound
- **fallback**: first node dies → auto-switch to next
- **direct/block**: the catch-alls for split rules

## What it looks like in a GUI

This in/out model maps onto [AirLane](/en/download)'s product layer:

- `tun`/`mixed` inbounds → the "capture mode" setting
- Node outbounds → node lists + exit pools
- `route.rules` → **the policy tree** — JSON rules turned into visual branches
- `urltest`/`selector`/`block` → exit-pool strategies (latency-aware / health-aware / manual)

AirLane's policy tree is literally sing-box route rules rendered visually — you drag a diagram, JSON gets generated underneath.

Related: [What is sing-box](/en/blog/what-is-sing-box) · [sing-box config](/en/blog/sing-box-configuration-guide) · [TUN mode](/en/blog/what-is-tun-mode)
