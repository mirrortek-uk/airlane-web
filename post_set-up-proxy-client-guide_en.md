# How to Set Up a Proxy Client: A Step-by-Step Beginner's Guide

Setting up a proxy client is really four steps: **install → import nodes → pick mode → launch**. Each step has traps — this guide walks through 2027's mainstream tools (sing-box family/Clash family) and flags every pit.

---


![In this guide — How to Set Up a Proxy Client: A Step-by-…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/set-up-proxy-client-guide/points.en.svg)

## Step 0: decide which client path you're on

Three routes to pick from first:

| Route | Best for | Examples |
| --- | --- | --- |
| **Zero-config service** | Non-tinkerers | MirrorSpeed |
| **Airport sub + modern client** | Most users | [AirLane](/en/download) / FlClash / sing-box |
| **Self-built VPS + client** | Techies | sing-box native / Xray |

**Most people take the middle path**: a subscription (or free quota) + a capable client. This guide follows it.

## Step 1: install the client

Download-source priority:

```
1. Official GitHub releases / official site   ← most trustworthy
2. Official-doc mirror links                   ← endorsed CDNs
3. Third-party download sites                  ← avoid if possible
```

**Windows note**: TUN mode needs a driver — modern clients (sing-box/AirLane) will prompt to install wintun; say yes.

## Step 2: import nodes

Four sources, four operations:

### A. Subscription URL (most common)

```
Settings → Subscriptions → New → paste URL → Update
```

The client pulls the node list automatically. The URL (`https://provider.com/sub/xxxx`) **is your credential — don't leak it**.

### B. Node links

```
Node list → Import → paste vmess://, vless://, trojan:// links
```

Quick single-node imports.

### C. Config file

```
Import a YAML (Clash) or JSON (sing-box) file
```

For full-config handoffs — common with tutorial-provided configs.

### D. Manual add

```
New node → enter server/port/protocol/credentials
```

For self-built VPSes — you own a server you configured.

## Step 3: pick capture mode

Three scopes:

| Mode | Effect | Best for |
| --- | --- | --- |
| **TUN mode** (recommended) | Virtual NIC captures everything | Most people |
| **System proxy** | Only apps honoring it | When TUN has issues |
| **SOCKS/HTTP port only** | Apps fill proxy themselves | Fine-grained setups |

**Default to TUN** — first launch will ask for admin/root permission to create the virtual NIC.

## Step 4: configure split rules

Minimal viable config (standard for China users):

```
Private/loopback/intranet → direct
Domestic domains/IPs      → direct
Ad domains                → block
Foreign traffic           → auto group (urltest)
```

Most clients ship a "domestic split template" — enable it rather than writing from scratch.

[AirLane](/en/download)'s policy tree is visual — no rule text needed; drag blocks to compose. Traditional clients (sing-box native/Clash) require JSON/YAML.

## Step 5: launch + verify

```
Start → status shows "connected" → visit google.com → works
```

Verify three things:

1. **Connected**: client shows success
2. **Working**: censored sites load
3. **Split correctly**: baidu.com is fast direct, google.com goes through proxy

Verification tools:

- `ipleak.net`: confirms your exit IP is the proxy node's
- `whoer.net`: DNS leak check

## Common newbie traps

| Trap | Symptom | Fix |
| --- | --- | --- |
| Expired subscription URL | Can't pull nodes | Get a new URL / renew |
| TUN permission denied | On but not capturing | Restart client as admin |
| Wrong system time | TLS handshake fails | Sync system clock |
| Stale system proxy | No internet after closing | Turn off system proxy |
| DNS leaks | Connects but slow/flaky | Enable Fake-IP or encrypted DNS |

## Platform specifics

- **Windows**: wintun driver required; don't run multiple VPN clients simultaneously (NIC conflicts)
- **macOS**: grant network-extension permission; Apple Silicon needs arm64 builds
- **Linux**: TUN needs root or `setcap`; systemd integration for autostart
- **Android**: accept the VPN prompt; exclude from battery optimization
- **iOS**: TestFlight or sideloading — App Store policies limit these apps

## Recommended starting point

The simplest on-ramp:

1. **Download [AirLane](/en/download)** → free quota pool works out of the box
2. Enable TUN + default split template
3. Verify via `ipleak.net`
4. Add subscriptions/self-built nodes as needed

MirrorSpeed (zero-config) or self-built VPSes come later — get comfortable with the client first.

Related: [Importing subscriptions](/en/blog/import-proxy-subscription) · [Multi-node config](/en/blog/multiple-proxy-nodes-one-client) · [Proxy clients](/en/blog/what-is-a-proxy-client)
