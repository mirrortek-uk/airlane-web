# What Is a Proxy Subscription and How Does It Work?

A proxy subscription is a **"one-URL node list" mechanism** — a provider gives you a subscription link, the client polls it periodically, and node updates/removals sync automatically. No hand-entering servers. It's the core interaction convention of the "airport" model.

---


![In this guide — What Is a Proxy Subscription and How Doe…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-proxy-subscription/points.en.svg)

## The problem it solves

Proxy nodes are **volatile**:

- Node IP gets blocked → swapped → users must find out
- Nodes scale up/down → lists change
- Traffic quotas → update in real time

Manual management means re-configuring every IP swap. A subscription turns the "node directory" into one URL — one fetch gets every current node regardless of backend changes.

## How it works

```
Subscription URL: https://provider.example/sub/abc123token
        ↓ client GETs it periodically
Returns: a node list (base64 / YAML / JSON)
        ↓ parse
Imported into the client's node pool
```

The URL is simply **an HTTP endpoint returning a node list**. Common formats:

| Format | What it is |
| --- | --- |
| **Base64 node strings** | Oldest format: collections of `vmess://`, `ss://`, `trojan://` links |
| **Clash YAML** | Full Clash config (nodes + rules) |
| **sing-box JSON** | For modern clients |
| **Surge/Loon/Quantumult** | Vendor-specific |

Providers sniff `User-Agent` to guess your client and return a matching format — the same link can serve different content to different clients.

## The security side

- **The subscription URL is a credential**: leaking it = your nodes get stolen — keep it out of public screenshots
- **HTTPS only**: http subscription responses can be tampered with
- **Subconverter caution**: third-party subconverter services see your node credentials the moment you paste the link — self-host or skip conversion entirely

## Subscription vs manual nodes

| | Subscription | Manual |
| --- | --- | --- |
| Management | Auto-synced | Hand-maintained |
| Node changes | Invisible | Edit each one |
| Best for | Airport users | Self-built VPS users |
| Privacy | Provider sees your node usage | You control everything |

Both paths are common: **subscription = consume nodes, manual = own nodes**. Experienced users mix both.

## Subscription management in AirLane

[AirLane](/en/download) handles subscriptions comprehensively:

- **Multiple subscriptions**: several airports/imports unified into one node pool
- **Auto-refresh**: scheduled polling + failure alerts
- **Format auto-detection**: base64/YAML/sing-box — no pre-conversion needed
- **Quota display**: traffic quotas returned by subscriptions shown on the pool
- **Mix with manual nodes**: subscription nodes + VPS imports managed and routed together

If you'd rather skip subscriptions entirely, MirrorSpeed is the opposite model — the service provides the nodes, no links to manage.

Related: [What is a proxy node](/en/blog/what-is-a-proxy-node) · [Proxy server groups](/en/blog/what-is-proxy-server-group) · [VLESS vs VMess](/en/blog/vless-vs-vmess)
