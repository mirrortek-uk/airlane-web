# What Are VLESS and VMess? Understanding the Differences

VMess is V2Ray's **authenticated, self-encrypting protocol** (2016); VLESS is its **slimmed-down evolution** (2020, from the Xray community) — it strips VMess's built-in encryption layer, keeps only auth, and delegates encryption to the outer TLS. One line: **VLESS = VMess minus its own encryption = lighter, faster, built for modern camouflage**.

---


![In this guide — What Are VLESS and VMess? Understanding…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/vless-vs-vmess/points.en.svg)

## The core difference: where encryption lives

| | VMess | VLESS |
| --- | --- | --- |
| Encryption | Protocol-level AES-128-GCM | None — delegated to outer TLS |
| Auth | Timestamp + UUID | UUID only (simpler) |
| Transports | TCP/mKCP/WebSocket/gRPC | Any transport + TLS |
| Typical combo | VMess + WebSocket + TLS | **VLESS + XTLS Vision/Reality** |
| Detectability | Fingerprint identifiable | Full TLS camouflage (invisible under Reality) |

## Why VMess faded

A 2019 Beijing Institute of Technology paper proved that even with encrypted content, VMess's **traffic fingerprint** (handshake patterns, packet-size distribution) can be identified by machine learning — encryption hides content, not "this is a proxy". That drove the next generation's logic shift: **stop "encrypting proxy traffic" and start "making traffic indistinguishable from normal HTTPS"**.

## VLESS's evolutionary logic

VLESS subtracted:

1. Stripped VMess's encryption layer (TLS already covers it — double encryption is waste)
2. Minimal auth (UUID only, no timestamps or extra commands)
3. Delegated camouflage entirely to the transport — paired with XTLS Vision/Reality, the flow is **indistinguishable** from ordinary HTTPS to a real site

## The 2027 landscape

- **VMess**: still in legacy subscriptions and old nodes — usable, don't deploy new
- **VLESS+Reality**: TCP camouflage ceiling, the most covert mainstream option today
- **VLESS+XTLS Vision**: Reality's predecessor, still in some deployments
- Airports mainly issue VLESS-family nodes now; VMess persists mostly as compatibility legacy

## How to choose

- Use whatever your airport issues — modern clients handle both
- New self-hosted deployments: **go straight to VLESS+Reality** — no reason to spin up VMess
- Client: [AirLane](/en/download) supports all 38+ protocols — VLESS/VMess nodes can share one exit pool assigned per traffic type

Related: [What is Reality](/en/blog/what-is-vless-reality) · [Protocol landscape](/en/blog/vpn-protocols-2027) · [Hysteria2 vs VLESS Reality](/en/blog/hysteria2-vs-vless-reality)
