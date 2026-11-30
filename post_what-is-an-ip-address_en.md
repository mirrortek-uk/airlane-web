# What Is an IP Address and Why Does It Matter for Privacy?

An IP address is the internet's street address: a number identifying where your device sits on the network so data knows where to go. The problem — **it identifies more than a location; it identifies *you***. Advertisers, websites, and trackers use it to stitch your online behavior into one profile.

---


![In this guide — What Is an IP Address and Why Does It Ma…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-an-ip-address/points.en.svg)

## The basics

- **IPv4**: `203.0.113.42`-style four-octet numbers, ~4.3 billion total, exhausted
- **IPv6**: `2001:db8::1`-style, effectively unlimited, rolling out
- **Public IP**: assigned by your ISP — your "street address" to the world
- **Private IP**: `192.168.x.x`, `10.x.x.x` — inside your LAN; your public identity is your router's IP (NAT sharing)

## What an IP exposes

| Data | Detail |
| --- | --- |
| Approximate location | City-level accuracy, sometimes block-level |
| ISP & network type | Which carrier; residential/datacenter/mobile |
| Timezone & locale | Inferred country/region |
| Behavioral profile | Repeat visits from one IP get correlated into "this user" |

**Key fact**: delete cookies and tracking starts over; your IP persists across sessions unless you change networks — it's a more durable identifier than cookies.

## Who uses your IP for what

- **Websites**: regional pricing, geo-restrictions, risk control (multi-accounting from one IP triggers anti-fraud)
- **Advertisers**: cross-site profiles — IP is a key puzzle piece
- **ISPs**: metadata logging, legally mandated retention
- **Rights holders / DMCA**: tracing downloads by IP in torrent swarms

## How to hide or change your IP

| Method | How it works | Best for |
| --- | --- | --- |
| VPN | Traffic exits via the VPN server's IP | Everyday everything |
| Proxy | Relay server's IP | Per-app / routing needs |
| Tor | Multi-hop exits | High anonymity |
| Router reboot | Dynamic IPs sometimes change | Light, unreliable |
| Airplane-mode toggle | Mobile IP cycles | Quick swap |

## Check your own IP

Visit `ipinfo.io` or `ipleak.net` to see your current public IP, location, and ISP — with a VPN/proxy connected it should show the server's location, not yours.

- Want IP concerns to disappear: [MirrorSpeed](https://www.mirrorspeed.com/) — one-tap IP change, unlimited free tier
- Need different IPs per traffic type (AI via US, downloads via datacenter): [AirLane](/en/download) policy tree + PoolVIP exit pools

Related: [Residential IPs](/en/blog/what-is-residential-ip) · [DNS leaks](/en/blog/what-is-a-dns-leak) · [WebRTC leaks](/en/blog/webrtc-leak-explained)
