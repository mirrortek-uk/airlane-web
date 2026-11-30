# What Is DNS Routing and Why Does It Matter?

DNS routing is the policy of **dispatching DNS queries to different resolvers by domain characteristics** — `google.com` resolves via the proxy or Cloudflare DoH, `baidu.com` via Ali DNS direct, ad domains get `0.0.0.0` straight back. It's the core of a proxy client's DNS module — deciding "who answers each domain's question".

---


![In this guide — What Is DNS Routing and Why Does It Matt…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-dns-routing/points.en.svg)

## Why DNS needs "routing" too

A single resolver causes three problems in proxy setups:

- **Domestic DNS resolving foreign domains**: answers get poisoned or return suboptimal CDN nodes (google.com resolved to a European mirror — latency explodes)
- **Foreign DNS resolving domestic domains**: a round trip and back — and domestic CDNs assign nodes by query origin, so a foreign resolver gets wrong-region IPs
- **Ad/tracker domains get real answers**: waste

**DNS routing is "pick the optimal resolution path per domain"** — isomorphic to traffic splitting.

## DNS routing rule dimensions

Same as traffic rules, applied to queries:

```
domain(google.com)      → remote resolve / Cloudflare DoH
domain-suffix(cn)       → Ali DoH direct
geosite(ads)            → blackhole (0.0.0.0)
geoip(cn)               → domestic DNS
default                 → system DNS
```

**Match first, then dispatch — whichever rule hits owns the answer.**

## Four DNS exits

| Exit | Mechanism | Best for |
| --- | --- | --- |
| **Local DNS** (`local`) | OS default | Domestic, fallback |
| **Domestic public DoH** | Ali/Tencent `223.5.5.5` | Precise domestic resolution |
| **Foreign encrypted DNS** | Cloudflare/Google DoH | Foreign domains (needs proxy or reachability) |
| **Remote resolve** (`remote`) | The proxy node resolves for you | Foreign domains (best — returns node-side optimal IPs) |
| **Fake-IP** | Locally fabricated IPs | Default posture |
| **Blackhole** | Returns 0.0.0.0 | Ads/trackers |

## Why "remote resolve" is the gold standard

The most elegant approach: **let the proxy node resolve for you** —

```
App asks google.com
  → client forwards the query to the proxy node
  → node resolves locally (US perspective)
  → returns the US CDN's optimal IP
  → connection proxied to that IP
```

**You get "the optimal answer from the node's vantage point"** — CDNs assign IPs by the resolver's location, so remote resolution naturally returns the right one. That's why sing-box configs point foreign domains at `remote` in `dns.rules`.

## A typical DNS routing config

sing-box's `dns.servers` + `dns.rules`:

```json
{
  "servers": [
    {"tag": "local",   "address": "223.5.5.5"},
    {"tag": "remote",  "address": "https://1.1.1.1/dns-query", "detour": "proxy"},
    {"tag": "block",   "address": "rcode://refused"}
  ],
  "rules": [
    {"geosite": "ads",     "server": "block"},
    {"geosite": "cn",      "server": "local"},
    {"geosite": "google",  "server": "remote"},
    {"geosite": "openai",  "server": "remote"}
  ]
}
```

Reading: **ads blackholed, domestic direct, foreign remote** — the three-part DNS routing skeleton.

## DNS routing vs Fake-IP

Complementary layers:

- **Fake-IP manages the answer layer**: the fake IP the app receives triggers domain-based traffic routing later
- **DNS routing manages the resolution layer**: when real resolution is needed (remote for proxied, local for direct), which resolver handles it

Full path: app asks → Fake-IP answers instantly (domain recorded) → app connects to fake IP → routed to "proxy" → **remote DNS does the real resolution** → connection established.

## Common pitfalls

- **Foreign domains via local**: poisoned/suboptimal IPs — proxied traffic lands on wrong CDN nodes
- **Domestic domains via remote**: detour + foreign-perspective CDN IPs — slow
- **DoH endpoint itself blocked**: Cloudflare's `1.1.1.1` isn't directly reachable from China — remote DNS needs `detour: proxy` to work at all
- **Rule order**: first hit wins, same as traffic rules — `geosite-ads` must precede `geosite-cn` (or domestic ad domains hit the direct rule first)

## DNS routing in AirLane

[AirLane](/en/download) ships this as a tuned preset:

- **Three-part skeleton on by default**: ads blackholed / domestic via direct DoH / foreign via remote resolution
- `detour: proxy` auto-configured — you never need to know "how remote DNS reaches through the proxy"; it's right out of the box
- DNS decision tracing: each query shows which DNS exit it took — debugging is direct observation
- Overridable: power users can pin a domain to a specific resolver

Related: [DNS hijacking](/en/blog/dns-hijacking-explained) · [Fake-IP mode](/en/blog/what-is-fake-ip-dns) · [DoH vs DoT](/en/blog/encrypted-dns-doh-vs-dot)
