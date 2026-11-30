# Proxy Connected but No Internet? How to Troubleshoot It

"Connected but no internet" is proxy clients' most confusing state — the UI says everything's fine, but no website loads. This means **the tunnel handshake succeeded, but something downstream is broken**. This guide debugs layer by layer, from the far end inward.

---


![In this guide — Proxy Connected but No Internet? How to…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/proxy-connected-no-internet/points.en.svg)

## First, where is it broken?

"Connected" usually only means **"client↔node handshake succeeded"** — the remaining chain has four segments:

```
you → client → node → exit → target site
         ↑       ↑      ↑        ↑
      connected node→  node→   target
      this leg   exit   target  reach
      works
```

**"Connected" only proves the second segment works — the other three may be broken**.

## Troubleshooting order (outside → in)

### Layer 1: node → target unreachable

**Test**:

```
ping google.com              # reachable?
curl -v https://google.com   # response?
```

**If unreachable → node problem**:

- Node dead (crashed/blocked)
- Node's egress banned (target blocked its IP)
- Node networking down (VPS lost connectivity)

**Swap nodes** — if every node has no internet it's a different issue; only this one means it's dead.

### Layer 2: DNS broken

**Test**:

```
ping 8.8.8.8            # does IP work (bypasses DNS)?
ping google.com         # does the domain work (uses DNS)?
```

**IP works but domain doesn't → DNS issue**:

- Client DNS misconfigured (remote missing `detour`, or wrong address)
- Fake-IP mapping broken (client bug or config error)
- DNS server itself dead (your DoH endpoint unreachable)

**Fix**:

- Swap DNS server (change local from 223.5.5.5 to 119.29.29.29)
- Check client DNS logs — see if all queries time out
- Disable Fake-IP temporarily (isolate fakeip issues)

### Layer 3: routing rules wrong

**Test**:

- Do domestic sites load? (Yes → foreign split rules wrong)
- Does accessing an IP directly in proxy mode work?

**Possibly**:

- Rules send everything to direct — the proxy isn't actually being used
- A domain got misrouted to block — looks like "no internet" but is really "your own rules blocked it"
- Fake-IP mappings wrong — fake IPs resolving to wrong domains

**Fix**:

- Check decision tracing/logs — where was this flow routed
- Temporarily set "all traffic proxied" — if it works, rules are the problem
- Check whether a block rule is misfiring

### Layer 4: TUN/capture broken

**Test**:

- Try system-proxy mode (TUN off)
- Try SOCKS direct (manually set `127.0.0.1:1080`)

**SOCKS works but TUN doesn't → TUN-layer problem**:

- wintun driver broken/conflicting (reinstall)
- Routing table wrong (TUN captured but routing wrong)
- Firewall/AV blocking the TUN interface

**Fix**:

- Restart client + reinstall wintun
- Check firewall rules (Defender/AV often hates wintun)
- Disable other VPNs/virtual NICs (VMware/Docker NICs can conflict)

### Layer 5: local machine issues

- **Stale system proxy**: left on before, flows still target `127.0.0.1`
- **hosts file tampered**: malware/utilities modified it
- **Firewall blocking the client**: AV blocks the client's outbound

## Quick diagnosis matrix

| Test | Result | Inference |
| --- | --- | --- |
| ping 8.8.8.8 | works | physical link OK, check DNS |
| ping 8.8.8.8 | fails | TUN or routing layer broken |
| ping google.com | works | proxy working |
| ping google.com | fails but 8.8.8.8 works | DNS issue |
| swap node | fixed | node died |
| swap node | still broken | config/system issue |
| disable TUN → system proxy | fixed | TUN-layer issue |
| reinstall client | fixed | client/driver broken |

## AirLane's debugging tools

[AirLane](/en/download)'s decision tracing is purpose-built for this:

- **Full path per connection**: app → policy tree → pool → node → exit — the broken leg is directly visible
- **Failure reasons labeled**: timeout/refused/node-dead/DNS-failure — no guessing
- **DNS decision tracing**: each domain shows which resolver handled it
- **Failover logs**: node deaths and auto-switches all recorded

**With path visualization, "where's it broken" becomes direct observation, not deduction**.

## Preventive checklist

Habits that prevent "connected but dead":

- ✅ Enable failover (auto-swap on node death)
- ✅ Dual DNS: domestic local + foreign remote
- ✅ Fake-IP on + proper filter whitelist
- ✅ Firewall/AV whitelist the client
- ✅ Rule stack: private→direct, ads→block, domestic→direct, rest→auto
- ✅ Periodically refresh subscriptions (dead nodes rotate out)

Related: [Proxy keeps disconnecting](/en/blog/proxy-keeps-disconnecting-fix) · [DNS troubleshooting](/en/blog/proxy-dns-troubleshooting) · [DNS configuration](/en/blog/proxy-dns-configuration)
