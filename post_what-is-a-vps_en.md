# What Is a VPS? A Complete Beginner's Guide

A VPS (Virtual Private Server) is **one physical server virtualized into multiple independent "mini-servers"** — rent one for a few dollars a month and get your own OS, root access, and a public IP, while sharing the underlying hardware. It's the standard vehicle for self-built proxy nodes, personal sites, and small services.

---


![In this guide — What Is a VPS? A Complete Beginner's Gui…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-a-vps/points.en.svg)

## Where VPS sits on the hosting spectrum

```
shared hosting ←→ VPS ←→ dedicated server ←→ bare metal
$1/mo            $5-50/mo   $100+/mo            $500+/mo
```

| | Shared hosting | VPS | Dedicated |
| --- | --- | --- | --- |
| OS | None (just webspace) | Full OS + root | Full OS + root |
| Hardware | Fully shared | **Virtualized isolation** | Physically yours |
| Price | Cheapest | Mid | Highest |
| Control | Minimal | **Near-total** | Total |
| Typical use | Tiny static sites | Proxies/blogs/APIs | Heavy production |

**VPS is the price-vs-control sweet spot** — shared hosting is cheap but can do nothing; dedicated is powerful but pricey; VPS lands in between for most people.

## How VPS works: virtualization

One physical machine underneath, sliced by a hypervisor:

| Tech | Traits | Status |
| --- | --- | --- |
| **KVM** | Full virtualization, kernel-level isolation | The mainstream |
| **OpenVZ** | Container-ish, light, weak isolation | Obsolete |
| **LXC** | Linux containers, light | Some providers |
| **Xen** | Veteran full virtualization | Legacy |

**Pick KVM, always** — by 2027 essentially all mainstream VPSes run it. OpenVZ is dead tech (oversold, no custom kernels).

## What you actually get

```
CPU:      1-4 vCores
RAM:      1-8 GB
Storage:  20-160 GB SSD/NVMe
Bandwidth: 1TB-unmetered
IP:       1 public IPv4 (+ IPv6)
Location: pick (US/HK/JP/EU)
OS:       Ubuntu/Debian/CentOS/... your choice
Price:    $3-50/mo
```

**The metrics that matter: vCores, RAM, bandwidth, location** — everything else is secondary.

## Common VPS uses

- **Self-built proxy nodes**: install sing-box/xray → private egress (our topic)
- **Personal sites/blogs**: WordPress/static
- **APIs/small services**: your own backends
- **Dev environments**: remote Linux practice/testing
- **Private services**: Nextcloud, Vaultwarden
- **Mesh nodes**: WireGuard/Tailscale exits

## VPS vs airports vs commercial proxies

| | Self-built VPS | Airport subscription | Commercial proxy |
| --- | --- | --- | --- |
| Price | $5-20/mo | $3-15/mo | $10-30/mo |
| Node count | 1 (unless you buy more) | Dozens | Dozens-hundreds |
| Maintenance | **You** | Provider | Provider |
| IP type | Dedicated datacenter | Shared datacenter | Residential/datacenter |
| Reliability | Up to you | Up to provider | Up to vendor |
| Best for | **Techies** | Normal users | Business needs |

**The truth about self-built VPS**: technical barrier, time cost, single-point limits — suits learners and control-freaks. For "just use a proxy", subscriptions or commercial services are saner.

## Five steps to a VPS

1. **Pick location**: near you + near your targets (China users often pick HK/JP/US-West)
2. **Pick size**: 1C1G suffices for proxying
3. **Pick provider**: Vultr/DigitalOcean/Linode/RackNerd/Bandwagon
4. **Install OS**: Ubuntu 22.04/24.04 (Debian fine)
5. **SSH in + configure**: install sing-box/xray → set protocols → import to client

## Self-built VPS gotchas

- **Blocked IPs**: datacenter ranges get heavy GFW attention — your VPS IP may arrive pre-blocked; pick providers with free IP swaps
- **Wrong location**: US-East→China is 250ms+ RTT — pick US-West/Asia
- **Bandwidth traps**: "1Gbps port" often means shared/throttled — check real reviews
- **Overselling**: cheap VPSes pack hundreds per physical box — performance swings wildly
- **Security**: weak SSH passwords get brute-forced within hours — use key auth

## When NOT to buy a VPS

- Just want a stable proxy: subscribe to an airport or [AirLane](/en/download) pooled nodes — far easier
- Need residential IPs: VPSes give datacenter IPs; for residential, specialist services like PoolVIP exist
- Don't want to operate: a VPS needs patching, security, IP-block handling — not "buy and forget"

A VPS is a tool, not a goal — **self-building means "full control + learning", not "cheaper" or "more stable"**.

Related: [VPS vs shared vs dedicated](/en/blog/vps-vs-shared-vs-dedicated) · [Choosing a VPS](/en/blog/how-to-choose-a-vps) · [What is a VPS IP](/en/blog/what-is-a-vps-ip)
