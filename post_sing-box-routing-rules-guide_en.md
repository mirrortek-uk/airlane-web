# How to Build Custom Routing Rules in sing-box

sing-box's `route.rules` is the client's brain — **each rule = match conditions + outbound**. Hand-written JSON looks complex, but the pattern is fixed: know five match types + rule ordering + rule_set references, and you can express any split.

---


![In this guide — How to Build Custom Routing Rules in sin…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/sing-box-routing-rules-guide/points.en.svg)

## Basic rule structure

```json
{
  "route": {
    "rules": [
      {
        "domain_suffix": "google.com",
        "outbound": "proxy-us"
      },
      {
        "geoip": "cn",
        "outbound": "direct"
      },
      {
        "geosite": "ads",
        "outbound": "block"
      }
    ],
    "final": "auto"   // fallback
  }
}
```

**Top-down matching; first hit wins; `final` catches the rest**.

## Five match-condition types

### 1. Domain-based

```json
{"domain": "www.google.com", "outbound": "proxy"}        // exact
{"domain_suffix": "google.com", "outbound": "proxy"}     // suffix (incl. subdomains)
{"domain_keyword": "google", "outbound": "proxy"}        // keyword (coarse)
{"domain_regex": ".*\\.google\\.com$", "outbound": "proxy"}  // regex
```

**Recommendation**: prefer `domain` + `domain_suffix` — keyword/regex misfire easily.

### 2. IP-based

```json
{"ip_cidr": "8.8.8.0/24", "outbound": "proxy"}      // specific prefix
{"geoip": "cn", "outbound": "direct"}               // by country
{"geoip": "private", "outbound": "direct"}          // private ranges
{"geoip": "!cn", "outbound": "proxy"}               // inverted
```

### 3. Rule-set references (community libraries)

```json
{"rule_set": "geosite-google", "outbound": "proxy"}
{"rule_set": "geosite-ads", "outbound": "block"}
{"rule_set": "geoip-cn", "outbound": "direct"}
```

**Community-maintained category sets** — no hand-listing domains/IPs. rule_sets must be declared under `route.rule_set` first.

### 4. Protocol/port

```json
{"port": 22, "outbound": "direct"}                // SSH direct
{"network": "udp", "outbound": "proxy-udp"}        // UDP traffic
{"protocol": "bittorrent", "outbound": "direct"}   // BT direct
```

### 5. Source-based

```json
{"process_name": "chrome.exe", "outbound": "proxy-jp"}  // Windows per-process
{"process_path": "/usr/bin/curl", "outbound": "direct"} // by path
{"user_id": [1000], "outbound": "direct"}              // Linux by uid
```

## Multi-condition AND

A rule can require several conditions — **all must match**:

```json
{
  "domain_suffix": "netflix.com",
  "geoip": "us",
  "outbound": "unlock"
}
```

"Domain is netflix.com **AND** IP is US" → unlock exit. AND-composition enables fine-grained splits.

## Rule order is semantics

The most common mistake — **order = priority**:

```json
[
  {"geosite": "ads",      "outbound": "block"},     // ads first
  {"domain": "qq.com",    "outbound": "direct"},    // exact exception
  {"domain_suffix": "com", "outbound": "proxy"},    // then generic .com
  {"geoip": "cn",         "outbound": "direct"},
  {"final": "auto"}
]
```

**Principle: specific first, generic later, fallback last**. `domain_suffix com` placed early swallows every `.com` (including ones meant for direct).

## Remote rule_sets

```json
{
  "route": {
    "rule_set": [
      {
        "tag": "geosite-ads",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-category-ads-all.srs",
        "download_detour": "direct"
      }
    ],
    "rules": [
      {"rule_set": "geosite-ads", "outbound": "block"}
    ]
  }
}
```

**SRS = binary rule-sets** — fast loading, remotely updatable. No manual syncing.

## A complete rule stack (China users)

```json
{
  "route": {
    "rule_set": [
      {"tag": "geosite-ads",   "type": "remote", "format": "binary",
       "url": ".../geosite-category-ads-all.srs"},
      {"tag": "geosite-cn",    "type": "remote", "format": "binary",
       "url": ".../geosite-cn.srs"},
      {"tag": "geosite-openai","type": "remote", "format": "binary",
       "url": ".../geosite-openai.srs"},
      {"tag": "geoip-cn",      "type": "remote", "format": "binary",
       "url": ".../geoip-cn.srs"}
    ],
    "rules": [
      {"rule_set": "geosite-ads",   "outbound": "block"},
      {"ip_cidr": ["10.0.0.0/8","172.16.0.0/12","192.168.0.0/16"], "outbound": "direct"},
      {"rule_set": "geosite-openai","outbound": "us-pool"},
      {"domain_suffix": "netflix.com","outbound": "unlock-pool"},
      {"rule_set": "geosite-cn",    "outbound": "direct"},
      {"rule_set": "geoip-cn",      "outbound": "direct"}
    ],
    "final": "auto"
  }
}
```

## Common mistakes

| Mistake | Consequence |
| --- | --- |
| `block` rule last | earlier rules already consumed the flow — block never hits |
| Generic rule first | swallows exceptions meant for later |
| Missing `final` | unmatched flows error out |
| rule_set without URL | referencing an empty set errors |
| Duplicate rules | redundancy slows matching (noticeable at thousands) |

## AirLane's policy tree = visualized rules

[AirLane](/en/download) turns this JSON into drag-and-drop:

- Condition nodes = `domain`/`geoip`/`process`/... — drag them in
- Branch order = rule order — priority is visible in the structure
- Built-in rule_set subscriptions — `geosite-ads`/`geosite-cn` enabled in one click, no URL hunting
- Decision tracing shows which tree path each connection took — no log-digging

**Rules written via the policy tree are equivalent to hand-written JSON** — just harder to get wrong and easier to read.

Related: [Rule-based routing](/en/blog/what-is-rule-based-routing) · [Domain routing](/en/blog/domain-based-routing) · [sing-box configuration](/en/blog/sing-box-configuration-guide)
