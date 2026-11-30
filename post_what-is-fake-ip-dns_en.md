# What Is Fake-IP DNS Mode and How Does It Work?

Fake-IP is a DNS answering strategy in proxy clients — **it instantly returns fake IPs (`198.18.0.0/16`) for every query while remembering the fake-IP ↔ domain mapping; when the app connects to a fake IP, the client looks up the domain and routes it**. It turns "resolution" into a routing hook — zero DNS latency and domain-precise splitting.

---


![In this guide — What Is Fake-IP DNS Mode and How Does It…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-fake-ip-dns/points.en.svg)

## The problem it solves

Traditional mode does DNS and routing as **two separate steps**:

```
1. App sends DNS query → real DNS server → real IP (slow, maybe poisoned)
2. App connects to real IP → client intercepts → route by IP
```

Problems:

- The DNS query itself adds latency (100-500ms), slowing TTFB
- Answers can be poisoned
- IP-based routing is imprecise — one IP may serve many domains (CDN)

## How Fake-IP works

```
App asks: where is google.com?
  ↓
Client (built-in DNS) instantly answers: 198.18.0.5 (fake, local, 0ms)
  ↓ records mapping: 198.18.0.5 ↔ google.com
App connects to 198.18.0.5
  ↓ TUN intercepts
Client checks the map: this is google.com
  ↓
Route by domain rule: google.com → US group → proxy
  ↓
Client resolves the real IP internally (encrypted DNS/via proxy) → real connection
```

**The app never sees a real IP** — the fake address is just a handle inside the client.

## Fake-IP's three killer advantages

| Advantage | What it means |
| --- | --- |
| **Zero DNS latency** | Locally-generated answers — apps feel no resolve time |
| **Immune to poisoning** | The answer is fabricated by the client — nothing to poison |
| **Precise domain routing** | Rules run on domains, not IPs — `google.com` instead of IP ranges |

CDN scenarios benefit most: `example.com` with a dozen IPs still routes on one domain rule.

## Fake-IP vs redir-host

The alternative mode from the Clash family:

| | Fake-IP | redir-host |
| --- | --- | --- |
| DNS answer | Fake IP (local) | Real IP (needs real resolution) |
| Resolve latency | 0 | Present |
| Routing basis | Domain mapping | IP (possibly wrong) |
| Poisoning risk | None | Yes (unless paired with DoH) |
| Compatibility | Excellent (app unaware) | Good |

By 2027 fake-ip is essentially the default; redir-host only appears when fake-ip hits compatibility issues.

## Fake-IP's edge cases

Not perfect:

- **Apps that judge locality by IP**: seeing `198.18.x.x` they think it's LAN — add those domains to `fake-ip-filter` (return real IPs)
- **STUN/NAT-traversal scenarios**: apps needing real IPs (some P2P) must bypass fake-ip
- **IP-direct apps**: apps connecting to raw IPs without domains get no benefit — they follow IP rules

So real configs are **fake-ip + whitelist**: everything fake by default, an exception list (NTP, STUN, some Microsoft/domestic services) resolves real.

## Fake-IP in AirLane

[AirLane](/en/download) enables Fake-IP by default in TUN mode:

- `198.18.0.0/16` as the full mapping pool
- Built-in `fake-ip-filter` whitelist (NTP/STUN/Microsoft/domestic services)
- Live mapping view — see which fake IP maps to which domain in real time
- Custom whitelist extension

Fake-IP is "the most black-magic-looking, most invisible-in-practice" feature — once it's on, DNS problems effectively disappear from the client.

Related: [DNS hijacking & client DNS](/en/blog/dns-hijacking-explained) · [TUN mode](/en/blog/what-is-tun-mode) · [DNS leaks](/en/blog/what-is-a-dns-leak)
