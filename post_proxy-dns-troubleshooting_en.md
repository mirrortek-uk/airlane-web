# How to Diagnose DNS and Routing Problems in Proxy Clients

DNS and routing are the most invisible fault sources in proxy clients — surface symptoms look like "slow" or "some sites won't open," but the actual cause is misconfigured DNS routing or routing rules. This guide gives a systematic approach: **check DNS first, then routing, then rules**.

---


![In this guide — How to Diagnose DNS and Routing Issues i…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/proxy-dns-troubleshooting/points.en.svg)

## Symptom categories

| Symptom | Likely layer |
| --- | --- |
| Site unreachable but IP pingable | DNS |
| Domestic sites slow | DNS misroute (domestic via remote) |
| Foreign sites slow/wrong CDN | DNS misroute (foreign via local) |
| One site unreachable but IP reachable | DNS poisoning/hijack/misroute |
| Traffic that should proxy doesn't | Routing rules |
| Traffic that should direct goes proxied | Routing rules |
| Everything dead | DNS + routing possible |

## Step 1: DNS problem or routing problem?

```
# Test 1: does IP direct work
ping 8.8.8.8           # works = physical link OK
ping 142.250.x.x       # Google's real IP, works = network layer OK

# Test 2: does domain resolution work
dig google.com         # get a response?
nslookup google.com    # Windows equivalent

# Test 3: is the resolution right
dig google.com         # reasonable IP vs poisoned/fake
```

- **IP works, domain doesn't** → DNS-layer issue
- **Resolves but wrong result** → DNS misroute or poisoning
- **Resolves correctly but flow goes wrong way** → routing rules

## Debugging DNS issues

### 1. Check DNS server reachability

```
# Test each configured DNS
dig @223.5.5.5 baidu.com          # AliDNS reachable?
dig @119.29.29.29 baidu.com       # Tencent DNS
dig @1.1.1.1 google.com           # Cloudflare (should fail domestic)
```

Find which DNS fails — **remote DNS's `detour` config error is a common cause**.

### 2. Inspect DNS routing rules

Use the client's DNS decision trace to see which server each domain used:

```
google.com → remote    # correct (remote resolution)
baidu.com → local      # correct (local)
openai.com → ???       # check if mistakenly routed to local
```

**Common errors**:

- `geosite-cn` ordering wrong, openai.com also routed local
- Missing `geosite-google → remote` — Google domains resolve local and get poisoned
- `final: local` fallback wrong — unmatched domains should remote but hit local

### 3. Check Fake-IP

```
dig google.com → returns 198.18.x.x?
```

- **Returns 198.18.x.x** → Fake-IP working
- **Returns real IP** → Fake-IP disabled/filtered
- **Returns poisoned IP** (33.x.x.x, wrong segment) → DNS poisoned/hijacked

**Common Fake-IP failure causes**:

- `enabled: false` or missing in fakeip config
- `inet4_range` conflicts with LAN subnets
- `filter` misfires — domains that should resolve get filtered

### 4. Poisoning/hijack detection

```
# Domestic vs foreign DNS comparison
dig @223.5.5.5 google.com      # domestic
dig @1.1.1.1 google.com        # foreign (may fail)

# Big difference = poisoning
```

**Mitigation**: enable Fake-IP, or force foreign domains through remote DNS.

## Debugging routing issues

### 1. Check decision tracing

See where the traffic actually routed:

```
google.com → went to direct?  # wrong: should be proxied
→ check whether google.com got matched to a direct rule
```

**Decision tracing is the single most valuable debugging tool** — shows "which rule this flow hit" directly.

### 2. Check rule ordering

Classic bug: **generic rules before exceptions**:

```
Wrong:
  domain_suffix com → proxy       ← all .com proxied
  domain baidu.com → direct       ← never reached

Right:
  domain baidu.com → direct       ← exception first
  domain_suffix com → proxy       ← generic last
```

### 3. Check rule-set versions

`geosite-cn`, `geosite-google` evolve — **old versions misfire/miss**:

- Update rule_set to latest
- Recently re-categorized domains need manual `domain` patches

### 4. Check GeoIP accuracy

GeoIP ownership changes — **a formerly Chinese IP block sold to US company gets misjudged by geoip-cn**:

- Update GeoIP database
- Patch with `domain` rules for misses

## Diagnostic toolbox

| Tool | Purpose |
| --- | --- |
| `dig` / `nslookup` | DNS query tests |
| `ping` | basic connectivity |
| `mtr` | path analysis |
| Client decision tracing | see flow routing |
| DNS decision tracing | see domain resolution path |
| `ipleak.net` | verify final exit IP/DNS leaks |

## AirLane's DNS + routing debugging

[AirLane](/en/download)'s dual tracing is built for this:

- **DNS decision tracing**: per-domain "which DNS outlet + what response" — poisoning/misrouting at a glance
- **Traffic decision tracing**: per-connection "which rule + which pool + which node" — routing problems directly located
- **Fake-IP mapping visualization**: see fake IP↔domain table — mapping errors surface immediately
- **rule_set auto-updates**: GeoIP/Geosite maintained automatically

**Most DNS/routing problems are visible in decision tracing** — learn to read it, and debugging becomes direct observation.

Related: [DNS hijacking](/en/blog/dns-hijacking-explained) · [DNS routing](/en/blog/what-is-dns-routing) · [Connected but no internet](/en/blog/proxy-connected-no-internet)
