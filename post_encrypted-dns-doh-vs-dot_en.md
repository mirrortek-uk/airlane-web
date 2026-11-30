# What Is Encrypted DNS? DoH vs DoT Explained

Encrypted DNS wraps DNS queries in TLS/HTTPS — **classic DNS is plaintext UDP (anyone can read it, anyone can alter it); encrypted DNS elevates queries to the same ciphertext class as HTTPS**. Two mainstream schemes: DoH (inside HTTPS on port 443) and DoT (dedicated TLS on port 853).

---


![In this guide — What Is Encrypted DNS? DoH vs DoT Explai…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/encrypted-dns-doh-vs-dot/points.en.svg)

## Why DNS needs encryption

Classic DNS (port 53 UDP) has three sins:

| Problem | Consequence |
| --- | --- |
| Plaintext | ISPs/middlemen see every domain you query — effectively your browsing diary |
| No authentication | Anyone can forge an answer — the technical basis of poisoning/hijacking |
| No integrity | Tampered responses go undetected |

Encrypted DNS puts queries inside a TLS tunnel — **confidentiality + answer authentication + integrity**, all at once.

## DoH: DNS over HTTPS

```
app → HTTPS request (port 443) → DoH server
    POST https://dns.google/dns-query
    Content-Type: application/dns-message
```

- **Rides port 443** — mixed in with normal HTTPS, indistinguishable at the port level
- Carried over HTTP/2 or HTTP/3
- Major public DoH: Cloudflare `1.1.1.1`, Google `8.8.8.8`, Ali `223.5.5.5`, Tencent `119.29.29.29`

## DoT: DNS over TLS

```
app → TLS connection (port 853) → DoT server
```

- **Dedicated port 853** — unmistakably encrypted DNS
- Leaner protocol (raw DNS inside TLS, no HTTP layer)
- Android's "Private DNS" is DoT

## DoH vs DoT

| | DoH | DoT |
| --- | --- | --- |
| Port | 443 (blends with HTTPS) | 853 (dedicated) |
| Identifiability | **Hard to spot** — same port as web traffic | **Instantly recognizable** — 853 is DNS-only |
| Overhead | Extra HTTP layer | Leaner |
| Ecosystem | Browsers, public DNS, broad support | Native Android support |
| Block resistance | **Strong** — blocking 443 = blocking the web | **Weak** — block 853 and it's dead |

**The key difference is identifiability**: DoH masquerades as ordinary HTTPS — blocking it costs a censor all encrypted web. DoT occupies a dedicated port, trivially killed. In censorship scenarios DoH is nearly the only choice.

## DoQ: the third player

DoQ (DNS over QUIC) rides UDP+QUIC — better performance (0-RTT, multiplexing), ecosystem growing through 2027. Same port 443 as DoH, equally hard to block.

## Public encrypted resolvers

| Provider | DoH endpoint | Notes |
| --- | --- | --- |
| Cloudflare | `https://1.1.1.1/dns-query` | Fast, strong privacy commitments |
| Google | `https://8.8.8.8/dns-query` | Global reachability |
| Ali | `https://223.5.5.5/dns-query` | Fast direct from China |
| Tencent | `https://119.29.29.29/dns-query` | Fast direct from China |
| AdGuard | `https://dns.adguard-dns.com/dns-query` | Built-in ad filtering |

## Encrypted DNS inside proxy clients

Modern clients treat encrypted DNS as the default for direct-routed traffic:

```
Domestic domains → Ali/Tencent DoH (direct, fast, unpoisoned)
Foreign domains  → resolved via proxy, or Cloudflare DoH
```

[AirLane](/en/download) defaults to DoH for direct upstreams — Fake-IP handles proxied flows, DoH handles direct domains, two layers in concert. You never pick between 853 and 443; the split rules are built in.

## Realistic expectations

- **Encrypted DNS protects "query privacy/integrity"**, not "which sites you visit" — SNI still exposes target domains (unless paired with ECH/a proxy)
- **DoH is not a VPN**: it protects only the DNS hop; your traffic itself stays unencrypted
- Public DoH servers see your queries — pick trustworthy providers (Cloudflare/Quad9 no-logs commitments)

Related: [DNS hijacking](/en/blog/dns-hijacking-explained) · [Fake-IP mode](/en/blog/what-is-fake-ip-dns) · [DNS leaks](/en/blog/what-is-a-dns-leak)
