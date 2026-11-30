# What Is a TUN Interface in Network Applications?

TUN (network TUNnel) is a **virtual layer-3 network interface** provided by the OS — a "network card that doesn't exist". The kernel drops IP packets into it for a user-space program to read; packets the program writes back are treated as received. It's the underlying primitive behind TUN mode, VPN clients, and WireGuard.

---


![In this guide — What Is a TUN Interface in Network Appli…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-tun-interface/points.en.svg)

## TUN vs TAP vs physical NICs

| | TUN | TAP | Physical NIC |
| --- | --- | --- | --- |
| Layer | L3 (IP packets) | L2 (Ethernet frames) | L2 + physical |
| Carries | IP packet | Ethernet frame | Signals/frames |
| Typical use | VPN, proxy capture | Bridging, VMs | Actual connectivity |

- **TUN handles IP only**: no MAC, no ARP — pure IP packets in and out
- **TAP emulates full Ethernet**: has MACs, can bridge — common for VMs
- Proxies/VPNs only need L3, so they all use TUN

## The data path

On Linux, the device file is `/dev/net/tun`:

```
Read direction (app → network):
user-space write() → kernel stack → routing → physical NIC

Write direction (network → app):
physical NIC rx → kernel routes to tun → user-space read()
```

**TUN is a bidirectional byte-stream pipe carrying raw IP packets**. Whoever creates it can read every packet destined for its subnet.

## Two steps to capture traffic

**Step 1: create the interface**

```
Linux:    ip tuntap add dev tun0 mode tun
          ip addr add 10.0.0.1/24 dev tun0
          ip link set tun0 up
Windows:  wintun / tap-windows driver
macOS:    utun interface
```

**Step 2: route traffic into it**

Modify the routing table — point the default route (or chosen prefixes) at tun0:

```
ip route add default dev tun0    # full capture
```

Or finer-grained: only route `1.0.0.0/8`, `8.8.0.0/16`, etc. (partial capture).

## TUN inside the proxy stack

```
physical NIC ←→ kernel ←→ tun0 ←→ [proxy client r/w] ←→ remote node
```

What the client does:

1. Create tun0, assign a virtual IP (e.g. `172.19.0.1/30`)
2. Adjust routes so traffic flows into tun0
3. `read()` IP packets → parse destinations → route by rules
4. Proxied packets: wrap into the protocol, send to node
5. Direct packets: emit via the physical NIC

Apps never know tun0 exists — they just emit IP packets, and the routing table feeds them to a virtual card.

## Why TUN became the standard

- **Kernel-level capture**: enforced at the routing table — no app escapes
- **Full UDP/ICMP**: what SOCKS can't do, TUN gets for free
- **Foundation of Fake-IP**: TUN can intercept DNS and return fake IPs — SOCKS mode can't
- **Mature cross-platform**: Linux native, wintun on Windows, utun on macOS; mobile VpnService/NEPacketTunnel are TUN equivalents

## Caveats

- **Privileges**: TUN needs root/admin — hence the first-launch authorization prompt
- **Loop risk**: the client's own node-bound traffic must not re-enter tun — add exclusion routes (direct out via the original gateway)
- **MTU**: typically under 1500; oversized packets fragment and hurt throughput
- **Driver quality**: Windows tap-windows6 vs wintun differ a lot — modern clients (including [AirLane](/en/download)) use wintun

TUN is "an invisible network card", but it raised the proxy client's ceiling — from voluntary app cooperation to system-level capture.

Related: [TUN mode](/en/blog/what-is-tun-mode) · [sing-box inbounds/outbounds](/en/blog/sing-box-inbounds-outbounds) · [Fake-IP DNS](/en/blog/what-is-fake-ip-dns)
