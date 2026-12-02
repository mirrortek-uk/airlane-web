# DNS Configuration Inside a VPN: The Principles and Traps You Must Understand

Most people's understanding of VPN DNS stops at "paste 8.8.8.8 in" — on Chinese networks that mental model is a trap. **DNS inside a VPN isn't an option, it's the foundation the entire routing stack sits on**: misconfigure it and at best sites won't open and speeds halve — at worst you think you're encrypted while your domain list walks around naked.

This post covers the real principles: why DNS config matters so much on Chinese networks specifically, the three classic failure modes of bad config, what the correct design looks like, and how two products (AirLane and MirrorSpeed) each implement it with different trade-offs.

---

![In this guide — VPN DNS configuration: principles and traps](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/vpn-dns-config-guide/points.en.svg)

## Why DNS is the foundation: resolve first, connect second

Every connection happens in this order: **resolve the domain to an IP → decide which route the traffic takes → actually connect**. DNS sits at the very top of the chain — if it answers wrong, every later step executes on a wrong premise:

- **Resolution drives routing**: which IP the client sees determines whether the flow goes direct or proxied — misrouted DNS steers traffic to the wrong exit
- **The query path is itself a leak surface**: DNS defaults to plaintext over UDP 53, so your ISP reads every domain you ask about (see [UDP DNS leaks](/en/blog/what-is-a-dns-leak))
- **Resolution quality drives experience**: for the same domain, a local resolver gives you the nearest CDN edge while an overseas resolver hands you an edge halfway around the world — a several-fold speed difference

## The special difficulty on Chinese networks: you can't win on either side alone

DNS config is hard on domestic Chinese networks because **two opposing requirements hold at the same time**:

- **Overseas domains can't use local DNS** — the GFW poisons queries for blocked domains with forged IPs. Ask local DNS for google.com and you get a fake address; the connection can never reach the real server — half of all "VPN is on but Google won't open" reports are exactly this
- **Domestic domains can't use overseas DNS** — a foreign resolver doesn't know you're in China; it returns CDN edges optimized for overseas users. Visit Taobao or iQiyi and you get routed to an overseas edge — unbearably slow and sometimes broken

So the correct design is necessarily **split-DNS**: domestic domains resolve locally (fast, CDN-optimal, unpoisoned), overseas domains resolve remotely inside the tunnel (dodging poisoning, getting real IPs) — **whoever poisons gets bypassed, whoever is near does the resolving**.

![Split-DNS paths: domestic domains resolve locally to nearest CDN IP and go direct; overseas domains resolve remotely inside the tunnel to real IPs and go via proxy; an overseas domain mistakenly sent to local DNS gets a poisoned fake IP](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/vpn-dns-config-guide/split-dns-flow.en.svg)

## The three classic failure modes of bad config

| Symptom | Root cause | Which layer failed |
| --- | --- | --- |
| **VPN on, but specific sites won't open** | Overseas domain hit local DNS, got a poisoned IP | Wrong split |
| **Domestic sites slow, video stutters** | Domestic domain resolved via overseas DNS, got a far-away CDN IP | Wrong split |
| **"Encrypted" but the ISP knows everything** | Queries never entered the tunnel/core — naked UDP 53 | Missing capture — [DNS leak](/en/blog/what-is-a-dns-leak) |

Note how sneaky the third one is: the first two show symptoms, the leak is silent — everything "works," you're just exposed.

## The second trap: is DoH actually required?

The usual instinct is "of course DNS should be encrypted — enable DoH." A counterintuitive engineering fact: **encrypted DNS is only valuable when the query path crosses untrusted segments**.

- When a query travels **local network → public resolver**, the path carries ISPs and middlemen — DoH earns its keep
- When a query travels **your own tunnel → remote resolver**, the tunnel *is* the encryption layer — DoH is a second lock stacked on an existing lock, buying no extra safety but adding extra failure points

A second, more practical fact: **DoH breaks more easily on bad nodes** — crowded/free nodes often return 403s or certificate errors to DoH, and the lookup simply fails; plaintext TCP DNS works wherever TCP can be forwarded, which is far more robust. That's the deliberate reason MirrorSpeed uses plain TCP DNS — details below.

## How the two products solve it

The core approach is identical — **resolve by domain origin + capture DNS inside the proxy core** (same sing-box architecture family: queries are pulled into the core via `hijack-dns`, IPv6 gets `::/0` to block bypass). The differences are depth and trade-offs:

