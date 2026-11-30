# What Is Split Tunneling and How Does It Work?

Split tunneling sends **some traffic through the VPN tunnel and the rest directly over your local network**. It's no longer an all-or-nothing switch — Netflix tunnels through a US exit while your banking app stays local, the two paths never interfering.

---


![In this guide — What Is Split Tunneling and How Does It…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-split-tunneling/points.en.svg)

## Why it exists

Full-tunnel VPNs create three real conflicts:

- **Wasted speed**: a local site routed through a faraway server picks up hundreds of pointless milliseconds
- **Service conflicts**: banking, corporate intranets, and local printers refuse or flag unfamiliar IPs
- **Wasted bandwidth**: P2P downloads through the VPN burn server traffic for no reason

Split tunneling answers the real question: **"which traffic actually needs the VPN?"**

## Three ways to split

| Method | Logic | Best for |
| --- | --- | --- |
| Per domain/IP | Named sites tunnel (e.g., only openai.com, netflix.com) | Fine-grained, most common |
| Per app | Named apps tunnel (e.g., only the browser) | Simple, coarse |
| Inverse | Everything tunnels except named exceptions | Full protection with a few opt-outs |

## How it works under the hood

The VPN client assigns traffic at the system routing layer: packets matching rules go to the tunnel interface; everything else takes the normal NIC. Modern implementations (WireGuard AllowedIPs, policy routing tables, TUN-based splitting) all follow this idea — they differ only in how rules are expressed.

## Typical scenarios

- **Light streaming mode**: only streaming domains ride the US node; everything else stays direct — no speed cost
- **Remote work**: only corporate subnets tunnel; personal traffic stays local
- **Torrent + daily use**: only the torrent client tunnels; browser and system stay direct
- **Censored networks**: blocked domains proxy, domestic domains direct — AirLane's split policies are built for exactly this, configured visually without route tables

## The security boundary of splitting

⚠️ Splitting has a flip side: direct traffic is fully exposed to your ISP/admins — same as no VPN. Don't trade protection for speed on sensitive flows — split by "what needs protection", not "what feels unimportant".

## Tooling

- Simple per-app splitting: built into all-in-one VPNs — [MirrorSpeed](https://www.mirrorspeed.com/) paid tiers support it
- Complex splitting (per-domain + per-traffic-type + multi-exit): needs a policy engine — [AirLane](/en/download)'s visual policy tree routes AI via US exits, streaming via unlocked regions, domestic direct, and ad blocking in one setup

Related: [Failover routing](/en/blog/what-is-failover-routing) · [What is a proxy client](/en/blog/what-is-a-proxy-client)
