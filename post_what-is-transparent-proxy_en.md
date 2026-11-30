# What Is a Transparent Proxy and When Is It Used?

A transparent proxy = **an invisible, zero-config middleman** — traffic is intercepted and relayed at the network layer while your app believes it has a direct connection. "Transparent" doesn't mean privacy-protecting (quite the opposite) — it means **its existence is invisible to the client**.

---


![In this guide — What Is a Transparent Proxy and When Is…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-transparent-proxy/points.en.svg)

## vs regular proxies

| | Regular proxy | Transparent proxy |
| --- | --- | --- |
| Client config | Manually set proxy address | Zero config |
| Client awareness | Knows it's proxied | Completely unaware |
| Deployed at | Client side | Mid-network (router/gateway/ISP) |
| Purpose | User's own choice | Deployed by network operators |

## Who deploys them

- **Corporate/campus networks**: gateway-level forced auditing — no config needed on your end, admins see everything
- **ISPs**: caching hot content (the original CDN idea), filtering, or hijacking/injection
- **National firewalls**: the GFW is essentially a nation-scale transparent proxy — your traffic gets inspected automatically, with nothing to configure away
- **Public Wi-Fi**: captive portals (that "accept terms" page) are transparent proxies hijacking your first request

## What it means for you

- ⚠️ **Privacy doesn't apply**: the transparent proxy's operator sees all your traffic — it *is* the observation point
- ⚠️ **Certificate warnings**: auditing proxies swap HTTPS certs — browser "insecure connection" warnings should raise flags
- ✅ **The idea is exploitable**: the same network-layer interception, inverted, becomes "transparent proxying" for circumvention — that's what TUN mode is built on

## TUN mode: transparent proxying, democratized

Flip "network-layer transparent interception" around for your own use: **the client builds a virtual NIC on your device and all system traffic routes into the proxy automatically** — no app cooperation, no per-app config, same interception technique as game accelerators and enterprise VPNs.

That's the core capture mechanism of [AirLane](/en/download)'s TUN mode, Clash TUN, and mihomo: **to applications it is a transparent proxy** — unaware, fully routed, encrypted upstream. Same result as an enterprise gateway, but you're the one in control.

## One-line summary

- **As something deployed against you**: transparent proxies are observation points — watch for cert anomalies
- **As something you deploy**: transparent capture (TUN) is the cleanest way to route all traffic

Related: [TUN mode](/en/blog/what-is-tun-mode) · [Proxy clients](/en/blog/what-is-a-proxy-client) · [Traffic sniffing](/en/blog/what-is-traffic-sniffing)
