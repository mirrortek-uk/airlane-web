# What Is Traffic Sniffing in Proxy Clients?

Traffic sniffing is a proxy client's ability to **extract the target domain/protocol from the connection itself** — the app only sent a TCP packet toward `142.250.x.x`, but sniffing reads "this is google.com" from the TLS handshake's SNI. It keeps domain-based routing working **when apps skip DNS**.

---


![In this guide — What Is Traffic Sniffing in Proxy Client…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-traffic-sniffing/points.en.svg)

## Why sniffing is needed

Domain routing's ideal premise is "the client knows the target domain" — under Fake-IP it learns it from the DNS query. But real traffic has DNS-invisible classes:

- **Apps with hardcoded IPs**: connect straight to IPs, no DNS
- **Apps with their own DNS**: DoH-resolved internally (Chrome → Google's DoH)
- **Long-lived connection reuse**: resolved once, never asked again
- **P2P/UDP apps**: nonstandard DNS behavior

These flows arrive at the client as bare IPs — **domain routing is blind to them**. Sniffing gives the client "eyes into packet contents".

## How sniffing works

On the first few bytes of a connection, the client **reads without modifying** the protocol signature:

| Protocol | Where the domain hides | Mechanism |
| --- | --- | --- |
| **HTTP** | `Host:` header | Plaintext in the first request line |
| **TLS/HTTPS** | SNI in ClientHello | Handshake extension carries the target (plaintext) |
| **QUIC/HTTP3** | SNI in Initial packet | QUIC handshakes carry SNI too |
| **DNS** | The queried domain itself | Visible in passing |

**Sniffing doesn't break encryption** — it only reads fields that are *necessarily* plaintext in handshakes (SNI exists so servers know who you're calling).

## The payoff

```
App → connects to 142.250.x.x:443
  ↓
Client sees an IP (domain unknown)
  ↓ sniffing on
Reads TLS ClientHello's SNI = google.com
  ↓
Now domain routing applies: google.com → US group
```

Without sniffing this flow could only route by IP (hitting `geoip-us → auto group`, imprecise). With sniffing, **domain rules still work** — that's its core value.

## Sniffing's limits

- **ECH (Encrypted ClientHello)**: TLS 1.3 + ECH encrypts SNI itself — sniffing goes blind. The trend is toward ECH, so sniffing will degrade over time
- **Apps with DoH/DoT inside**: encrypted internal DNS; even Fake-IP can't help
- **Only sees handshake packets**: flows already running can't be retro-sniffed
- **Possible misreads**: domains lacking SNI or carrying multiple ones may route wrong

## Sniffing vs Fake-IP

Same goal (get the domain for routing), different mechanisms:

| | Fake-IP | Sniffing |
| --- | --- | --- |
| Principle | Records mapping at DNS answer | Reads SNI from handshake |
| Coverage | All DNS-using apps | All TLS/HTTP connections |
| Domain source | When app asks DNS | At handshake time |
| ECH resistance | ✅ Unaffected | ❌ SNI encrypted = blind |
| Misses | Apps that skip DNS | Non-TLS traffic |

**They're complements, not substitutes** — Fake-IP catches "voluntary disclosure", sniffing catches "passive discovery". Modern clients run both.

## Side effect: DNS leak awareness

With sniffing, the client **uses the domain for routing but needn't re-resolve it** — knowing the target is google.com means no local DNS query (which itself could leak). Sniffed domains feed "which exit does this take", not fresh lookups.

## Sniffing in AirLane

[AirLane](/en/download) enables multi-protocol sniffing by default:

- HTTP/TLS/QUIC SNI recognition
- Sniffed domains merge into routing alongside the Fake-IP table
- **The connection list can show "this flow's domain came from sniffing"** — you always know why a route was chosen
- Automatic fallback to IP routing under ECH — no failures, just degradation

Sniffing is "invisible pragmatism" — it keeps domain routing alive where DNS was supposed to fail, closing the last blind spot in the split-routing system.

Related: [Domain routing](/en/blog/domain-based-routing) · [Fake-IP mode](/en/blog/what-is-fake-ip-dns) · [Rule-based routing](/en/blog/what-is-rule-based-routing)
