# How to Check IP Geolocation, ASN and ISP Information

IP geolocation lookup means reverse-checking an IP for "where it is, who owns it, what type it is" — country, city, ASN, ISP, datacenter/residential. It's essential for buying VPSes, picking proxy nodes, and verifying exit locations — **an IP sold as "US node" whose ASN sits in Europe will ruin your whole day**.

---


![In this guide — How to Check IP Geolocation, ASN and ISP…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/ip-geolocation-lookup/points.en.svg)

## What a lookup returns

```
Input: 104.21.x.x

Output:
  Country:   United States
  Region:    California
  City:      San Francisco
  Coords:    37.7749, -122.4194
  Timezone:  America/Los_Angeles
  ASN:       AS13335 Cloudflare
  ISP:       Cloudflare, Inc.
  Type:      Datacenter / CDN
  Postal:    94103
  PTR:       possibly none (Cloudflare often has no PTR)
```

**ASN + ISP + type matter far more than "which city"** — they tell you "whose IP and what nature".

## Free lookup tools

| Tool | Strengths | Usage |
| --- | --- | --- |
| **ipinfo.io** | Top pick — ASN/type/location complete | `ipinfo.io/104.21.1.1` or API |
| **ip-api.com** | Generous free quota, friendly API | `ip-api.com/json/<ip>` |
| **iplocation.net** | Aggregates multiple DBs | Web lookup |
| **db-ip.com** | High accuracy | Web/API |
| **whois** | Official registry data | `whois <ip>` CLI |
| **ip2location** | Commercial-grade | Paid but thorough |

**For daily use, ipinfo.io is the one-stop** — free API suffices for personal use, and it's the most accurate.

## Querying via API

```
# Command line
curl ipinfo.io/104.21.1.1
curl ip-api.com/json/104.21.1.1

# Output (ipinfo.io)
{
  "ip": "104.21.1.1",
  "city": "San Francisco",
  "region": "California",
  "country": "US",
  "loc": "37.7749,-122.4194",
  "org": "AS13335 Cloudflare, Inc.",   ← ASN + ISP together
  "postal": "94103",
  "timezone": "America/Los_Angeles"
}
```

For programmatic queries use `ip-api.com` (bigger free quota) or `ipinfo.io` (higher accuracy).

## Reading the results

### ASN: identifying "whose IP this is"

```
AS13335 Cloudflare   → Cloudflare IP (CDN/datacenter)
AS7922  Comcast      → US residential broadband
AS4837  China Unicom → China Unicom (residential/backbone)
AS16509 Amazon       → AWS (datacenter)
AS4134  China Telecom → China Telecom backbone/residential
```

**The ASN instantly separates "residential range" from "datacenter range"** — more critical than "which city".

### ISP vs ASN

- **ASN**: routing-layer identity (who announces this prefix)
- **ISP**: commercial identity (who sells this IP to end users)
- Often the same entity (Cloudflare is both), sometimes not (a residential ISP rides an upstream backbone ASN)

### Type-label caveats

IP databases' type tags (datacenter/residential/mobile) are **the database's judgment, not absolute truth** — new ranges get mislabeled, small providers get missed. **Cross-check multiple DBs for anything important**.

## Proxy-scenario uses

### 1. Verifying a VPS purchase

```
Bought a "Los Angeles VPS" → look up the IP:
  ASN shows AS12345 ABC-Hosting but geolocation says "Hong Kong"
  → vendor lied about the location
  Type "datacenter" is normal; "residential" would be suspicious
```

### 2. Verifying a proxy node's exit

```
Node claims "I'm US" → send a request through it → check your exit IP →
  resolves to "Netherlands datacenter" → node isn't actually in the US
```

**Don't trust provider labels — check the exit IP yourself**.

### 3. Predicting "will this get blocked"

```
Datacenter IP + signup attempt → likely flagged
Residential IP + signup attempt → high pass rate
```

Type tags directly predict "will this IP pass anti-bot/fraud".

### 4. Corroborating traceroute

```
traceroute shows the path hits "Hong Kong" then "US"
→ node is really a HK-relayed US exit, not direct US
→ latency and path both make sense
```

## Common misconceptions

- **"City-level precision"**: GeoIP city accuracy is actually poor — trust country/region level at best
- **"US ASN = US server"**: US companies have IPs worldwide — AS16509 (Amazon) can announce in Tokyo
- **"Check once, done"**: ownership changes — an IP residential last week may be resold this week

## IP metadata in AirLane

[AirLane](/en/download)'s node details show IP metadata directly:

- Node IP's geographic attribution (flag + city)
- ASN name and ISP
- Type tag (datacenter/residential)
- Live exit-IP verification — actual client exit vs configured

No manual `ipinfo.io` trips — every node's "identity" is visible in the UI.

Related: [What is an ASN](/en/blog/what-is-an-asn) · [IP reputation](/en/blog/what-is-ip-reputation) · [VPS speed testing](/en/blog/vps-network-speed-test)
