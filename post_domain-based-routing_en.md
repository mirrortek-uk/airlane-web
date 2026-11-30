# How to Route Network Traffic Based on Domain Names

Domain-based routing is the most common splitting method in proxy clients — **deciding each connection's path by its destination domain**: `google.com` through the proxy, `baidu.com` direct, `ads.tracker.com` dropped. It's precise, maintainable, and matches human intuition (we say "visit Google", not "connect to 142.250.x.x").

---


![In this guide — How to Route Network Traffic Based on Do…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/domain-based-routing/points.en.svg)

## Why domains are the natural splitting dimension

Versus IP routing:

| | Domain routing | IP routing |
| --- | --- | --- |
| Human-readable | ✅ `google.com` | ❌ `142.250.66.46` |
| CDN-friendly | ✅ one rule covers every IP | ❌ one domain = dozens of IPs |
| Stability | ✅ domains persist, IPs drift | ❌ IP pools churn |
| Rule size | ✅ one `geosite-google` | ❌ every IP range listed |

A domain may map to dozens of IPs (CDN), but an IP rarely serves more than a few domains — **domains are the more stable identity**.

## Four granularities of domain matching

From most to least precise:

```
domain          www.google.com      → exact single domain
domain-suffix   google.com          → google.com + all subdomains
domain-keyword  google              → any domain containing "google" (coarse)
domain-regex    ^.*\.google\.com$   → regex (flexible but slow)
```

In practice:

```
domain-suffix baidu.com → direct       # all of Baidu direct
domain google.com → proxy              # apex only, subdomains unaffected
domain-keyword ads → block             # anything with "ads" blocked (broad but effective)
```

**Prefer `domain`/`domain-suffix`; use `keyword`/`regex` sparingly** — the latter misfire (`googleapis.cn` isn't really Google).

## The prerequisite: the client must "see" the domain

The most-overlooked point — routing sees IP packets; to split it first needs to know **which domain this packet wants**. Three ways:

| Method | Mechanism | Reliability |
| --- | --- | --- |
| **Fake-IP** | Records `fakeIP↔domain` at DNS time | ⭐⭐⭐⭐⭐ Best |
| **Sniffing** | Reads TLS SNI / HTTP Host | ⭐⭐⭐⭐ Good |
| **Reverse DNS** | PTR lookups on the IP | ⭐⭐ Unreliable |

**Under Fake-IP, domain routing is perfect** — the app told the client where it's going when it asked DNS. Sniffing is the backup (catches direct connections that skip DNS).

## A typical domain-routing config

```
# Ads/trackers
domain-suffix doubleclick.net → block
domain-suffix ads.yahoo.com → block
geosite category-ads-all → block

# Domestic direct
domain-suffix cn → direct
geosite cn → direct
domain-suffix qq.com → direct

# AI services via dedicated exit
domain-suffix openai.com → US group
domain-suffix anthropic.com → US group
domain-suffix gemini.google.com → US group

# Streaming via unlock group
geosite netflix → unlock group
geosite disney → unlock group

# Fallback
→ auto group
```

## The domain rule-set ecosystem

Hand-writing rules is painful — community-maintained sets cover common needs:

- **geosite**: the v2ray project's domain categories — `geosite-cn`, `geosite-google`, `geosite-ads`, `geosite-openai`, etc.
- **Specialty sets**: streaming, AI, ads, malicious domains — load on demand
- **Custom sets**: package your own edge cases as local rule-sets

sing-box's binary SRS rule-sets support remote updates — they can self-refresh like subscriptions.

## Common pitfalls

- **Rule order**: `domain-suffix com` placed early matches every `.com` — generic rules go last, always
- **Keyword misfires**: `domain-keyword ads` also matches `downloads.com` — prefer suffix
- **Raw-IP apps**: apps connecting to IPs without domains bypass domain rules — IP rules are the fallback
- **Wildcards**: `*.google.com` has many subdomains, suffix catches all — carve out exceptions with exact `domain` rules placed earlier

## Domain routing in AirLane

[AirLane](/en/download)'s policy-tree "domain nodes" map directly onto this:

- A condition block picks "domain" → fill in suffix/exact/keyword
- Fake-IP mapping backed automatically — no sniffing details to manage
- Built-in geosite rule-set subscriptions — categories like `cn`/`ads`/`openai` drag straight into the tree
- **Domain decision tracing**: every connection shows which domain rule it hit — misrouting is one glance away

Domain routing is the most intuitive layer of "splitting" — nail it and 80% of routing needs are solved.

Related: [Rule-based routing](/en/blog/what-is-rule-based-routing) · [Split routing](/en/blog/what-is-split-routing) · [IP routing](/en/blog/ip-based-routing)
