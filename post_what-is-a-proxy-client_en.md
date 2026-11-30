# What Is a Proxy Client? A Complete Guide for Beginners

A proxy client is software on your device that **captures traffic and forwards it to proxy servers per rules**. If the proxy server is the "relay station", the client is the "dispatcher" — deciding which traffic takes which route, over which protocol, through which node.

---


![In this guide — What Is a Proxy Client? A Complete Guide…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-a-proxy-client/points.en.svg)

## Proxy client vs VPN: which comes first — client or protocol?

A commonly confused relationship:

| | Proxy client | VPN |
| --- | --- | --- |
| Essence | Traffic-dispatch software (no servers included) | The whole service — client + servers + protocol bundled |
| Servers | You bring your own (subscription/self-hosted) | Provider-operated |
| Protocols | Many (VLESS/Hysteria2/Trojan/SS…) | Usually a fixed few (WireGuard/OpenVPN) |
| Examples | sing-box, mihomo (Clash), v2rayN, AirLane | ExpressVPN, MirrorSpeed |

One line: **a VPN is a finished product; a proxy client is an engine** — and engines need fuel (nodes/subscriptions).

## What a proxy client does

1. **Captures traffic**: intercepts all or selected flows via virtual NIC (TUN) or system proxy settings
2. **Routes by rules**: this domain tunnels, that one stays direct, this app exits via US, that via Japan
3. **Encapsulates protocols**: encrypts and disguises your traffic per node protocol (VLESS, Hysteria2, Trojan…)
4. **Orchestrates nodes**: auto subscription updates, latency probes, failover

## Three generations of proxy clients

| Generation | Examples | Character |
| --- | --- | --- |
| Gen 1: single-protocol clients | Shadowsocks-Windows, v2rayN | One client, one protocol — plain and direct |
| Gen 2: rule-based proxies | Clash/mihomo | Config-file driven, mature rules+proxy-group model, huge ecosystem |
| Gen 3: orchestration platforms | **sing-box core + AirLane-type GUI** | Multi-protocol universal core + visual policy tree + observability |

Gen 2 brought the rules engine; Gen 3 turned rules from config files into a visual product — that's AirLane's positioning: sing-box covers protocol breadth while the policy tree makes orchestration usable by non-engineers.

## When you need a proxy client

- You have an airport subscription or self-hosted nodes → something must consume those resources
- You need fine-grained routing (AI via US, domestic direct, streaming via unlocked regions) → rules engine
- You run multiple protocols/nodes in parallel → multi-protocol core
- You want to see "how this traffic actually flowed" → observability

When you don't need one: you just want one-tap internet → an all-in-one VPN ([MirrorSpeed](https://www.mirrorspeed.com/)).

## How to choose

- **Have a subscription + want it easy**: [AirLane](/en/download) — one-click import, visual policy tree, 38+ protocols
- **Have a subscription + enjoy YAML**: stock mihomo/sing-box configs
- **No subscription + zero fuss**: all-in-one VPN fits better

Related: [What is sing-box](/en/blog/what-is-sing-box) · [TUN mode](/en/blog/what-is-tun-mode) · [Proxy subscriptions](/en/blog/what-is-proxy-subscription)
