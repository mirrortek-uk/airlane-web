# Shadowsocks vs SOCKS5: How Are They Different?

Similar names, completely different layers: **SOCKS5 is a generic relay protocol (unencrypted); Shadowsocks is an encrypted circumvention protocol derived from the SOCKS5 idea**. One line: SOCKS5 is "relay", Shadowsocks is "relay + end-to-end encryption + purpose-built for evasion".

---


![In this guide — Shadowsocks vs SOCKS5: How Are They Diff…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/shadowsocks-vs-socks5/points.en.svg)

## Side by side

| | SOCKS5 | Shadowsocks |
| --- | --- | --- |
| Essence | Generic proxy protocol | Purpose-built circumvention protocol |
| Encryption | ❌ Plaintext relay | ✅ Full encryption (AES/ChaCha20) |
| Design goal | Universal relay | Anti-censorship (traffic looks like random noise) |
| Deployment | System-capable, often authenticated | Needs a dedicated server |
| Fingerprint | Obvious proxy traffic | Designed as featureless random data |
| Typical use | LAN proxies, per-app forwarding, scraping | Circumvention, censored networks |

## The lineage

Shadowsocks (2012, by clowwindy) is best understood as **"SOCKS5 with encryption bolted on"**:

- It borrows SOCKS5's relay model: client ↔ local port ↔ remote server ↔ destination
- What it adds: **symmetric encryption** — client→server is fully encrypted; traffic only becomes a normal request after leaving the server
- Different purpose: SOCKS5 solves "relay"; SS solves "make the relay look like indistinguishable noise"

## Why SS ruled circumvention for a decade

- **Light**: far simpler than VPN protocols — implementations in hundreds of lines
- **Featureless**: encrypted flows look like random data — no obvious handshake signature like OpenVPN
- **Ecosystem**: the default airport-era protocol, supported everywhere

## SS today: usable, not preferred

- **Active probing** identifies it: censors send probe packets and watch whether the server reacts like SS
- **Improved version**: SS-2022 fixed cipher suites and replay protection, but the core signature remains
- **2027 position**: legacy — airports still ship SS nodes (compatibility), but the first choice should be stronger protocols like VLESS+Reality/Hysteria2

## When to use which

- **SOCKS5**: the local-app ingress (`127.0.0.1:1080`) — modern clients expose it for applications
- **Shadowsocks**: legacy airport compatibility — SS-2022 is fine, raw SS is best avoided
- **Client**: [AirLane](/en/download) supports both — local SOCKS5 ingress and SS/SS-2022 node outbounds, cleanly separated

Related: [What is SOCKS5](/en/blog/what-is-socks5-proxy) · [Protocol landscape](/en/blog/vpn-protocols-2027) · [SSR is deprecated](/en/blog/vpn-protocols-2027)
