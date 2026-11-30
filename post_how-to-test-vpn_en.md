# How to Check Whether Your VPN Is Actually Working

A 3-minute self-audit: **check IP, DNS, WebRTC, speed**. Pass all four and the VPN is genuinely protecting you; fail any one and you have a hole.

---


![In this guide — How to Check Whether Your VPN Is Actuall…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/how-to-test-vpn/points.en.svg)

## Step 1: Did your IP change? (30s)

1. VPN off — visit `ipinfo.io` or `ipleak.net`, note your real IP and location
2. VPN on — refresh
3. ✅ Shows the VPN server's location/IP = hiding works
   ❌ Still your real IP = traffic isn't being captured

## Step 2: DNS leak (1 min)

On the same page (`ipleak.net` or `dnsleaktest.com` Extended Test), read the DNS servers:

- ✅ Provider/Cloudflare DNS = no leak
- ❌ Your ISP's resolver = leaking — traffic is encrypted but destination lookups run bare

See [DNS leaks](/en/blog/what-is-a-dns-leak).

## Step 3: WebRTC leak (30s)

Same page, WebRTC section: local NIC IP + VPN IP = safe; real public IP = leaking. Fixes in [WebRTC leaks](/en/blog/webrtc-leak-explained).

## Step 4: Speed and stability (1 min)

- `speedtest.net`: compare against baseline — >50% loss means node/protocol/timing issues
- `ping` your usual targets: acceptable RTT (<150ms is generally usable)
- Actually open target sites: do they load? Does the streaming service unlock?

## Targeted checks

| What to verify | How |
| --- | --- |
| Split tunneling working | Compare `ipleak.net` IPs on split-listed vs non-listed sites |
| Kill switch working | Force-kill the VPN, refresh ipleak instantly — real IP shown = dead |
| Service unblocking | Do streaming/AI services accept you (IP quality dependent) |
| IPv6 coverage | `test-ipv6.com` — is IPv6 tunneled too? |

## Why "connected" ≠ "protected"

A client showing "connected" only proves a tunnel exists — not that:

- DNS rides inside it (could leak)
- WebRTC is captured (browser layer bypasses)
- Traffic is actually encrypted (obsolete/fake-encryption protocols)
- Split rules behave as you intend

That's why all four checks matter: **"connected" is necessary; all four passing is sufficient.**

## Or let the tool tell you

Instead of manual tests, use a client that shows you: [AirLane](/en/download)'s connection page displays the current exit IP, DNS state, and link trace directly — anomalies visible at a glance, with health checks continuously probing every exit's real quality. For simplicity, [MirrorSpeed](https://www.mirrorspeed.com/)'s connection status *is* the verified exit state.

Related: [Kill switches](/en/blog/vpn-kill-switch-explained) · [Proxy speed testing](/en/blog/proxy-speed-test-guide)
