# How to Fix a Proxy Connection That Keeps Disconnecting

Random proxy disconnects (every few minutes/hours) are the most annoying proxy problem — one symptom, a dozen possible causes. This checklist orders causes by frequency so you can pinpoint yours in 10 minutes.

---


![In this guide — How to Fix a Proxy Connection That Keeps…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/proxy-keeps-disconnecting-fix/points.en.svg)

## First classify: what kind of disconnect

Different symptoms, different causes:

| Symptom | Likely cause |
| --- | --- |
| Periodic drops (every 5 min/hour) | health-check/failover cycling, node flapping |
| Random drops | network blips, UDP QoS, unstable node |
| Drops under heavy load | node bandwidth cap, oversold VPS |
| Specific apps drop | protocol incompatibility, MTU issues |
| Recovers briefly after reconnect | IP temporarily blocked, workaround switching |

## Frequent causes (ordered by probability)

### 1. The node itself is dying (most common)

**Diagnose**: do multiple nodes show the problem? If only this one — it's the node.

**Fix**:

- Swap nodes — confirm it's this node's problem
- Pool + failover — dead nodes auto-swap (AirLane's pools do this by default)
- Permanently dead nodes → remove from subscription/config

### 2. UDP QoS/throttling

**Diagnose**:

- Video/games (UDP) drop, browsing (TCP) stays up
- Worse at certain times (time-of-day QoS)

**Fix**:

- UDP protocols (Hy2/TUIC) → TCP-class (Reality/VMess)
- Enable "UDP fallback to TCP" in the client
- AirLane's protocol failover handles this automatically

### 3. Health checks killing nodes prematurely

**Diagnose**: logs show "switched to backup" at drop time — failover is working but too twitchy

**Fix**:

- Raise failure threshold (N=5 instead of N=3)
- Longer check intervals (3min → 5min)
- Enable hysteresis for flapping control

### 4. IP blocked then recovering

**Diagnose**: drops then self-recovers after minutes — brief IP blocking

**Fix**:

- Change IP (provider swap or pool auto-swap)
- Change protocol (TCP blocked → try UDP, vice versa)
- Node failover to a backup IP

### 5. Client/OS crashes

**Diagnose**: logs show panic/restart

**Fix**:

- Update to latest client — old versions have bugs
- Reinstall TUN driver (wintun occasionally crashes on Windows)
- Client OOM-killed under memory pressure

### 6. Router/NAT timeouts

**Diagnose**: long-lived connections die (video mid-stream), short ones fine

**Fix**:

- NAT session timeout too short — enable keep-alive or shorten heartbeat
- Router NAT table full — reboot or firmware upgrade
- Cross-carrier issues (mobile → telecom) — switch access

### 7. MTU problems

**Diagnose**: large packets die, small ones fine — TLS/video breaks, text chat works

**Fix**:

- Drop TUN MTU from 1500 to 1400 or 1380
- Enable MSS clamping
- Some protocols (GRE/IPSec) are MTU-sensitive

### 8. Auto-switching misconfiguration

**Diagnose**: logs show frequent "node switched" events

**Fix**:

- Increase urltest tolerance (50ms → 100ms) — prevents thrash
- In fallback mode, verify primary stability
- Manually lock a good node via selector to test

## Step-by-step debugging flow

```
1. Check client logs — what does the drop moment record?
   ├─ "switched to nodeB" → failover fired; why did A die
   ├─ "timeout" → node slow/dead
   ├─ "connection reset" → protocol/IP-block issue
   └─ "process restarted" → client crash

2. Try another node → node-specific or systemic?

3. Try another protocol → UDP↔TCP swap

4. Disable TUN, use system proxy → rule out virtual NIC

5. Local network check → router/carrier issues
```

## Disconnect debugging in AirLane

[AirLane](/en/download)'s decision tracing makes this unusually easy:

- **Failover logs**: every switch records "which node failed and why" — drop moments at a glance
- **Per-connection history**: replay traffic around the drop — identify which flow class triggered it
- **Protocol failover**: UDP dying → auto-switch TCP — one entire cause class eliminated
- **Hysteresis on by default**: anti-flapping already tuned

Disconnects aren't "the price of proxying" — **some specific link is failing**. Work the checklist above and 90% of cases resolve to a cause.

Related: [Connected but no internet](/en/blog/proxy-connected-no-internet) · [Failover routing](/en/blog/what-is-failover-routing) · [Health checks](/en/blog/automatic-proxy-selection)
