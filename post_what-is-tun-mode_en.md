# What Is a TUN Mode Proxy and How Does It Work?

TUN mode is the most thorough way a proxy client captures traffic — **it creates a virtual network card and routes the whole machine's traffic through the proxy stack**. Apps are completely unaware; programs that "don't support proxies" get captured anyway. It's the default recommended mode in modern clients (sing-box/Clash family).

---


![In this guide — What Is a TUN Mode Proxy and How Does It…](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-tun-mode/points.en.svg)

## How proxying works without TUN

Traditional mode: the client opens local ports:

```
127.0.0.1:1080 (SOCKS5)
127.0.0.1:7890 (HTTP)
```

Apps must **actively support proxies** and point at those ports:

- ✅ Browsers: proxy settings or a SwitchyOmega-type extension
- ✅ curl/git: `http_proxy` env vars
- ❌ Many apps: no proxy settings at all — traffic goes direct
- ❌ UDP/ICMP: SOCKS5 has limited UDP, ICMP impossible

The problem: **capture is voluntary** — uncooperative apps leak.

## What TUN mode does

TUN = a **virtual layer-3 network interface**. The client registers a NIC with the OS:

```
[app] → sends IP packets normally
   ↓
[routing table] → default route points at the TUN NIC
   ↓
[TUN NIC] → client reads every IP packet
   ↓
[proxy stack] → routes by rules → direct/node/block
```

The app thinks it's online normally — actually every IP packet is intercepted. **Capture goes from voluntary to mandatory**.

## TUN's advantages

- **Full capture**: all TCP/UDP/ICMP through the stack, including proxy-unaware apps
- **UDP works**: games, QUIC, WireGuard all captured
- **True DNS takeover**: paired with Fake-IP mode, DNS leaks eliminated at the root
- **Zero app config**: no per-app proxy fields to fill

## TUN's costs

- **Privileges**: creating a NIC needs admin/root (Windows driver, macOS authorization, Linux capabilities)
- **Route conflicts**: can fight with corporate VPNs, Docker networking, VM adapters
- **Harder debugging**: "why no internet" is a deeper question when everything's captured

## TUN vs system proxy vs per-app

| | TUN | System proxy | Per-app config |
| --- | --- | --- | --- |
| Capture scope | All IP traffic | Apps that obey system proxy | Single app |
| UDP | ✅ | ❌ (mostly) | Depends on app |
| App awareness | None | None but some ignore it | Manual setup |
| Privileges | Admin | Normal | Normal |
| Debugging | Complex | Simple | Simple |

2027's conclusion: **TUN by default, system proxy for special cases**.

## TUN in AirLane

[AirLane](/en/download) uses TUN as the default capture mode (toggleable):

- One-click toggle — TUN on = full capture, off = SOCKS/HTTP ports only
- **Process-level routing** — TUN can see which process originated each flow; the policy tree routes "this .exe to this exit"
- DNS takeover + Fake-IP mode kills DNS leaks at the root
- Compatibility presets for coexisting with other VPNs/VMs

TUN turns "capture" from a configuration problem into a toggle — arguably the biggest proxy-client UX improvement of the last five years.

Related: [sing-box inbounds/outbounds](/en/blog/sing-box-inbounds-outbounds) · [Proxy clients](/en/blog/what-is-a-proxy-client) · [TUN interface](/en/blog/what-is-tun-interface)
