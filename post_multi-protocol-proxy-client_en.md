# What Is a Multi-Protocol Proxy Client?

A multi-protocol proxy client = **one client speaking many proxy protocols natively** (VLESS, Hysteria2, Trojan, Shadowsocks, WireGuard…). No more one-app-per-protocol — a single core orchestrates them all and picks the best one per traffic type.

---


![In this guide — What Is a Multi-Protocol Proxy Client?](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/multi-protocol-proxy-client/points.en.svg)

## Why single-protocol clients died out

The early ecosystem ran one client per protocol: Shadowsocks-Windows for SS, v2rayN for VMess, a separate Trojan app. Evolution exposed the problems:

- **Protocols have lifecycles**: SS got probed, VMess got identified, Reality took over — clients had to keep being replaced
- **Airports ship mixed protocols**: a modern subscription often contains SS + VLESS + Hysteria2 nodes together — single-protocol clients can't consume that
- **Networks differ**: the same protocol performs wildly differently across networks — you need to switch on the fly

Multi-protocol clients turn protocols from "pick one" into "have them all, swap anytime" — protocols become pluggable transports, not locked-in product shapes.

## Two generations of multi-protocol design

| Generation | Examples | Approach |
| --- | --- | --- |
| Core + plugins | Clash, mihomo | Each protocol implemented separately, unified by a rules engine |
| Unified core | **sing-box** | One general-purpose core natively supports everything — protocol is just a config field |

sing-box's "universal core" approach defines the post-2023 direction: protocol differences collapse into configuration while routing/outbound/inbound share one engine — the same core [AirLane](/en/download) is built on.

## Real-world value

### Protocol rotation vs detection

When mass fingerprinting kills a protocol during sensitive periods, switching VLESS→Reality→Hysteria2 restores access — multi-protocol turns "keep a backup protocol" from advice into built-in capability.

### Assigning protocols per traffic type

```
AI tools    → VLESS+Reality (covert, stable)
Streaming   → Hysteria2 (fast)
Domestic    → direct
P2P         → WireGuard node
```

Different needs, different protocols — which used to mean four separate clients. [AirLane](/en/download)'s policy tree makes the whole orchestration visual: drag one rule and a traffic class gets its protocol and exit pool.

### Universal subscription compatibility

Whatever protocol mix your airport ships imports and runs immediately — no more "this client doesn't support that node".

## How to choose

- **Mixed subscriptions + want control**: [AirLane](/en/download) (sing-box core, 38+ protocols)
- **Config-file purists**: stock mihomo/sing-box
- **Don't want to think about protocols**: all-in-one VPN ([MirrorSpeed](https://www.mirrorspeed.com/)) hides protocol selection entirely

Related: [What is sing-box](/en/blog/what-is-sing-box) · [2027 protocol landscape](/en/blog/vpn-protocols-2027) · [Proxy clients](/en/blog/what-is-a-proxy-client)
