# What Is Split Routing and How Does It Work?

Split routing is the general concept of **sending different traffic down different network paths** — some flows through a proxy, some direct; or some through node A, others through node B. Rule-based routing is its implementation mechanism, VPN split tunneling is its cousin, and domain/IP/process splitting are its concrete forms.

---


![In this guide — What Is Split Routing and How Does It Wo…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-split-routing/points.en.svg)

## Split vs global

**Global proxy**: one exit for everything — simple but wasteful (domestic traffic detours overseas) and risky (intranet goes through external nodes).

**Split routing**: traffic follows different paths by characteristics —

```
openai.com  → US node
netflix.com → unlock node
baidu.com   → direct
intranet    → direct
ad domains  → dropped
```

Payoff: **domestic is fast, foreign is reachable, ads are gone**.

## Three dimensions of splitting

### 1. By destination (most common)

- **Domain splitting**: `google.com` proxied, `baidu.com` direct
- **IP splitting**: `8.8.8.0/24` proxied, `114.0.0.0/8` direct
- **Geo splitting**: `geoip-cn` direct, everything else proxied

### 2. By source

- **Process splitting**: Chrome proxied, torrent client direct
- **User splitting**: by uid on Linux
- **Interface splitting**: Wi-Fi proxied, Ethernet direct

### 3. By protocol

- TCP proxied, UDP direct
- BitTorrent on its own path
- QUIC via Hy2 nodes, TCP via Reality nodes

## Split routing vs split tunneling vs rule routing

Same idea, three facets:

| Concept | Context | Essence |
| --- | --- | --- |
| **Split tunneling** | VPN terminology | Binary: which traffic goes through VPN |
| **Split routing** | Proxy/general term | N-way: assign flows across multiple exits |
| **Rule-based routing** | Implementation | How splitting lands — the rule-matching engine |

Split tunneling is the simplest form (pick between two exits); modern proxy clients support arbitrary N-way assignment.

## Why splitting is a necessity

- **Performance**: domestic sites at 20ms direct vs 300ms via a US detour — no splitting = everything slow
- **Cost**: metered proxy traffic (airport plans) — direct-ing unnecessary flows saves money
- **Availability**: intranets/campus networks break via external nodes — splitting preserves the direct path
- **Privacy tiering**: sensitive flows proxied, ordinary ones direct — protection on demand
- **Exit differentiation**: the Netflix-unlocking node serves streaming only; everything else stays off its bandwidth

## The costs

- **Config complexity**: no splitting = flip a switch; splitting = maintain rules
- **Rule maintenance**: domain/IP ownership changes; rule-sets need updates
- **Split leaks**: misconfiguring sends proxied flows direct — subtler than global-proxy leaks
- **DNS dependency**: splitting needs domain visibility — Fake-IP/sniffing is a prerequisite

## Two implementation architectures

**Client-side splitting** (mainstream):

```
app → [local proxy client] → split engine → exits (direct/nodeA/nodeB)
```

Decisions happen locally — AirLane, sing-box, Clash all work this way.

**Server-side splitting** (rare):

```
app → single entry node → server splits → different backend exits
```

Traffic enters the proxy first, then splits — mostly "landing node" scenarios where the entry is blocked but exits are usable.

## Splitting in AirLane

[AirLane](/en/download)'s splitting = policy tree + exit pools:

- **The policy tree** declares "which flows go to which pool"
- **Exit pools** decide "which member node takes this flow"
- Two-tier splitting: characteristics route to pools, latency/health picks members
- Visual decision tracing — every connection shows its tree path and which pool caught it

Traditional clients' "split rules" are linear lists; AirLane makes it a tree — branches, nesting, priority visualized. That's splitting's complexity engineered into a manageable shape.

Related: [Rule-based routing](/en/blog/what-is-rule-based-routing) · [Domain routing](/en/blog/domain-based-routing) · [Process routing](/en/blog/what-is-rule-based-routing)
