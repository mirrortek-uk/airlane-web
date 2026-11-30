# VPN Knowledge Scan: What Is a QUIC Leak?

A QUIC leak = **your browser silently switches traffic to HTTP/3 over UDP, bypassing proxies or VPNs that only capture TCP**. You think you're fully proxied — `ipleak.net` even shows the proxy IP — but when you visit Google, YouTube, or Cloudflare-backed sites, your real IP goes out directly. It's the sneakiest of the three leak types: DNS and WebRTC leaks leak *everything*, while QUIC leaks only *some* sites — half-covered is hardest to spot.

The "VPN Knowledge Scan" series walks through a VPN's leak blind spots one by one — this entry covers the newest one, the QUIC/HTTP3 leak.

---

![In this guide — VPN Knowledge Scan: What Is a QUIC Leak?](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-quic-leak/points.en.svg)

## QUIC in 30 seconds

QUIC is HTTP/3's transport protocol, built on **UDP** instead of TCP. Invented by Google and pushed hard by Cloudflare, it promises faster handshakes and seamless mobile network switching. The key behavior: **your browser auto-upgrades to HTTP/3 whenever a site supports it** — the URL in your address bar looks identical, but the underlying transport has quietly switched from TCP to UDP 443. For the protocol itself, see [what is the QUIC protocol](/en/blog/what-is-quic-protocol).

## Why it leaks: the TCP tunnel's blind spot

Most proxies and VPN tunnels capture TCP only:

- HTTP/SOCKS system proxies — TCP protocols by nature; UDP is simply outside their jurisdiction
- Older VPN tunnels — many route TCP properly but let UDP flow freely
- Some protocol implementations — Shadowsocks et al. need explicit UDP relay enabled; off means uncovered

That creates a stealthy escape path: your HTTP/1.1 and HTTP/2 traffic dutifully rides the tunnel, but the moment a site supports HTTP/3, the browser upgrades to QUIC — **UDP 443 traffic bypasses the tunnel and leaves straight from your local NIC**, and the site sees your real IP.

![QUIC leak paths: HTTP/2 rides the TCP tunnel while HTTP/3 auto-upgrades to UDP, bypassing it and handing the real IP straight to the site](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-quic-leak/quic-leak.en.svg)

## When does it leak?

| Condition | Result |
| --- | --- |
| Site supports HTTP/3 (Google properties, YouTube, Facebook, the vast Cloudflare CDN fleet) | Browser auto-upgrades to QUIC; the leak begins |
| Proxy/VPN captures TCP only | UDP 443 exits via the local NIC |
| Browser QUIC enabled (Chrome/Edge/Brave/Firefox all default to on) | The upgrade happens silently, no prompt |

All three conditions must hold — and in reality **all three are the defaults**, which means a lot of "but I turned my proxy on" users are leaking without knowing it. Worse, it presents as a **mixed leak**: real IP to Google, proxy IP to GitHub — a simple "check my IP" test will never catch it.

## How to test

The practical A/B method:

1. Connect your proxy/VPN, visit `ipleak.net`, note the IP shown
2. In Chrome, open `chrome://flags`, search `quic`, set **Experimental QUIC protocol** to **Disabled**, restart the browser
3. Refresh `ipleak.net` and Google properties:
   - Same IP before and after = not leaking (or that site never went H3)
   - IP changed after disabling QUIC = QUIC was going direct
4. Advanced check: temporarily block outbound UDP 443 in your firewall, load YouTube — instant load means QUIC; slower but working means it correctly fell back to TCP/HTTP2

## How to plug it

| Method | How | Verdict |
| --- | --- | --- |
| Disable QUIC in browser | `chrome://flags` → Disabled; Firefox `about:config` → `network.http.http3.enable=false` | Patch — browser-only, loses QUIC's speed edge |
| Block UDP 443 in firewall | Block UDP 443 at OS/router level, force TCP fallback | Global, but forfeits H3's speed benefits entirely |
| Switch to a UDP-capable tunnel | WireGuard, Hysteria2, TUIC natively carry UDP | Protocol-level fix with good performance |
| TUN-mode capture | Virtual NIC captures all TCP+UDP traffic | Most thorough — QUIC can't escape; [AirLane](/en/download) TUN mode covers it by default |

## TUN is the root fix

Same conclusion as the WebRTC leak: **any traffic an application-layer proxy can't reach must be caught at the system layer**. TUN intercepts every IP packet at the NIC layer — TCP or UDP, there's simply no path around the tunnel. QUIC traffic rides the tunnel to the node, and you keep HTTP/3's speed advantage. It's one of TUN's fundamental edges over system proxy — the full comparison lives in [TUN vs system proxy](/en/blog/tun-vs-system-proxy).

## Related tools

- **Zero fuss**: all-in-one VPN [MirrorSpeed](https://www.mirrorspeed.com/) tunnels UDP natively — no need to care whether QUIC leaks, since everything is in the tunnel anyway; free tier to start
- **See and control**: [AirLane](/en/download) TUN mode captures all TCP/UDP at the system level, and its "traffic forwarding path" view shows you exactly whether a given connection rode the tunnel

Related: [What is the QUIC protocol](/en/blog/what-is-quic-protocol) · [UDP DNS leaks](/en/blog/what-is-a-dns-leak) · [WebRTC leaks](/en/blog/webrtc-leak-explained) · [TUN vs system proxy](/en/blog/tun-vs-system-proxy)
