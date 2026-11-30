# sing-box Configuration Explained: A Beginner's Guide

sing-box runs on JSON config built around three blocks: **inbound (where traffic enters), route (how it's split), outbound (where it exits)**. Understand that pipeline model and 90% of any config becomes readable.

---


![In this guide — sing-box Configuration Explained: A Begi…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/sing-box-configuration-guide/points.en.svg)

## Minimal working config

```json
{
  "inbounds": [
    { "type": "tun", "address": "172.18.0.1/30", "auto_route": true }
  ],
  "outbounds": [
    { "type": "vless", "server": "node.example.com", "server_port": 443,
      "uuid": "your-uuid", "flow": "xtls-rprx-vision",
      "tls": { "enabled": true, "server_name": "example.com" } },
    { "type": "direct" },
    { "type": "block" }
  ]
}
```

- `inbounds.tun`: virtual NIC capturing all traffic — the cleanest takeover
- `outbounds`: three exits — node (vless), direct, block

This already works: all traffic enters TUN → exits via the vless node by default.

## The three blocks explained

### 1. inbound: how traffic enters

| Type | Purpose |
| --- | --- |
| `tun` | Virtual NIC capturing everything — most common |
| `mixed` | SOCKS5 + HTTP ports together, apps choose |
| `socks` | SOCKS5 entry only |
| `http` | HTTP proxy entry only |
| `redirect`/`tproxy` | Linux transparent proxying |

### 2. route: how traffic splits

```json
"route": {
  "rules": [
    { "domain_suffix": "openai.com", "outbound": "vless-us" },
    { "geoip": "cn", "outbound": "direct" },
    { "domain_suffix": "ads.com", "outbound": "block" }
  ]
}
```

First match wins — domain suffixes, GeoIP, rule-sets, and process names can all be conditions, each pointing traffic at an outbound.

### 3. outbound: where traffic goes

| Type | Purpose |
| --- | --- |
| `vless`/`vmess`/`trojan`/`shadowsocks`/`hysteria2`/`tuic`/`wireguard` | Node protocols — 38+ kinds |
| `direct` | Direct connection |
| `block` | Blackhole (ads/blacklists) |
| `selector` | Manual pick (the GUI dropdown is this) |
| `urltest` | Auto-pick fastest node |

## Five beginner pitfalls

1. **Missing `dns` block**: sing-box DNS is its own subsystem — left unconfigured, resolution breaks
2. **JSON syntax errors**: missing commas/brackets — validate with your editor or `sing-box check -c config.json`
3. **TUN without `auto_route`**: traffic captured but no routing table = full blackout
4. **Rule order**: putting `direct` catch-all before `openai.com` — later rules never match
5. **MTU**: TUN's default MTU mismatches → pages crawl; try `mtu: 1420`

## The no-JSON alternative

If JSON makes your eyes glaze: [AirLane](/en/download) is sing-box's visual frontend — every concept above (inbound/route rules/outbound) is wrapped in a **policy tree + node lists + split routing UI**. It's still sing-box generating the config underneath — full power, zero JSON.

## Further reading

- Official docs: sing-box.sagernet.org/configuration
- Routing deep dive: [custom sing-box routing rules](/en/blog/sing-box-routing-rules-guide)
- DNS subsystem: [proxy DNS configuration](/en/blog/proxy-dns-configuration)

Related: [What is sing-box](/en/blog/what-is-sing-box) · [Inbounds & outbounds](/en/blog/sing-box-inbounds-outbounds) · [TUN mode](/en/blog/what-is-tun-mode)
