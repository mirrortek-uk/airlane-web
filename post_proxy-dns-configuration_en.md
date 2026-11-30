# How to Configure DNS Settings in a Proxy Client

A proxy client's DNS config decides "where each domain gets resolved" — get it wrong and you get poisoned answers, leaked queries, or suboptimal CDN IPs. Modern clients (sing-box/AirLane) break DNS into four elements: **takeover, resolvers, routing, Fake-IP**. Configure these right and you're set.

---


![In this guide — How to Configure DNS Settings in a Proxy…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/proxy-dns-configuration/points.en.svg)

## The four DNS elements

| Element | Role | Recommended |
| --- | --- | --- |
| **Takeover** | Who handles DNS queries | Client intercepts port 53 in TUN mode |
| **Resolvers** | Which DNS services | Domestic DoH + remote resolution |
| **Routing** | Which domain uses which | Domestic→local, foreign→remote |
| **Fake-IP** | Fake IPs triggering domain routing | On by default |

## sing-box's DNS config structure

```json
{
  "dns": {
    "servers": [
      {"tag": "local",  "address": "223.5.5.5"},
      {"tag": "remote", "address": "https://1.1.1.1/dns-query", "detour": "proxy"},
      {"tag": "block",  "address": "rcode://refused"}
    ],
    "rules": [
      {"geosite": "ads",   "server": "block"},
      {"geosite": "cn",    "server": "local"},
      {"geosite": "google","server": "remote"},
      {"geosite": "openai","server": "remote"}
    ],
    "final": "local",
    "strategy": "prefer_ipv4",
    "fakeip": {
      "enabled": true,
      "inet4_range": "198.18.0.0/16"
    }
  }
}
```

## servers: defining "usable resolvers"

| tag | Address | Use |
| --- | --- | --- |
| `local` | `223.5.5.5` / `119.29.29.29` | Domestic DoH — direct, fast, unpoisoned |
| `remote` | `https://1.1.1.1/dns-query` | Cloudflare DoH — **must set `detour: proxy`** (1.1.1.1 unreachable directly in China) |
| `block` | `rcode://refused` | Blackhole for ads/trackers |

**Critical**: `remote` needs `detour` (which outbound carries it) — Cloudflare's DoH isn't directly reachable in China otherwise.

## rules: DNS split routing

**Same shape as traffic rules — applied to queries, not flows**:

```json
{"geosite": "ads",     "server": "block"},   // ads → blackhole
{"geosite": "cn",      "server": "local"},   // domestic → local DNS
{"geosite": "google",  "server": "remote"},  // Google → remote
{"geosite": "openai",  "server": "remote"}   // AI → remote
```

**Three-part skeleton**: ads blackholed, domestic local, foreign remote — covers 90% of users.

## Fake-IP: on by default

```json
"fakeip": {
  "enabled": true,
  "inet4_range": "198.18.0.0/16",
  "filter": [
    "*.stun.*.*",
    "*.ntp.org.cn",
    "time.*.com"
  ]
}
```

- `inet4_range`: the fake-IP allocation block (`198.18/16` is the convention)
- `filter`: **domains that get real IPs** (STUN/NTP/certain Microsoft services need them)

## Recommended configs by scenario

### China users (standard)

```json
{
  "servers": [
    {"tag":"local","address":"223.5.5.5"},
    {"tag":"remote","address":"https://1.1.1.1/dns-query","detour":"proxy"},
    {"tag":"block","address":"rcode://refused"}
  ],
  "rules":[
    {"geosite":"ads","server":"block"},
    {"geosite":"cn","server":"local"},
    {"geosite":"category-games@cn","server":"local"}
  ],
  "final":"remote",
  "fakeip":{"enabled":true}
}
```

Foreign defaults to remote (node-side resolution is most accurate); domestic goes local.

### Privacy-maximal

```json
{
  "servers": [
    {"tag":"remote","address":"https://1.1.1.1/dns-query","detour":"proxy"}
  ],
  "final":"remote",
  "strategy":"prefer_ipv4"
}
```

Everything via encrypted remote — the local ISP never sees a query (at the cost of slower domestic resolution).

### Gaming-optimized

```json
{
  "servers":[
    {"tag":"local","address":"223.5.5.5"},
    {"tag":"remote","address":"https://1.1.1.1/dns-query","detour":"proxy"}
  ],
  "rules":[
    {"geosite":"category-games@cn","server":"local"},
    {"geosite":"cn","server":"local"}
  ],
  "fakeip":{
    "enabled":true,
    "filter":["*.stun.*.*","*.blz.edu.cn"]
  }
}
```

Game domains resolve real (STUN/game services in `filter`) — fakeip can't serve games.

## Common pitfalls

| Pit | Symptom | Fix |
| --- | --- | --- |
| remote without detour | Cloudflare DoH fails entirely | `detour:"proxy"` or a named outbound |
| Domestic via remote | slow resolution/wrong CDN | `geosite-cn → local` must precede |
| fakeip applied to games | can't reach servers | add game/STUN domains to filter |
| Wrong DNS addresses | all queries fail | test `dig @223.5.5.5 baidu.com` |
| fakeip range conflicts | overlaps with intranet | change `inet4_range` (other /15 blocks) |

## Verifying DNS works

```
# Fake-IP responds (fakeip working)
dig google.com → should return 198.18.x.x

# Domestic resolves locally
dig baidu.com  → real Baidu IP (not 198.18.x.x, not poisoned)

# Split verification (DNS decision tracing)
client shows "google.com → remote", "baidu.com → local"
```

## DNS in AirLane

[AirLane](/en/download) ships this as "presets + advanced":

- **On by default**: TUN takeover + Fake-IP + three-part DNS routing — works out of the box
- **Preset selector**: standard/privacy-max/gaming — one-click switch
- **DNS decision tracing**: each domain shows "which resolver served it" — no guessing
- **Custom**: power users adjust `inet4_range`, add filters

No JSON needed — defaults are already "safe and sane"; tweak only when you have a reason.

Related: [DNS hijacking](/en/blog/dns-hijacking-explained) · [Fake-IP](/en/blog/what-is-fake-ip-dns) · [DNS routing](/en/blog/what-is-dns-routing)
