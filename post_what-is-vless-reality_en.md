# What Is Reality Protocol in VLESS? A Technical Introduction

Reality is the **ultimate camouflage layer for VLESS** — it disguises proxy traffic as "an HTTPS session with a real, well-known website", and **the server doesn't need to own that site, or even hold any certificate**. By 2027 it's the de facto anti-censorship standard; VMess+TLS and Trojan have both been surpassed.

---


![In this guide — What Is Reality Protocol in VLESS? A Tec…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-vless-reality/points.en.svg)

## The problem: TLS camouflage had a blind spot

Pre-Reality schemes shared one flaw — **the certificate**:

- **VMess+TLS**: self-signed certs look fake; throwaway Let's Encrypt certs don't match the IP's reputation
- **Trojan**: requires actually running a website + real cert — heavy to deploy, and "this obscure site suddenly gets massive traffic" is itself suspicious
- **The prober's three-step check**: who signed the cert → visit the "site" for content → does cert domain match content?

**Whenever "the cert has no corresponding famous site behind it", the disguise has a seam.**

## Reality's genius: borrow someone else's site

Reality **"steals" the TLS identity of a famous website**:

```
Client → starts TLS handshake with the proxy server
         │
         Proxy forwards the handshake verbatim to www.microsoft.com (a real site)
         │
         ← returns www.microsoft.com's real cert (issued to Microsoft by a real CA)
         │
         Client verifies the cert is valid → handshake completes
         │
         Subsequent data carries Reality auth → server recognizes "one of ours" → proxy mode
```

A censor sees: a perfectly normal TLS session with `www.microsoft.com` — **real cert, Microsoft's domain, standard TLS 1.3**. It can't tell the handshake was "relayed" by the proxy server.

**The server doesn't need Microsoft's private key** — it forwards the handshake to real Microsoft, then marks subsequent flows. This is the essential difference from Trojan: Trojan holds its own cert; Reality borrows someone else's.

## Versus its predecessors

| | VMess+TLS | Trojan | VLESS+Reality |
| --- | --- | --- | --- |
| Certificate | Self-signed/temp | **Its own** real cert | **Someone else's** real cert |
| Domain needed | Yes | Yes | **No** (IP + SNI borrowing) |
| Website needed | No | Yes | **No** |
| Probe response | Timeout | Falls back to own site | **Relays to the borrowed site** |
| Deploy cost | Low | High | **Medium** |

**Reality drove camouflage cost to minimum while pushing strength to maximum** — why it became the standard within two years of its 2023 release.

## SNI borrowing (the `dest` parameter)

Reality config's `dest`/`serverNames` picks "whose shell to borrow":

```json
"realitySettings": {
  "dest": "www.microsoft.com:443",
  "serverNames": ["www.microsoft.com"]
}
```

Choosing the borrow target matters:

- **High-traffic, globally known sites** (microsoft/apple/cloudflare) — blending in is easy
- **Must support TLSv1.3 + h2** — handshake features must match
- **Don't borrow neighbors of your own IP range** — adjacent IPs correlate easily
- **Never borrow already-blocked sites** — borrowing Google/Facebook is self-incrimination

## Reality's weaknesses

Not invincible:

- **Advanced active probing**: crafted handshakes reveal subtle relay behaviors (timing, malformed-packet responses) — sophisticated probes can still identify it
- **TCP only**: UDP workloads need Hy2 as a complement
- **More complex config than Trojan**: keypairs, short_id, dest selection all need care
- **Collateral risk**: massive use of one dest can get that site accidentally punished

## Position in 2027

- **First choice for anti-censorship camouflage** — default to it
- **Complementary with Hy2**: Reality handles TCP/camouflage, Hy2 handles UDP/performance
- **Full ecosystem**: sing-box/xray/Clash.Meta all support it, heavy provider deployment

[AirLane](/en/download)'s Reality support includes visual `dest` config, automatic keypair generation, and one-click "Reality + Hy2" dual-protocol pools — TCP flows on Reality, UDP on Hy2.

Related: [Protocol landscape 2027](/en/blog/vpn-protocols-2027) · [VLESS vs VMess](/en/blog/vless-vs-vmess) · [Trojan protocol](/en/blog/what-is-trojan-proxy)
