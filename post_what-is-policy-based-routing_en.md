# What Is Policy-Based Routing (PBR)?

Policy-Based Routing is the idea of **routing traffic by policy rather than by shortest path** — traditional routing asks "what's the shortest path to the destination", PBR asks "which path should this flow take". Born in routers/enterprise networks, in proxy clients it evolved into what we know as split/rule routing.

---


![In this guide — What Is Policy-Based Routing (PBR)?](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-policy-based-routing/points.en.svg)

## PBR vs traditional routing

**Traditional routing (destination routing)**:

```
Lookup: destination IP → next hop (computed by shortest-path algorithms)
Single criterion: the destination
```

**Policy-Based Routing**:

```
Match: source IP / protocol / port / application / QoS needs...
Decide: this flow takes link A or link B
Criteria: the flow's identity and nature, not just where it's going
```

PBR's revolution: demoting "destination" from sole criterion to **one condition among many** — where traffic came from, which app, what SLA it needs all enter the decision.

## Enterprise PBR scenarios

- **Multi-WAN exits**: finance systems on the leased line, staff browsing on broadband — split by application
- **Traffic isolation**: guest Wi-Fi limited to a specific exit — split by VLAN/source
- **QoS routing**: video calls on low-latency links, backups on cheap ones — split by SLA
- **Compliance splitting**: certain departments' traffic through audit appliances — split by department

Enterprise PBR is a decades-old mature feature on Cisco/Juniper gear (`ip policy route-map`).

## PBR in the proxy-client context

A proxy client's "split/rule routing" is essentially **userspace-implemented PBR** — the router idea transplanted to end devices:

| Enterprise PBR | Proxy client |
| --- | --- |
| Router matches via ACLs | Client matches via domain/IP/process |
| Action = pick next-hop interface | Action = pick outbound (direct/node/block) |
| Policy table = route-map | Policy table = route.rules / policy tree |
| Context = multi-exit enterprise net | Context = coexistence of proxy and direct |

**Same concept, different platform** — which explains why client routing evolved so fast: it stands on decades of enterprise PBR experience.

## PBR's three design elements

Every PBR system has:

### 1. The classifier

"What is this flow" — multi-dimensional matching: source/destination, protocol, port, application, user, VLAN, DSCP. Clients extend this with domains (Fake-IP/sniffing), process names, network types.

### 2. The policy table

"Which flows go where" — an ordered rule set, first match wins. Enterprise gear calls it route-map/ACL; sing-box calls it `route.rules`; AirLane calls it the policy tree.

### 3. The forwarding plane

"How packets actually leave" — forces them out the specified interface/outbound per the policy result, bypassing the default routing table.

## PBR's limits in the client scenario

- **Client PBR controls only the local machine**: router PBR governs a whole segment; a client can't steer other devices
- **Application recognition blind spots**: encrypted traffic's "app ID" relies on SNI/sniffing — not 100%
- **Conflicts with system routing**: TUN + PBR must coexist with corporate VPNs/firewalls — rules can fight
- **Performance cost**: every connection runs the matching engine — large rule-sets cost CPU

## Why the word "policy" matters

"Splitting" describes behavior; **"policy" describes a design methodology** — classify traffic into meaningful groups first, then assign each group an exit policy. Good PBR config is essentially **a traffic-governance document**:

```
Policy intent                    Implementation
─────────────────────────────────────────────
"Secrets stay on the lease line"   VLAN10 → WAN1
"AI traffic needs stability"       domain(openai) → US dedicated
"Domestic should be fast"          geoip(cn) → direct
"Ads disappear"                    geosite(ads) → block
```

Ask "what treatment should each class of flow get" before writing rules — **policy first, rules second** is PBR's methodological core.

## AirLane's policy tree = productized PBR

[AirLane](/en/download)'s policy tree turns PBR's three components into a visual product:

- **Classifier** → condition nodes (domain/IP/process/protocol/geo/time)
- **Policy table** → the tree itself (branches are priority)
- **Forwarding plane** → the sing-box core generating route.rules from the tree
- Plus decision tracing — every flow's "policy hit path" is inspectable, an audit layer enterprise PBR rarely gets

A well-designed policy tree literally reads as a network policy document — the fullest expression of PBR thinking in a client product.

Related: [Rule-based routing](/en/blog/what-is-rule-based-routing) · [Split routing](/en/blog/what-is-split-routing) · [Domain routing](/en/blog/domain-based-routing)
