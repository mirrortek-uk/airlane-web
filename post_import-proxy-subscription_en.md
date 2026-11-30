# How to Import and Manage Proxy Subscription Profiles

Subscription import is the standard "airport model" operation — **paste the provider's subscription link into your client and nodes sync automatically**. Three minutes of work, but sloppy details bite: leaked links, unrecognized formats, subscription conflicts, invisible quotas. This walks the whole flow.

---


![In this guide — How to Import and Manage Proxy Subscript…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/import-proxy-subscription/points.en.svg)

## Step 1: get the subscription link

Providers typically offer two kinds of links:

- **Generic subscription**: `https://provider.com/sub/xxxxx` — client auto-detects format
- **Format-specific**: `https://provider.com/sub/xxxxx?clash=1` or `?singbox=1` — forces a return format

**Prefer generic** — modern clients detect the response themselves.

## Step 2: paste into the client

Using AirLane/FlClash/Clash Verge as examples:

```
Subscription manager → New subscription
Name: Airport A
URL: https://provider.com/sub/xxxxx
Update interval: 24h (or manual)
→ Save → Update
```

Seconds later the node list appears — **the client just parsed dozens of nodes for you**.

## Three common subscription formats

| Format | Looks like | Client support |
| --- | --- | --- |
| **Base64 node strings** | A pile of `vmess://`, `ss://`, `trojan://` in base64 | All mainstream clients |
| **Clash YAML** | Full yaml config (nodes + rules) | Clash family, some sing-box clients |
| **sing-box JSON** | Full JSON config | sing-box family, AirLane |

**The same link returns different formats per User-Agent** — gibberish in your browser doesn't mean the client can't use it; the client may get YAML.

## Subscription-link security

**The subscription URL is your account credential** — leaking it means others use your nodes:

- ❌ Don't screenshot it to chats/social (full link exposed)
- ❌ Don't post it publicly (GitHub issues, forums)
- ❌ Don't paste it into third-party "subconverters" — you're handing credentials to a stranger's server
- ✅ If leaked, reset it (most providers have a "reset subscription" button)

## Auto-updating

Nodes change — IPs get blocked, nodes retire, quotas update. **A subscription is a "dynamic node directory"**, so:

- **Enable auto-update**: daily or hourly pulls
- **Update-failure alerts**: the client should tell you "this fetch failed" — old nodes keep working meanwhile
- **Manual refresh fallback**: when nodes feel off, trigger a manual update

## Multi-subscription management

Reality is often **several providers at once**:

```
Subscription A (primary) → 50 nodes
Subscription B (backup)  → 30 nodes
Manual nodes (self-built VPS) → 2 nodes
→ unified into the client's node pool
```

[AirLane](/en/download)'s multi-subscription management:

- Multiple subscriptions coexist with clear source labels
- Nodes from different subs can map to different exit pools — "airport A pool, B pool, self-built pool"
- Per-subscription update status — see which provider last failed at a glance
- Quota display — the `upload/download/total` fields visualized

## Common traps

| Trap | Symptom | Fix |
| --- | --- | --- |
| Expired/reset link | Empty list or 403 | Re-fetch from provider console |
| Format unrecognized | Fetched but import fails | Try format params like `?clash=1` |
| Updating too often | Rate-limited by provider | Increase interval (24h) |
| Subconverter leaks | Strangers using your nodes | Reset link + skip converters |
| Garbled node names | Provider sent non-UTF-8 | Client-side issue; rename manually |

## Subscription vs manual-node strategy

```
Primary:   airport subscription (auto-updates, zero effort)
Backup:    self-built VPS manually configured (emergency)
Special:   PoolVIP residential IPs (on demand)
```

**Automated subscription management + manual-node floor** — the optimal combo for most users.

## Subscriptions and quota

Subscription responses often carry quota fields:

```
subscription-userinfo: upload=xxx; download=xxx; total=xxx; expire=xxx
```

Clients parse and display — **"used/total/expiry" visible in the client**, no website visits needed.

Related: [What is a proxy subscription](/en/blog/what-is-proxy-subscription) · [Choosing a VPS](/en/blog/how-to-choose-a-vps) · [Multi-node setup](/en/blog/multiple-proxy-nodes-one-client)
