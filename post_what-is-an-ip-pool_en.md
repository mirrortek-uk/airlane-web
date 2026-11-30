# What Is an IP Pool and How Does It Work?

An IP pool is **a collection of rotatable IP addresses** — you don't have one IP, you have an "arsenal of thousands", drawn per policy. It's the core product form of residential proxy services, and the engineering answer to "how scrapers don't die with a single IP ban".

---


![In this guide — What Is an IP Pool and How Does It Work?](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-an-ip-pool/points.en.svg)

## Single IP vs IP pool

**Single-IP proxy**:

```
you → [fixed IP] → target
IP banned = fully dead
```

**IP pool**:

```
you → [pool manager] → IP₁ / IP₂ / IP₃ / ... / IPₙ → target
one IP banned = n-1 remain
```

**The pool's essence is engineering around "IPs die"** — not "make every IP immortal", but "swap on death".

## Key pool parameters

| Parameter | Meaning | Determines |
| --- | --- | --- |
| **Pool size** | How many IPs inside | Breadth of identities |
| **Geo spread** | Which countries/cities | Where you can "pretend to be" |
| **IP type** | Residential/DC/mobile | What you "look like" |
| **Rotation policy** | How IPs switch | Anonymity vs stability |
| **Health mechanism** | How dead IPs are culled | Actual usable rate |

## Rotation policies

### Per-request rotation (max anonymity)

```
request1 → IP_a
request2 → IP_b
request3 → IP_c
```

A new IP per HTTP request — **the scraping default**. Every request appears from a different source; behavioral tracking fails.

### Timed rotation (balanced)

```
IP_x for 10 min → IP_y for 10 min → ...
```

Session-level stability + periodic replacement — for "short sessions need consistency" cases.

### Sticky sessions

```
session_id=abc → pinned IP_x (constant within this session)
session_id=def → pinned IP_y
```

**Bind IP per session ID** — requests within a session share one IP; different sessions get different IPs. The standard for logged-in scenarios.

### On-demand/manual rotation

```
user signal → pool assigns new IP
```

Fully controllable — switch when you decide.

## Pool health maintenance

A healthy IP pool is continuously managed:

```
New IP joins → health check (speed/availability/blacklist)
  ↓
Healthy → enters usable pool
  ↓
Ongoing monitoring:
  ├─ Slow responses → deprioritize
  ├─ Banned on target site → mark unavailable for it
  ├─ Banned globally → evict
  └─ Recovered → return to pool
```

**Dead-IP management is the core operation** — a good pool keeps 95%+ usable at any moment; a bad one is half-dead.

## Two pool sources

### Residential pools (PoolVIP-type)

- **Source**: real-household devices contributing (P2P networks)
- **Scale**: millions to hundreds of millions of IPs
- **Quality**: most human-like, but small per-IP bandwidth, occasional drops
- **Price**: $5-50/GB

### DC pools (datacenter pools)

- **Source**: cloud-provider IP blocks
- **Scale**: tens of thousands of IPs
- **Quality**: fast but easily identified
- **Price**: cheap

**Hybrid pools**: some vendors mix residential + DC — auto-picked per scenario.

## How clients use an IP pool

Residential services give you **an access endpoint**:

```
proxy:    gateway.poolvip.com:8080
auth:     username:password
rotation: username-session-abc123 → this session sticks to one IP
          username-country-us     → restrict to US IPs
```

**The client never manages the pool directly** — pool management is server-side; you just call the endpoint with parameters. **This is the essential difference from "self-built node pools"** — you don't maintain tens of thousands of IPs yourself.

## IP pool vs node pool

Two different "pools":

| | IP pool | Node pool (AirLane exit pool) |
| --- | --- | --- |
| Manages | Exit IP identities | Proxy server nodes |
| Granularity | Each IP address | Each server |
| Maintained by | The vendor (PoolVIP-type) | You (in the client) |
| Purpose | "Look like whom" | "Through which server" |
| Relation | A node pool's exits can ride an IP pool | One node may itself route through an IP pool |

**They stack**: an AirLane exit pool can be configured as "this pool's traffic exits via PoolVIP's IP pool" — the scheduling layer (node pool) and identity layer (IP pool) do their own jobs.

## When you need an IP pool

- **"Look like many different users"**: scraping, comparison, ad verification, social management
- **Single-IP-will-die scenarios**: high-frequency access, sensitive targets
- **Geographic distribution**: "see search results from 100 cities"

**Everyday circumvention doesn't need an IP pool** — one stable VPS/airport IP suffices. IP pools are for "scaled anonymity", not "general proxying".

## AirLane + IP pools

[AirLane](/en/download)'s exit pools can take an IP pool as an exit type:

- **PoolVIP pool**: in the policy tree, "collection-class traffic via PoolVIP, the rest via VPS nodes" — IP-pool spend only where needed
- **Sticky sessions**: API params pin sessions to IPs — controlled for logged-in work
- **Health monitoring**: AirLane watches "pool exit" success rates, alerts on pool failure
- **Mesh integration**: residential pool IPs can serve as special mesh exits

An IP pool is an "identity arsenal" — AirLane is the product that merges the arsenal with the scheduler.

Related: [Residential IPs](/en/blog/what-is-residential-ip) · [IP rotation](/en/blog/what-is-ip-rotation) · [Static vs rotating](/en/blog/static-vs-rotating-residential-ip)
