# What Is Rule-Based Routing? A Practical Guide

Rule-based routing is a proxy client's core capability — **it decides each connection's exit based on "the traffic's characteristics"**: domain is `google.com` → take the US node; `baidu.com` → direct; an ad domain → drop it outright. It turns the proxy from a global on/off switch into a per-flow scheduling system.

---


![In this guide — What Is Rule-Based Routing? A Practical…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-rule-based-routing/points.en.svg)

## Without rules: two extremes

Early proxies had exactly two modes:

- **Global proxy**: everything through the node — even domestic sites detour overseas, slow and wasteful
- **Global direct**: nothing proxied — manually toggle when you need it

Rule-based routing made "proxy what needs it, direct what doesn't" an automatic behavior — **configure once, invisible forever**.

## What a rule looks like

A rule = **match condition + action**:

```
domain(google.com)        → proxy-us
domain-suffix(baidu.com)  → direct
geoip(cn)                 → direct
domain-keyword(ads)       → block
process-name(chrome.exe)  → proxy-jp
port(22)                  → direct
```

**Match top-to-bottom; the first hit wins** — rule order is priority.

## Match dimensions

Modern clients (sing-box/Clash/AirLane) can match on:

| Dimension | Examples | Notes |
| --- | --- | --- |
| **Domain** | `domain`, `domain-suffix`, `domain-keyword` | Most common; precise under Fake-IP |
| **IP/prefix** | `ip-cidr`, `geoip` | IP-direct apps, geo-splitting |
| **Port** | `port`, `port-range` | 22 direct, 443 proxied |
| **Protocol** | `network(tcp/udp)`, `protocol(bittorrent)` | UDP splitting, BT detection |
| **Process** | `process-name`, `process-path` | Per-.exe routing on Windows |
| **User/interface** | `user`, `interface` | Multi-user/multi-NIC setups |

## Action types

- `direct`: connect directly, no proxy
- `proxy`/`selector(group)`: through a proxy/specified group
- `block`: blackhole (ads/malicious domains)
- `dns-out`: dedicated DNS handling
- `reject`: actively refuse (more decisive than block)

## Rule sets: community-maintained libraries

Hand-writing rules is tedious — communities maintain ready-made rule-sets:

- **geosite**: domain categories (`geosite-google`, `geosite-cn`, `geosite-ads`)
- **geoip**: IP geolocation (`geoip-cn`)
- **Specialty lists**: streaming unlocks, AI services, ad domains

sing-box rule-sets are binary SRS files — far better than Clash's giant YAML lists (fast loading, remote updates).

## A typical rule stack

A sensible setup for a China-based user (top to bottom):

```
1. Ad domains          → block
2. Corporate intranet  → direct
3. Domestic domains/IPs → direct
4. AI services         → US group
5. Streaming           → unlock group
6. Other foreign       → auto group (urltest)
7. Fallback            → direct
```

Rules get more specific higher up, more catch-all lower down — **"specific first, generic last" is the fundamental ordering principle**.

## The engineering problems

- **Order is semantics**: wrong order = wrong priority — a `block` at the bottom does nothing
- **Rule-set versions**: geosite/geoip update; stale sets misfire or miss
- **Fake-IP dependency**: domain rules require the client to see domains — without Fake-IP/sniffing you can only route by IP coarsely
- **Performance**: thousands of rules per connection — binary rule-sets (SRS) and precompilation matter

## AirLane's policy tree = visualized rule routing

[AirLane](/en/download) renders this "rule list" as a **policy tree**:

- Each node is a match condition (domain/IP/process/protocol...), each branch an action
- Drag branches to reorder priority — no memorizing "higher = first"; the tree expresses it naturally
- Built-in rule-sets auto-update — geosite/geoip fetched remotely
- **Decision tracing**: every connection shows "which rule it hit" — no guessing during debugging

The policy tree is literally sing-box `route.rules` rendered as a graph — same logic, comprehensible form.

Related: [Split routing](/en/blog/what-is-split-routing) · [Domain routing](/en/blog/domain-based-routing) · [sing-box configuration](/en/blog/sing-box-configuration-guide)
