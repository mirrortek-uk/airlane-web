# What Is a Network Tunnel? Types, Protocols and Use Cases

Network tunneling is the technique of **encapsulating packets of one protocol inside another** — your original packet is the "passenger", the tunnel protocol is the "vehicle". VPNs, proxies, leased-line backups, IPv6 transition — any technology that "makes traffic look like something else" or "runs across an otherwise-unreachable network" is built on tunnels.

---


![In this guide — What Is a Network Tunnel? Types, Protoco…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-network-tunneling/points.en.svg)

## Encapsulation: the essence

```
Original: [IP hdr|TCP hdr|HTTP data]
              ↓ encapsulate
Tunnel:   [outer IP|tunnel hdr|IP hdr|TCP hdr|HTTP data]
                                    ↑
                       the original is now "payload"
```

The outer packet travels the physical network under tunnel headers; at the tunnel endpoint it unwraps, and the original continues its journey. **The network sees only the outside — what's inside is unknowable.**

## Two uses for tunnels

| Use | Example |
| --- | --- |
| **Encrypted isolation** | VPN — a "private channel" over untrusted networks |
| **Protocol traversal** | IPv6-over-IPv4, GRE through NAT — running one network atop another |

Common misconception: tunnel ≠ encryption. **Tunnels are encapsulation; encryption is optional** — GRE is bare encapsulation with none; WireGuard/IPSec tunnels carry crypto built-in.

## Major tunnel protocols

### GRE (Generic Routing Encapsulation)

The simplest tunnel — **"stuff any packet into an IP shell"**:

```
[outer IP|GRE hdr|any inner packet]
```

- No encryption, no authentication
- Used for "virtual leased lines" between routers, carrying non-IP protocols
- Common in enterprise; useless for circumvention (no crypto)

### IPSec

```
[outer IP|ESP hdr|encrypted inner]
```

- Full encryption + authentication
- The enterprise standard for site-to-site VPN (office-to-office)
- Complex, heavyweight — WireGuard displaces it in new scenarios

### WireGuard

```
[outer IP|UDP|WireGuard crypto|inner]
```

- Modern tunnel protocol — kernel-level, fast, simple (<5000 lines)
- UDP-encapsulated; tunnel and encryption merged
- Default for Tailscale and self-built VPNs

### SSH tunnels

```
ssh -L 8080:localhost:80 user@jump-host
```

- Borrow an SSH connection as a tunnel — `-L` local forward, `-R` reverse, `-D` dynamic SOCKS
- The "poor man's tunnel" every developer uses
- For ad-hoc access, jump hosts, debugging

### TLS tunnels (HTTPS camouflage)

```
[outer TCP|TLS handshake|proxy data looking like HTTPS]
```

- The Trojan/VLESS+TLS approach — the tunnel's shell IS standard TLS
- The core tunnel form for circumvention — **the shell itself is the disguise**

### QUIC tunnels

```
[outer UDP|QUIC|encrypted transport|inner]
```

- The base of Hysteria2/TUIC — QUIC provides crypto + multiplexing + migration natively
- The modern tunnel form

## Tunnel vs VPN vs proxy

| Concept | Relationship |
| --- | --- |
| **Tunnel** | The technique — "packet wrapping" |
| **VPN** | A product form — encrypted tunnels make a "virtual intranet" |
| **Proxy** | A product form — tunnels (optionally) relay requests |

**VPNs and proxies both use tunnels underneath** — the difference is where the tunnel delivers traffic: VPNs to the corporate intranet, proxies to an egress node.

## Tunnel costs

- **Encapsulation overhead**: every packet carries an extra header — MTU drops from 1500 to ~1400, slight throughput loss
- **Longer paths**: packets detour to the tunnel endpoint first — direct 20ms becomes tunneled 50ms
- **Debugging complexity**: is the problem inside or outside the tunnel? Diagnose in layers
- **Protocol fingerprints**: the tunnel shell itself can be recognizable (WireGuard has a fingerprint; TLS tunnels too) — circumvention tunnels must also manage "what do I look like"

## Tunnels as a fundamental tool

Tunneling isn't one technology — it's **a class of thinking**: "protocol inside protocol". Understand encapsulation and you understand VPNs, proxies, GRE, traversal, backup links — **they're all "wrap one traffic type inside another protocol" with different packaging**.

[AirLane](/en/download)'s protocol support spans tunnel generations — from SOCKS5's simple relay to WireGuard's kernel-grade tunnels to Reality's "disguised-as-TLS" tunnel. Pick the tunnel implementation that fits your scenario.

Related: [TUN interface](/en/blog/what-is-tun-interface) · [What is a VPN](/en/blog/what-is-a-vpn) · [WireGuard overview](/en/blog/vpn-protocols-2027)
