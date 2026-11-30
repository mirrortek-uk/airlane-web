# What Is DNS Hijacking and How Can Proxy Clients Handle DNS?

DNS hijacking is when **a third party tampers with your DNS answers** — you ask where `google.com` lives and get back an IP controlled by someone else. It's a sibling of DNS poisoning: poisoning gives wrong answers, hijacking steers you toward an attacker's destination. Most of a proxy client's DNS module exists to defeat it.

---


![In this guide — What Is DNS Hijacking and How Can Proxy…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/dns-hijacking-explained/points.en.svg)

## Why DNS is so fragile

Classic DNS (port 53, UDP) is **plaintext + unauthenticated**:

- Anyone on the path sees your queries
- Anyone can race back a fake answer — and you can't tell real from fake
- No integrity checking — altered responses look normal

That enables three middlebox games:

| Technique | Mechanism | Goal |
| --- | --- | --- |
| **DNS poisoning** | Race a fake IP back (e.g. `31.13.x.x` for `google.com`) | Block access |
| **DNS hijacking** | Return the attacker's server IP | Phishing/ad injection |
| **ISP hijacking** | Wrong answers pointing to the ISP's ad pages | Monetization |

In China the first type dominates — DNS poisoning is one of the GFW's four blocking layers.

## Telling poisoning from hijacking

```
Question: where is google.com?
Normal:    142.250.x.x (Google IPs)
Poisoned:  random wrong IP / Facebook's ranges
Hijacked:  attacker's phishing server
```

Detection:

- `dig google.com @8.8.8.8` vs `dig google.com @114.114.114.114` — wildly different answers = tampering
- `whois` the returned IP — an unrelated ASN means the answer was forged

## The proxy client's DNS countermeasures

Modern clients treat DNS as a **first-class concern** instead of leaving it to the OS:

### 1. DNS takeover

In TUN mode the client intercepts all port-53 queries — they never leave the machine unencrypted:

```
app DNS query → TUN intercept → client's internal DNS → encrypted upstream
```

Plaintext 53 never gets a chance to be poisoned.

### 2. Encrypted DNS for direct traffic

For direct-routed domains, use DoH/DoT (DNS over HTTPS/TLS) — the query itself is encrypted; middlemen can't read or alter it.

### 3. Fake-IP mode

The cleverest approach — the client **becomes the DNS server** and instantly returns fake IPs (`198.18.x.x`) for every query:

```
app asks: google.com → client answers: 198.18.0.5 (fake)
app connects to 198.18.0.5 → TUN intercept → client checks mapping → it's google.com → route by domain → proxy
```

**Benefits**:

- Zero-latency DNS answers (generated locally)
- Routing by domain, not IP — far more accurate rules
- Apps never see a real answer — nothing left to poison

### 4. Split DNS

Different domains get different resolvers:

```
Domestic domains → Ali/Tencent DoH (direct, fast)
Foreign domains  → proxied resolution or Cloudflare DoH (unpoisonable)
Ad domains       → return 0.0.0.0 outright
```

## Why DNS handling is a core differentiator

Same node, badly-configured DNS means the client will:

- Leak DNS queries (ISP sees everything)
- Connect to poisoned IPs
- Suffer slow answers dragging TTFB

[AirLane](/en/download)'s DNS module defaults to: TUN takeover + Fake-IP + split resolution + DoH fallback — layered together, it's about as bulletproof as DNS gets on a censored network.

Related: [DNS leaks](/en/blog/what-is-a-dns-leak) · [Fake-IP mode](/en/blog/what-is-fake-ip-dns) · [Encrypted DNS: DoH vs DoT](/en/blog/encrypted-dns-doh-vs-dot)
