# What Is a SOCKS5 Proxy and How Does It Work?

SOCKS5 is the most popular general-purpose proxy protocol: **it doesn't care what your traffic contains — it just relays**. Packets go from your app to the target server and back, untouched. It handles TCP and UDP, works with any application-layer protocol (HTTP, SMTP, P2P…), making it the universal middleman.

---


![In this guide — What Is a SOCKS5 Proxy and How Does It W…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-socks5-proxy/points.en.svg)

## Core traits

| Trait | Detail |
| --- | --- |
| Protocol-agnostic | Doesn't care what's relayed — HTTP, FTP, BitTorrent all work |
| TCP + UDP | SOCKS4 was TCP-only; SOCKS5 added UDP (games, voice, DNS) |
| Authentication | Optional username/password or open |
| No encryption | ⚠️ It's a relay protocol — zero encryption built in |

**Key fact**: SOCKS5 doesn't encrypt. Using it for circumvention requires a wrapper (SSH, TLS) or a self-encrypting modern protocol (Shadowsocks was born from the "encrypted SOCKS5" idea).

## SOCKS5 vs HTTP proxy

| | SOCKS5 | HTTP proxy |
| --- | --- | --- |
| Layer | Session (L5), generic relay | Application (L7), understands HTTP |
| Traffic types | Any protocol | HTTP/HTTPS only |
| UDP | ✅ Yes | ❌ No |
| Performance | Light (content-blind) | Heavier (parses HTTP) |
| Caching | None | Can cache content |

HTTP proxies "understand" traffic so they can modify headers and cache; SOCKS5 doesn't so it's more universal — pick HTTP for scraping, SOCKS5 for general proxying.

## Typical uses

- **Per-app proxying**: route one app (browser, downloader, IRC) through a proxy without touching the rest of the system
- **P2P/torrents**: BitTorrent clients support SOCKS5 for relaying P2P flows
- **Firewall traversal**: SSH dynamic forwarding (`ssh -D`) opens a local SOCKS5 port that exits via the remote server
- **Scraping/multi-IP**: proxy pools assign a different SOCKS5 exit per request

## SOCKS5's place in the circumvention stack

SOCKS5 itself isn't a circumvention protocol (no encryption), but it's **the ecosystem's universal interface**:

- Local proxy clients commonly expose a local SOCKS5 port: `127.0.0.1:1080` lets any app plug in
- Upstream protocols (VLESS/Hysteria2…) handle encrypted evasion; clients expose SOCKS5 to local apps
- For "app talks straight to the node" cases, node software often exposes SOCKS5 ingress directly

## How to use it in practice

- **All-in-one**: never touch the concept — [MirrorSpeed](https://www.mirrorspeed.com/) is one tap
- **Node owners**: [AirLane](/en/download) auto-exposes a local SOCKS5 port after subscription import — local SOCKS5 + upstream camouflage protocols combined

Related: [HTTP vs SOCKS5](/en/blog/http-proxy-vs-socks5) · [Proxy chaining](/en/blog/what-is-proxy-chaining) · [Shadowsocks vs SOCKS5](/en/blog/shadowsocks-vs-socks5)
