# What Is GeoIP Routing and How Does It Work?

GeoIP routing **splits traffic by the destination IP's geographic ownership** — `geoip-cn → direct` means "Chinese IPs go direct", `geoip-us → US group` means "US traffic via US nodes". It's the ace form of IP routing — one rule covers an entire country's traffic without enumerating prefixes.

---


![In this guide — What Is GeoIP Routing and How Does It Wo…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-geoip-routing/points.en.svg)

## What GeoIP is

IP addresses aren't assigned randomly — **IANA/RIRs allocate blocks to countries and regions** in documented patterns. A GeoIP database turns "IP prefix → country" into a queryable table:

- **Country codes** (`cn`, `us`, `jp`...) — the common granularity
- **ASNs** (autonomous system numbers) — carrier-level granularity
- **Private/reserved** (`private`) — special categories

Mainstream GeoIP sources: MaxMind GeoLite2, the v2ray community's `geoip.dat` (optimized for proxy scenarios).

## Typical GeoIP routing

```
geoip private → direct      # private/loopback
geoip cn      → direct      # mainland China IPs direct
geoip us      → US group
geoip jp      → JP group
geoip !cn     → auto group   # inverted: all non-CN proxied
```

**`geoip cn → direct` is the backbone of any China-user rule stack** — one line covers most of "domestic traffic stays direct".

## GeoIP vs domain routing vs manual prefixes

| | GeoIP | Domain routing | Manual prefixes |
| --- | --- | --- | --- |
| Granularity | Country/ASN-level | Domain-level | Prefix-level |
| Maintenance | DB auto-updates | Rule-sets auto-update | Manual |
| Coverage | Whole countries | Listed services | Whatever you wrote |
| Typical use | Coarse splits like "domestic direct" | Fine control | Special ranges |

GeoIP solves **"coarse split by country"**; domain routing solves "fine split by service". They complement each other.

## GeoIP accuracy caveats

IP ownership isn't static:

- **Blocks change hands**: carriers sell ranges abroad — stale DBs misjudge countries
- **Anycast IPs**: `1.1.1.1`, `8.8.8.8` live everywhere — "home country" is fuzzy; databases differ
- **CDN edges**: what country is a Cloudflare IP? Some DBs say US, others use the actual point of presence

**GeoIP is "mostly right", never "always right"** — leave room for manual patches:

```
geoip cn → direct
domain-suffix <a foreign domain whose IP is mislabeled cn> → proxy   # manual fix
```

## Inverse GeoIP: the `!cn` pattern

`geoip !cn` = "non-Chinese IPs" — inversion turns "enumerate proxy countries" into "exclude just one":

```
geoip cn   → direct    # Chinese IPs direct
geoip !cn  → auto group # everything else proxied (fallback)
```

Two rules give a **minimal viable China-user split** — far simpler than listing "US proxied, Japan proxied, EU proxied..."

## GeoIP database implementations

Two common forms in proxy clients:

| Form | Source | Traits |
| --- | --- | --- |
| **`.dat` files** | v2ray/community packs | Large (MBs), comprehensive |
| **SRS rule-sets** | sing-box ecosystem | Binary, load-on-demand, remotely updatable |

sing-box prefers the latter — `geoip-cn` is a subscribable SRS that self-updates.

## Advanced GeoIP combinations

```
geoip cn + domain-suffix openai.com → US group
# "openai.com IPs may be GeoIP-labeled somewhere, but force US exit by domain"

geoip us + geosite netflix → unlock group
# "US IPs + streaming → unlock exit"
```

**GeoIP AND-combines with domain rules** — sing-box supports multi-condition rules; GeoIP acts as a "region filter" inside finer-grained rules.

## GeoIP in AirLane

[AirLane](/en/download) makes GeoIP a first-class citizen of the policy tree:

- Condition node → "geolocation" → pick country/ASN/private from a dropdown
- `geoip cn → direct` ships in the default rule stack — nothing to configure
- GeoIP DB auto-updates via built-in SRS subscription
- Decision tracing shows "which GeoIP rule caught this flow" — misjudgments are inspectable

GeoIP is "maximum splitting from minimum rules" — it covers ~80% of coarse splitting; domain rules handle the rest.

Related: [IP routing](/en/blog/ip-based-routing) · [Rule-based routing](/en/blog/what-is-rule-based-routing) · [Domain routing](/en/blog/domain-based-routing)
