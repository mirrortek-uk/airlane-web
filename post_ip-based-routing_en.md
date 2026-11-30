# How IP-Based Routing Works: A Practical Guide

IP-based routing is **deciding paths by destination IP/subnet** — `8.8.8.0/24` via proxy, `192.168.0.0/16` direct, `geoip-cn` direct. Coarser than domain routing, but it's the **DNS-independent catch-all** — raw-IP apps, DNS failures, and domain-rule misses all get caught by IP rules.

---


![In this guide — How IP-Based Routing Works: A Practical…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/ip-based-routing/points.en.svg)

## Position: domain routing's complementary layer

Ideally you split by domain — but two traffic classes **have no domain by nature**:

- **Raw-IP apps**: games, P2P, IoT devices, tools connecting straight to IPs — the DNS step never happens
- **Domain-rule misses**: you configured `google.com → proxy`, but the app hits a Google IP not in any rule-set

IP routing is the **safety net under both** — whatever domain rules can't handle, IP rules catch.

## IP match syntax

```
ip-cidr 8.8.8.0/24        → a single prefix
ip-cidr 192.168.0.0/16    → private ranges (always direct)
geoip cn                  → IP-to-country database (by nation/ASN)
geoip private             → reserved/private addresses
```

Used alongside domain matching — the engine checks domain rules first, falls through to IP.

## IP ranges that must always go direct

Whatever your proxy setup, these must stay direct — otherwise you'll break things:

```
geoip private / ip-cidr:
  10.0.0.0/8          → private class A
  172.16.0.0/12       → private class B
  192.168.0.0/16      → private class C
  127.0.0.0/8         → loopback
  169.254.0.0/16      → link-local
  224.0.0.0/4         → multicast
```

**Private + loopback + multicast are the permanent head of any IP rule stack** — always first, always direct.

## GeoIP routing: the ace of IP splitting

`geoip` isn't one rule — it's an **IP-to-country database** (GeoLite-style, community-maintained):

```
geoip cn    → direct      # Chinese IPs direct
geoip us    → US group     # US traffic via US nodes
geoip jp    → JP group
geoip !cn   → auto group   # non-CN fallback proxied (inverted)
```

**`geoip cn → direct` is the classic China-user rule** — one line covers ~80% of "domestic traffic stays direct", leaving domain rules to handle only foreign sites.

## IP vs domain splitting

| | IP routing | Domain routing |
| --- | --- | --- |
| Granularity | Coarse (prefix-level) | Fine (domain-level) |
| DNS dependency | ❌ None | ✅ Fake-IP/sniffing |
| Raw-IP apps | ✅ | ❌ |
| CDN handling | ⚠️ one IP serving many domains misfires | ✅ |
| Rule size | Huge (tens of thousands in geoip) | Small (common domains are finite) |
| Catch-all | ✅ catches everything | ❌ misses domainless flows |

The right approach is **two layers stacked**:

```
1. Domain rules (fine-grained: google.com → proxy, baidu.com → direct)
2. IP rules (catch-all: geoip-cn → direct, private → direct, rest → auto group)
```

## Edge cases

- **Multi-domain CDN IPs**: `104.x.x.x` serves both google.com and example.com — IP routing can't tell them apart (which is why domain routing takes precedence)
- **GeoIP staleness**: IP ownership changes hands; stale databases misjudge countries — keep it updated
- **Performance**: tens of thousands of CIDR matches per connection — sing-box solves it with precompiled trees + binary SRS

## A typical IP rule stack (China users)

```
1. geoip private / loopback / multicast  → direct
2. Corporate intranet ranges             → direct
3. geoip cn                              → direct
4. geoip us / jp / streaming regions     → respective groups
5. Fallback                              → auto group (urltest)
```

## IP routing in AirLane

[AirLane](/en/download)'s policy-tree "IP nodes" map to this:

- Condition = "IP prefix" or "GeoIP" → drag geographic labels like `cn`/`private`/`us`
- Private/loopback rules ship as **non-deletable defaults** — users can't brick connectivity
- GeoIP database auto-updates (built-in SRS subscription)
- Decision tracing shows "which prefix/GeoIP matched this flow" — misrouting diagnosis at a glance

IP routing is the foundation layer — domain rules do the fine work, IP rules catch everything else. Together, splitting is complete.

Related: [Rule-based routing](/en/blog/what-is-rule-based-routing) · [Domain routing](/en/blog/domain-based-routing) · [GeoIP routing](/en/blog/what-is-geoip-routing)