| Dimension | AirLane | MirrorSpeed |
| --- | --- | --- |
| Split-DNS | ✅ domestic→local / overseas→encrypted upstream | ✅ domestic→Ali/system / overseas→remote via tunnel |
| Core DNS capture | ✅ hijacked into core under TUN | ✅ same (sing-box hijack-dns) |
| **Resolution mode** | ✅ Fake-IP virtual range — queries never leave, zero latency, domain preserved | ✅ real resolution — no virtual IPs, compatibility first |
| **Poisoning response** | ✅ runtime probe + auto-switch to encrypted channel | ✅ static per-domain paths — no runtime probing, predictable |
| **Upstream config** | ✅ three presets + custom DoH/DoT | ✅ locked to trusted upstreams (Cloudflare/Google + Ali) — zero decisions |
| **Encrypted DNS** | ✅ DoH available | ✅ **deliberately plaintext TCP** — safe inside the tunnel, tougher on bad nodes |
| Observability/automation | ✅ chain-trace DNS hop, leak-test DNS dimension, one-click DNS profiles | ✅ minimal by design — no toggles, the product decides for you |

**The difference is fundamentally two user profiles**:

- **AirLane treats DNS as a systems problem** — Fake-IP (queries never leave the device), poisoning detection (auto-bypass on poison), multiple presets + custom encrypted upstreams, and a chain-trace view. The advantage is **maximum control surface and verifiability** for people willing to understand the mechanics — you can see where every domain resolves, and the leak test proves rather than promises
- **MirrorSpeed treats DNS as a reliability problem** — same split + capture core, with the configuration surface collapsed to zero decisions: upstreams locked to a trusted set, **deliberate plaintext TCP** for connectivity on bad nodes, and static predictable behavior. The advantage is **fault tolerance for free-tier users and bad-node conditions** — not feature-complete, but guaranteed to work on any node that can forward TCP

One line: **same architecture family — AirLane builds depth, MirrorSpeed builds toughness**.

## What the rest of the market does (and why it doesn't fit China)

Zoom out and you'll see the two products' "split-DNS + core capture" is the **proxy-client ecosystem's** standard — while big all-in-one VPNs took a different road:

| Camp | Examples | DNS approach | China fit |
| --- | --- | --- | --- |
| **Big all-in-one VPNs** | ExpressVPN / Nord / Surfshark / Proton / Mullvad | **Full-tunnel resolution**: a private resolver on every server, all DNS through the tunnel unconditionally — ExpressVPN states plainly that all queries go through their servers regardless of split settings | Fine for privacy, but **domestic domains resolve overseas too** → wrong CDN edges, slow domestic sites. No split-DNS because their market doesn't need it |
| **Rare exceptions** | Windscribe | Genuine split-DNS (per-domain alternate resolver, powered by Control D/ctrld) | Right idea, niche positioning |
| **Enterprise split DNS** | Windows NRPT / Tailscale | Splits by trust domain: corp names to internal resolvers, rest to public | Different goal — intranet-vs-public, not anti-poisoning |
| **Public encrypted resolvers** | Cloudflare 1.1.1.1 / NextDNS / AdGuard | Encrypted queries but **resolution only, no routing** | Fixes leaks, not the origin decision |
| **Proxy-client ecosystem** | Clash/mihomo/sing-box/Shadowrocket, incl. AirLane & MirrorSpeed | **Split-DNS + core capture is the default**, Fake-IP or real resolution optional | The answer Chinese users voted for |

The counterintuitive conclusion: **big vendors' "everything through our resolver" is right for privacy but exactly wrong for China** — it satisfies neither of the dual constraints from the start of this post (overseas needs poison-dodging, domestic needs CDN affinity). That's part of why the domestic mainstream is proxy clients, not all-in-one VPNs — and MirrorSpeed's plain-TCP-DNS trade-off for bad nodes is a detail even most proxy clients don't bother with.

## Verify your own config

- `dnsleaktest.com` Extended Test — the DNS shown should be tunnel-side/remote, not your local ISP
- Domestic sites slow but overseas fine? Domestic domains are probably being misrouted to overseas resolvers
- Google won't open but other overseas sites work? That domain's queries are probably leaking to local DNS (poisoning hit)
- [AirLane](/en/download) users can just run a chain trace — DNS is its own hop, timed individually, showing where it resolved and whether it got poisoned

## Related tools

- **Reliability-first, zero-config**: [MirrorSpeed](https://www.mirrorspeed.com/) — Split-DNS + core capture kept lean, deliberately plaintext TCP DNS for robustness on bad nodes, and the free tier gets the same DNS guarantees
- **Control-first, verifiable**: [AirLane](/en/download) — Fake-IP, poisoning detection, presets/custom encrypted upstreams, and a per-hop chain trace on top of the split — for people who want to *see* exactly where their DNS goes

Related: [UDP DNS leaks](/en/blog/what-is-a-dns-leak) · [What is DoH](/en/blog/what-is-doh) · [Fake-IP mode](/en/blog/what-is-fake-ip-dns) · [DNS hijacking](/en/blog/dns-hijacking-explained) · [Domain-based routing](/en/blog/domain-based-routing) · [QUIC leaks](/en/blog/what-is-quic-leak)
