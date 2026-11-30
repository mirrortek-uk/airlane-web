# How to Choose a VPS: CPU, RAM, Storage and Bandwidth Explained

Choosing a VPS comes down to six dimensions: **location, CPU, RAM, storage, bandwidth, price**. For proxy nodes the priorities are "location + bandwidth" — CPU/RAM needs are tiny (proxying is I/O-bound, not compute-bound); location sets latency, bandwidth sets speed. Here's each dimension broken down for the proxy use case.

---


![In this guide — How to Choose a VPS: CPU, RAM, Storage a…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/how-to-choose-a-vps/points.en.svg)

## The six-dimension framework

| Dimension | Proxy requirement | Weight |
| --- | --- | --- |
| **Location** | ⭐⭐⭐ sets latency | Highest |
| **Bandwidth/quota** | ⭐⭐⭐ sets speed & quota | High |
| **IP quality** | ⭐⭐⭐ blocked-on-arrival? | High |
| **CPU** | ⭐ 1 core suffices | Low |
| **RAM** | ⭐ 1GB suffices | Low |
| **Storage** | ⭐ 20GB suffices | Low |

**Proxies don't eat hardware — they eat location, network, and IP quality**.

## Location: latency's physical ceiling

One rule: **pick a midpoint between you and your targets**.

| You | Target | Best node location |
| --- | --- | --- |
| Mainland China | US services | **HK / Japan / US-West (LA/SJ)** |
| Mainland China | EU services | HK / Frankfurt |
| Mainland China | Domestic | No proxy needed |
| SE Asia | US | Singapore / Japan |
| Europe | US | US-East / Europe |

**The most common China-user mistake**: grabbing a cheap US-East VPS — 250ms+ RTT, feels terrible. **Spend $2 more on US-West or HK; the difference is enormous**.

## CPU: one core is enough

Proxying is **I/O-bound** — the CPU just wraps/unwraps protocol headers:

| Scenario | CPU need |
| --- | --- |
| Personal proxy | 1 core |
| Family share | 1-2 cores |
| Small team | 2-4 cores |
| Heavy commercial | 4+ cores |

**A single core runs sing-box to several hundred Mbps** — bandwidth always bottlenecks before CPU.

## RAM: 1GB baseline

| Workload | RAM need |
| --- | --- |
| sing-box/xray running | ~50-100MB |
| Many connections | ~200-500MB |
| OS overhead | ~200MB |

**1GB is the safe floor** — 512MB OOMs under load. 2GB is comfier but optional.

## Storage: smaller is better

Proxy nodes barely write data:

- **20GB SSD is plenty** — OS + logs + small configs
- Don't pay for storage — you're not running a database
- NVMe vs SSD: negligible for proxying

## Bandwidth: the trap dimension

"Bandwidth" from providers means three different things:

| Claim | Reality | Watch for |
| --- | --- | --- |
| **"1Gbps port"** | Physical port speed, not dedicated | Shared ports vary with overselling |
| **"Unmetered @ 100Mbps"** | Capped at 100Mbps, unlimited total | Best for heavy use |
| **"1TB/month"** | Monthly quota; speed separate | Personal use usually fine |

**For proxies check both: port speed + monthly quota**. Personal use: 500GB-1TB/mo suffices; heavy downloaders need unmetered plans.

## IP quality: the overlooked essential

The IP you get may be:

- **Pre-blocked**: datacenter ranges are GFW-targeted — dead on arrival
- **Abused before**: the previous tenant spammed with it — blacklisted
- **Misattributed**: sold as "US" but BGP-announced in Europe

Countermeasures:

- **Pick providers with free IP swaps** (Vultr/RackNerd offer some)
- **Test immediately**: ping + hit a few domestic sites
- **Check attribution**: `ipinfo.io` for ASN/region consistency

## Provider roundup

| Provider | Strengths | Price | Best for |
| --- | --- | --- | --- |
| **Vultr** | Many locations, hourly billing, IP swaps | $5-6/mo+ | Balanced default |
| **DigitalOcean** | Great docs, ecosystem | $4-6/mo+ | Beginners |
| **Linode/Akamai** | Stable veteran | $5/mo+ | Enterprise feel |
| **Bandwagon** | China-optimized routes (CN2 GIA) | $10+/mo+ | Low China latency |
| **RackNerd** | Cheap | $3/mo+ | Tight budgets |
| **Alibaba/Tencent** | Fastest domestic direct | Pricier | Domestic use |
| **Oracle Cloud** | **Free ARM VPS forever** | $0 | Savers |

## Recommended configs for proxies

```
Personal (1-3 devices):
  1 vCPU / 1GB RAM / 20GB SSD
  500GB-1TB traffic
  Location: HK/Japan/US-West
  $3-6/mo — Vultr/RackNerd/Bandwagon

Family/multi-device (5-10):
  2 vCPU / 2GB RAM / 40GB SSD
  Unmetered or large quota
  Same locations
  $8-15/mo

Commercial/heavy:
  4+ vCPU / 8GB+ RAM
  Dedicated or multi-VPS LB
  $30+/mo
```

## When you don't need a VPS

If your goal isn't "learn Linux/full control", **[AirLane](/en/download) subscription pools + PoolVIP residential IPs** may be simpler — zero ops, more nodes, better IPs. Self-building's value is "control and learning", not "saving money" (time costs usually erase that).

Related: [What is a VPS](/en/blog/what-is-a-vps) · [What is a VPS IP](/en/blog/what-is-a-vps-ip) · [Linux vs Windows VPS](/en/blog/linux-vps-vs-windows-vps)
