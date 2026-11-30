# What Is Trojan Proxy Protocol and How Does It Work?

Trojan is a proxy protocol that **disguises proxy traffic completely as HTTPS website access** — client and server run a genuine TLS handshake, then carry proxy data as HTTPS content. To a censor, it looks like a standard HTTPS session with some website; the protocol itself leaves no fingerprint.

---


![In this guide — What Is Trojan Proxy Protocol and How Do…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-trojan-proxy/points.en.svg)

## First, a clarification: Trojan ≠ trojan malware

The name is the author's joke — **"the most dangerous place is the safest"**. The design philosophy is "hide inside HTTPS" (like soldiers in a Trojan horse), hence Trojan. **It's a legitimate proxy protocol that merely shares a name with malware** — the most common misconception; some technical articles have even "analyzed" it as a virus.

## How it works

```
Client                    Server (disguised website)
  │  TLS ClientHello  →
  │  ← TLS ServerHello + real cert (the site's cert)
  │  real TLS handshake completes
  │                    │
  │  [proxy data sent as HTTPS content]
  │  trojan:// auth header + destination + data
  │                    │
  └─→ server decrypts & authenticates → forwards to real target
```

Key design choices:

- **A genuine TLS session**: not simulated — a real handshake; the server holds a real domain certificate
- **Auth hidden post-handshake**: the first data packet after TLS is a password hash — wrong one? treated as normal HTTPS (falls back to the decoy site)
- **Fail-closed fallback**: bad password or a probe → the connection is handed to the Nginx/site behind it — **the prober sees a normal website**

## Why Trojan was once the strongest camouflage

Before Trojan, SS/VMess TLS was "wrapped around a proxy" (TLS-in-proxy) — certs were self-signed or throwaway Let's Encrypt. Active probing revealed "this 'website' has no real content behind it".

Trojan inverted it — **the proxy hides behind a real HTTPS site**:

- The server actually runs a website (Nginx-served)
- Only clients sending the right auth header get recognized as proxy
- A port scan sees just that website — indistinguishable

This trick is called **full camouflage**.

## Trojan vs other protocols

| | SS | VMess+TLS | Trojan |
| --- | --- | --- | --- |
| Camouflage depth | Random noise | TLS wrapper | **Real HTTPS backend** |
| Certificate | None | Self-signed/temp | **Real cert (site-owned)** |
| Probe response | Timeout/refusal | Protocol signature | **Falls back to real site** |
| Active-probe resistance | Weak | Medium | **Strong** |

## Trojan's limits (2027 view)

- **Weak UDP**: a native TCP protocol; UDP-over-TCP patches are immature — bad fit for games/QUIC
- **Reality took the crown**: VLESS+Reality pushes "borrow a real site's cert" further (you don't even need the cert yourself) — Trojan's "need a real site + real cert" now feels heavy
- **Ecosystem persists**: airports still widely serve Trojan nodes; compatibility is fine

## When to use Trojan

- **The node serves Trojan**: very common, large installed base
- **TCP workloads**: browsing, APIs, non-realtime flows
- **Backup for Reality nodes**: a solid spare when Reality is unavailable

[AirLane](/en/download) supports Trojan natively — Trojan nodes from subscriptions enter the pool and schedule uniformly with every other protocol.

## Position in 2027

Trojan pioneered "full camouflage" — the idea Reality inherited and extended. **It isn't obsolete; it's been surpassed by a stronger sibling of the same idea**. Prefer Reality/Hy2 when available; Trojan remains a long-term compatibility fallback.

Related: [VLESS vs VMess](/en/blog/vless-vs-vmess) · [Protocol landscape 2027](/en/blog/vpn-protocols-2027) · [Proxy nodes](/en/blog/what-is-a-proxy-node)
