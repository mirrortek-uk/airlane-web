# What Is a VPN Kill Switch and Why Do You Need One?

A kill switch is a VPN's safety fuse: **the moment the tunnel drops, it cuts all network access**, preventing traffic from leaking out unprotected. Without it, those few seconds of a dropped VPN expose your real IP and traffic directly.

---


![In this guide — What Is a VPN Kill Switch and Why Do You…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/vpn-kill-switch-explained/points.en.svg)

## The problem

```
Normal:  device ──[VPN tunnel]──> server ──> site (sees server IP)
Dropped: device ────────X──────────> site (sees YOUR IP ⚠️)
```

Tunnels drop for many reasons: network switches, server hiccups, Wi-Fi fluctuations, sleep/wake cycles. When the tunnel dies, the system silently falls back to direct connection — **the fallback is silent**: you think you're protected while actually running bare.

Typical leak windows without a kill switch: the seconds after sleep-wake before reconnect, the Wi-Fi-to-5G handoff moment, server overload kicking you. For torrenting, sensitive work, or censored networks, those seconds are enough to expose you.

## Two implementations

| Type | Mechanism | Trade-off |
| --- | --- | --- |
| System-level (firewall rules) | Firewall only permits outbound to the VPN server — tunnel death drops everything | ✅ Most reliable, zero leaks on drop |
| App-level | App monitors tunnel state and kills processes or network on drop | ⚠️ Depends on the app staying alive |

## When it's non-negotiable

- **Torrenting/P2P**: a drop exposes your real IP to trackers — DMCA risk
- **Censored environments**: a bare-connection window is a safety issue, not just privacy
- **Remote access to intranets**: post-drop apps may fail or route wrong
- **Sensitive operations on public Wi-Fi**: banking, work systems

## Test whether your kill switch actually works

1. Connect the VPN, note your IP at `ipleak.net`
2. Kill the VPN abruptly (unplug, force-quit — simulate an unexpected drop)
3. Refresh immediately: if it connects showing your real IP, the kill switch failed or doesn't exist

## Stronger than a kill switch

A kill switch is reactive — "drop and cut". The stronger approach is **routing + failover**: when a tunnel drops, don't kill the network — fail over to a backup exit automatically. AirLane's exit health checks + failover do exactly that: connectivity never breaks while traffic always travels controlled paths. [Download AirLane](/en/download)

Everyday users just need a VPN with a built-in kill switch — [MirrorSpeed](https://www.mirrorspeed.com/)'s paid tiers include it.

Related: [No-logs VPNs](/en/blog/what-is-no-logs-vpn) · [Failover routing](/en/blog/what-is-failover-routing)
