#!/usr/bin/env python3
"""90-post blog queue: registry + cover generator + scheduled DB insert.

Usage:
  python blog_queue.py status                 # schedule overview / missing bodies
  python blog_queue.py covers                 # generate cover zh/en SVGs for all posts
  python blog_queue.py covers 1 2 3           # covers for specific posts
  python blog_queue.py art                    # points.<lang>.svg infographic + embed into body
  python blog_queue.py art 1 2                # art for specific posts
  python blog_queue.py insert                 # upsert posts that have post_<slug>_{zh,en}.md
  python blog_queue.py insert 1 2             # upsert only those numbers

Bodies live in repo root: post_<slug>_zh.md / post_<slug>_en.md
Covers live in public/blog-images/<slug>/cover.{zh,en}.svg
Inline art lives in public/blog-images/<slug>/points.{zh,en}.svg
Schedule: post N goes live START + (N-1) days at 00:00 US Eastern (UTC-5 winter).
"""
import datetime, json, os, re, sys, textwrap, urllib.request, urllib.error
from dotenv import dotenv_values

BASE = os.path.dirname(os.path.abspath(__file__))
CDN = "https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images"
START = datetime.datetime(2026, 12, 1, 5, 0, 0)  # Dec 1 00:00 ET = 05:00 UTC

CLUSTERS = {
    1: {"name_zh": "VPN 与隐私", "name_en": "VPN & Privacy", "color": "#22c55e",
        "tags": ["guides", "privacy"]},
    2: {"name_zh": "代理与协议", "name_en": "Proxy & Protocols", "color": "#3b82f6",
        "tags": ["guides", "networking"]},
    3: {"name_zh": "智能路由", "name_en": "Smart Routing", "color": "#f59e0b",
        "tags": ["guides", "networking"]},
    4: {"name_zh": "VPS 与 IP", "name_en": "VPS & IP", "color": "#a855f7",
        "tags": ["guides", "networking"]},
    5: {"name_zh": "教程与排障", "name_en": "Tutorials", "color": "#06b6d4",
        "tags": ["guides", "networking"]},
}

# (num, slug, cluster, title_en, title_zh)
POSTS = [
    (1, "what-is-a-vpn", 1, "What Is a VPN and How Does It Work? A Complete Beginner's Guide", "VPN 是什么？它是怎么工作的？新手完全指南"),
    (2, "free-vpn-vs-paid-vpn", 1, "Free VPN vs Paid VPN: What's the Real Difference?", "免费 VPN vs 付费 VPN：真正的区别是什么"),
    (3, "is-free-vpn-safe", 1, "Is Using a Free VPN Safe? Risks, Benefits and Limitations", "免费 VPN 安全吗？风险、好处与局限"),
    (4, "vpn-vs-proxy-vs-tor", 1, "VPN vs Proxy vs Tor: Which One Should You Use?", "VPN、代理、Tor：到底该用哪个"),
    (5, "how-vpn-encryption-works", 1, "How Does VPN Encryption Work? A Simple Technical Explanation", "VPN 加密是怎么工作的？通俗技术讲解"),
    (6, "what-is-an-ip-address", 1, "What Is an IP Address and Why Does It Matter for Privacy?", "IP 地址是什么？为什么它关乎你的隐私"),
    (7, "does-vpn-hide-browsing-history", 1, "Does a VPN Hide Your Browsing History? What You Need to Know", "VPN 能隐藏浏览记录吗？你需要知道的真相"),
    (8, "can-isp-see-vpn-traffic", 1, "Can Your Internet Provider See Your Activity When Using a VPN?", "用了 VPN，运营商还能看到你在做什么吗"),
    (9, "what-is-no-logs-vpn", 1, "What Is a No-Logs VPN Policy? How to Evaluate Privacy Claims", "什么是无日志 VPN？如何辨别隐私承诺的真假"),
    (10, "vpn-kill-switch-explained", 1, "What Is a VPN Kill Switch and Why Do You Need One?", "VPN Kill Switch 是什么？为什么你需要它"),
    (11, "what-is-split-tunneling", 1, "What Is Split Tunneling and How Does It Work?", "分流隧道是什么？它是怎么工作的"),
    (12, "vpn-protocols-compared", 1, "WireGuard vs OpenVPN vs IKEv2: Which VPN Protocol Is Best?", "WireGuard、OpenVPN、IKEv2：哪个 VPN 协议最好"),
    (13, "does-vpn-slow-internet", 1, "Does a VPN Slow Down Your Internet Connection?", "VPN 会拖慢网速吗"),
    (14, "improve-vpn-speed", 1, "How to Improve VPN Connection Speed and Stability", "如何提升 VPN 连接速度与稳定性"),
    (15, "public-wifi-security-vpn", 1, "Public Wi-Fi Security: Why Should You Use a VPN?", "公共 Wi-Fi 安全：为什么应该开 VPN"),
    (16, "what-is-a-dns-leak", 1, "VPN Knowledge Scan: What Is a UDP DNS Leak?", "VPN 知识扫描贴：什么是 UDP DNS 泄漏（DNS Leak）"),
    (17, "webrtc-leak-explained", 1, "VPN Knowledge Scan: What Is a WebRTC Leak?", "VPN 知识扫描贴：什么是 WebRTC 泄漏"),
    (18, "how-to-test-vpn", 1, "How to Check Whether Your VPN Is Actually Working", "怎么检查你的 VPN 是不是真的在工作"),
    (19, "vpn-privacy-myths", 1, "VPN Privacy Myths: 10 Common Misconceptions Explained", "VPN 隐私十大误区，逐一击破"),
    (20, "how-to-choose-a-vpn", 1, "How to Choose a VPN for Everyday Internet Use", "日常使用怎么选 VPN"),
    (21, "what-is-a-proxy-client", 2, "What Is a Proxy Client? A Complete Guide for Beginners", "代理客户端是什么？新手完全指南"),
    (22, "what-is-socks5-proxy", 2, "What Is a SOCKS5 Proxy and How Does It Work?", "SOCKS5 代理是什么？它是怎么工作的"),
    (23, "http-proxy-vs-socks5", 2, "HTTP Proxy vs SOCKS5 Proxy: Key Differences Explained", "HTTP 代理 vs SOCKS5：核心区别讲清楚"),
    (24, "what-is-transparent-proxy", 2, "What Is a Transparent Proxy and When Is It Used?", "透明代理是什么？什么时候会用到它"),
    (25, "multi-protocol-proxy-client", 2, "What Is a Multi-Protocol Proxy Client?", "什么是多协议代理客户端"),
    (26, "what-is-sing-box", 2, "What Is sing-box? A Complete Guide to the Universal Proxy Platform", "sing-box 是什么？通用代理平台完全指南"),
    (27, "sing-box-configuration-guide", 2, "sing-box Configuration Explained: A Beginner's Guide", "sing-box 配置详解：新手入门指南"),
    (28, "sing-box-vs-clash-2027", 2, "sing-box vs Clash: Which Proxy Platform Should You Choose?", "sing-box vs Clash：代理平台怎么选"),
    (29, "vless-vs-vmess", 2, "What Are VLESS and VMess? Understanding the Differences", "VLESS 和 VMess 是什么？区别在哪"),
    (30, "shadowsocks-vs-socks5", 2, "Shadowsocks vs SOCKS5: How Are They Different?", "Shadowsocks vs SOCKS5：区别是什么"),
    (31, "sing-box-inbounds-outbounds", 2, "What Are Proxy Inbounds and Outbounds in sing-box?", "sing-box 的入站和出站是什么"),
    (32, "what-is-proxy-subscription", 2, "What Is a Proxy Subscription and How Does It Work?", "代理订阅是什么？它是怎么工作的"),
    (33, "what-is-a-proxy-node", 2, "What Is a Proxy Node? Understanding Servers and Connections", "代理节点是什么？看懂服务器与连接"),
    (34, "what-is-proxy-server-group", 2, "What Is a Proxy Server Group and How Does It Work?", "代理服务器组是什么？它是怎么工作的"),
    (35, "what-is-proxy-chaining", 2, "What Is a Proxy Chain? How Multi-Hop Proxy Connections Work", "代理链是什么？多跳连接是怎么工作的"),
    (36, "what-is-tun-mode", 2, "What Is a TUN Mode Proxy and How Does It Work?", "TUN 模式代理是什么？它是怎么工作的"),
    (37, "what-is-tun-interface", 2, "What Is a TUN Interface in Network Applications?", "网络应用里的 TUN 接口是什么"),
    (38, "dns-hijacking-explained", 2, "What Is DNS Hijacking and How Can Proxy Clients Handle DNS?", "DNS 劫持是什么？代理客户端如何处理 DNS"),
    (39, "what-is-fake-ip-dns", 2, "What Is Fake-IP DNS Mode and How Does It Work?", "Fake-IP 模式是什么？它是怎么工作的"),
    (40, "encrypted-dns-doh-vs-dot", 2, "What Is Encrypted DNS? DoH vs DoT Explained", "加密 DNS 是什么？DoH 和 DoT 的区别"),
    (41, "what-is-trojan-proxy", 2, "What Is Trojan Proxy Protocol and How Does It Work?", "Trojan 代理协议是什么？它是怎么工作的"),
    (42, "hysteria2-vs-tuic", 2, "Hysteria2 vs TUIC: Comparing Modern Proxy Protocols", "Hysteria2 vs TUIC：现代代理协议对比"),
    (43, "what-is-quic-protocol", 2, "What Is QUIC and Why Is It Important for Modern Networks?", "QUIC 是什么？为什么它对现代网络很重要"),
    (44, "what-is-vless-reality", 2, "What Is Reality Protocol in VLESS? A Technical Introduction", "VLESS 的 Reality 是什么？技术入门"),
    (45, "choose-proxy-protocol", 2, "How to Choose the Right Proxy Protocol for Your Network", "怎么为你的网络选对代理协议"),
    (46, "what-is-rule-based-routing", 3, "What Is Rule-Based Routing? A Practical Guide", "规则路由是什么？实用指南"),
    (47, "what-is-split-routing", 3, "What Is Split Routing and How Does It Work?", "分流路由是什么？它是怎么工作的"),
    (48, "domain-based-routing", 3, "How to Route Network Traffic Based on Domain Names", "如何按域名分流网络流量"),
    (49, "ip-based-routing", 3, "How IP-Based Routing Works: A Practical Guide", "按 IP 分流是怎么工作的：实用指南"),
    (50, "what-is-policy-based-routing", 3, "What Is Policy-Based Routing (PBR)?", "策略路由（PBR）是什么"),
    (51, "what-is-dns-routing", 3, "What Is DNS Routing and Why Does It Matter?", "DNS 路由是什么？为什么它很重要"),
    (52, "what-is-geoip-routing", 3, "What Is GeoIP Routing and How Does It Work?", "GeoIP 路由是什么？它是怎么工作的"),
    (53, "what-is-traffic-sniffing", 3, "What Is Traffic Sniffing in Proxy Clients?", "代理客户端的流量嗅探是什么"),
    (54, "what-is-mesh-network", 3, "What Is a Mesh Network? A Practical Introduction", "Mesh 组网是什么？实用入门"),
    (55, "mesh-vpn-vs-traditional-vpn", 3, "Mesh VPN vs Traditional VPN: Architecture and Use Cases", "Mesh VPN vs 传统 VPN：架构与适用场景"),
    (56, "what-is-failover-routing", 3, "What Is Failover Routing and How Does It Improve Reliability?", "故障转移路由是什么？它如何提升可靠性"),
    (57, "proxy-load-balancing", 3, "What Is Load Balancing in Proxy Networks?", "代理网络中的负载均衡是什么"),
    (58, "automatic-proxy-selection", 3, "How Does Automatic Proxy Server Selection Work?", "自动选择代理节点是怎么工作的"),
    (59, "what-is-network-latency", 3, "What Is Network Latency and How Can You Reduce It?", "网络延迟是什么？怎么降低它"),
    (60, "jitter-vs-latency-vs-packet-loss", 3, "Jitter vs Latency vs Packet Loss: What's the Difference?", "抖动、延迟、丢包：三者有什么区别"),
    (61, "proxy-traffic-monitoring", 3, "How to Monitor Network Traffic in a Proxy Client", "如何在代理客户端里监控网络流量"),
    (62, "what-is-network-path-tracing", 3, "What Is Network Path Tracing and Why Is It Useful?", "网络路径追踪是什么？有什么用"),
    (63, "what-is-network-tunneling", 3, "What Is a Network Tunnel? Types, Protocols and Use Cases", "网络隧道是什么？类型、协议与用途"),
    (64, "what-is-e2e-encryption", 3, "What Is End-to-End Encryption in Network Communications?", "端到端加密是什么"),
    (65, "multi-node-proxy-architecture", 3, "How to Design a Reliable Multi-Node Proxy Architecture", "如何设计可靠的多节点代理架构"),
    (66, "what-is-a-vps", 4, "What Is a VPS? A Complete Beginner's Guide", "VPS 是什么？新手完全指南"),
    (67, "vps-vs-shared-vs-dedicated", 4, "VPS vs Shared Hosting vs Dedicated Server: What's the Difference?", "VPS、虚拟主机、独立服务器：区别是什么"),
    (68, "linux-vps-vs-windows-vps", 4, "Linux VPS vs Windows VPS: Which Should You Choose?", "Linux VPS vs Windows VPS：怎么选"),
    (69, "how-to-choose-a-vps", 4, "How to Choose a VPS: CPU, RAM, Storage and Bandwidth Explained", "怎么选 VPS：CPU、内存、硬盘、带宽详解"),
    (70, "what-is-a-vps-ip", 4, "What Is a VPS IP Address and Why Does It Matter?", "VPS 的 IP 地址是什么？为什么它很重要"),
    (71, "what-is-residential-ip", 4, "What Is a Residential IP Address? A Complete Guide", "住宅 IP 是什么？完全指南"),
    (72, "residential-vs-datacenter-proxy", 4, "Residential Proxy vs Datacenter Proxy: Key Differences", "住宅代理 vs 机房代理：核心区别"),
    (73, "static-vs-rotating-residential-ip", 4, "Static vs Rotating Residential IPs: Which Is Better?", "静态住宅 IP vs 轮换住宅 IP：哪个更好"),
    (74, "what-is-an-ip-pool", 4, "What Is an IP Pool and How Does It Work?", "IP 池是什么？它是怎么工作的"),
    (75, "dedicated-ip-vs-shared-ip", 4, "Dedicated IP vs Shared IP: Benefits and Differences", "独享 IP vs 共享 IP：好处与区别"),
    (76, "what-is-ip-reputation", 4, "What Is IP Reputation and Why Does It Matter?", "IP 信誉是什么？为什么它很重要"),
    (77, "ip-geolocation-lookup", 4, "How to Check IP Geolocation, ASN and ISP Information", "怎么查 IP 的归属地、ASN 和运营商信息"),
    (78, "what-is-an-asn", 4, "What Is an ASN and How Does It Relate to IP Addresses?", "ASN 是什么？它和 IP 地址什么关系"),
    (79, "vps-network-speed-test", 4, "How to Test VPS Network Speed, Latency and Packet Loss", "怎么测 VPS 的网速、延迟和丢包"),
    (80, "what-is-ip-rotation", 4, "What Is IP Rotation and When Should You Use It?", "IP 轮换是什么？什么时候该用它"),
    (81, "set-up-proxy-client-guide", 5, "How to Set Up a Proxy Client: A Step-by-Step Beginner's Guide", "怎么配置代理客户端：新手分步指南"),
    (82, "import-proxy-subscription", 5, "How to Import and Manage Proxy Subscription Profiles", "怎么导入和管理代理订阅"),
    (83, "multiple-proxy-nodes-one-client", 5, "How to Configure Multiple Proxy Nodes in One Client", "怎么在一个客户端里配置多个代理节点"),
    (84, "sing-box-routing-rules-guide", 5, "How to Build Custom Routing Rules in sing-box", "怎么在 sing-box 里写自定义路由规则"),
    (85, "proxy-dns-configuration", 5, "How to Configure DNS Settings in a Proxy Client", "怎么在代理客户端里配置 DNS"),
    (86, "proxy-keeps-disconnecting-fix", 5, "How to Fix a Proxy Connection That Keeps Disconnecting", "代理老是断连怎么办"),
    (87, "proxy-connected-no-internet", 5, "Proxy Connected but No Internet? How to Troubleshoot It", "代理显示已连接但上不了网？排查指南"),
    (88, "proxy-dns-troubleshooting", 5, "How to Diagnose DNS and Routing Issues in Proxy Clients", "怎么诊断代理客户端的 DNS 和路由问题"),
    (89, "proxy-speed-test-guide", 5, "How to Test Proxy Speed, Latency and Connection Quality", "怎么测代理的速度、延迟和连接质量"),
    (90, "best-proxy-client-2027", 5, "How to Choose the Best Proxy Client for Your Network Needs", "怎么为你的网络选最好的代理客户端"),
]


def schedule(num: int) -> str:
    return (START + datetime.timedelta(days=num - 1)).isoformat() + "Z"


def slug_of(p): return p[1]
def cluster_of(p): return CLUSTERS[p[2]]


# ---------- covers ----------

def wrap_zh(t, width=14):
    out, cur = [], ""
    for ch in t:
        cur += ch
        if len(cur) >= width:
            out.append(cur); cur = ""
    if cur: out.append(cur)
    return out[:4]

def wrap_en(t, width=24):
    lines = textwrap.wrap(t, width=width)
    return lines[:4]

def xesc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def cover_svg(title_lines, badge, num, color, font, footer):
    n = len(title_lines)
    y0 = 300 - (n - 1) * 34
    tspan = "".join(
        f'<text x="600" y="{y0 + i * 78}" font-family="{font}" font-size="56" font-weight="700" '
        f'fill="#f1f5f9" text-anchor="middle">{xesc(l)}</text>' for i, l in enumerate(title_lines)
    )
    return f'''<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#0f172a"/>
  <rect x="60" y="60" width="1080" height="510" rx="24" fill="#1e293b" stroke="#334155" stroke-width="2"/>
  <rect x="450" y="100" width="300" height="46" rx="23" fill="#0f172a" stroke="{color}" stroke-width="1.5"/>
  <text x="600" y="131" font-family="{font}" font-size="21" font-weight="600" fill="{color}" text-anchor="middle">{xesc(badge)} · {num:02d}/90</text>
  {tspan}
  <line x1="480" y1="470" x2="720" y2="470" stroke="{color}" stroke-width="2" opacity="0.5"/>
  <text x="600" y="515" font-family="{font}" font-size="20" fill="#64748b" text-anchor="middle">{footer}</text>
</svg>
'''

def gen_cover(p):
    num, slug = p[0], p[1]
    c = cluster_of(p)
    d = os.path.join(BASE, "public", "blog-images", slug)
    os.makedirs(d, exist_ok=True)
    font_zh = "'Space Grotesk','PingFang SC','Microsoft YaHei',sans-serif"
    font_en = "'Space Grotesk',sans-serif"
    with open(os.path.join(d, "cover.zh.svg"), "w", encoding="utf-8") as f:
        f.write(cover_svg(wrap_zh(p[4]), c["name_zh"], num, c["color"], font_zh, "airlane.cloud"))
    with open(os.path.join(d, "cover.en.svg"), "w", encoding="utf-8") as f:
        f.write(cover_svg(wrap_en(p[3]), c["name_en"], num, c["color"], font_en, "airlane.cloud"))


# ---------- db ----------

def env():
    e = dotenv_values(os.path.join(BASE, ".env"))
    return e["SUPABASE_URL"], e["SUPABASE_SERVICE_ROLE_KEY"]

def req(method, path, key, body=None):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(
        URL + "/rest/v1/blog_posts" + path, data=data, method=method,
        headers={"apikey": key, "Authorization": "Bearer " + key,
                 "Content-Type": "application/json", "Prefer": "return=representation"})
    return urllib.request.urlopen(r)

def first_para(md: str) -> str:
    for blk in md.split("\n\n"):
        b = blk.strip()
        if not b or b.startswith(("#", "!", ">", "|", "-", "*", "<")):
            continue
        t = " ".join(l.strip() for l in b.splitlines())
        import re
        t = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", t)
        t = re.sub(r"[*_`#]+", "", t)
        return t[:200].rsplit(" ", 1)[0] + ("…" if len(t) > 200 else "")
    return ""

def body_path(slug, lang):
    return os.path.join(BASE, f"post_{slug}_{lang}.md")

def insert(p):
    num, slug = p[0], p[1]
    zh_f, en_f = body_path(slug, "zh"), body_path(slug, "en")
    if not (os.path.exists(zh_f) and os.path.exists(en_f)):
        return "skip(no body)"
    c = cluster_of(p)
    row = {
        "slug": slug, "title_zh": p[4], "title_en": p[3],
        "summary_zh": first_para(open(zh_f, encoding="utf-8").read()),
        "summary_en": first_para(open(en_f, encoding="utf-8").read()),
        "body_zh": open(zh_f, encoding="utf-8").read(),
        "body_en": open(en_f, encoding="utf-8").read(),
        "cover_url": f"{CDN}/{slug}/cover.zh.svg",
        "tags": c["tags"], "published": True,
        "published_at": schedule(num), "updated_at": datetime.datetime.now(datetime.timezone.utc).isoformat(),
    }
    r = req("PATCH", f"?slug=eq.{slug}", KEY, row)
    if json.loads(r.read()):
        return "patch"
    r = req("POST", "", KEY, row)
    return "insert " + str(r.status)


# ---------- inline art ----------

ART_FONT_ZH = "'Space Grotesk','PingFang SC','Microsoft YaHei',sans-serif"
ART_FONT_EN = "'Space Grotesk',sans-serif"
ART_CONF = {
    "zh": {"label": "本文速览", "font": ART_FONT_ZH, "wrap": 28,
           "more": lambda n: f"…… 共 {n + 8} 个小节"},
    "en": {"label": "In this guide", "font": ART_FONT_EN, "wrap": 56,
           "more": lambda n: f"… +{n} more sections"},
}

def _trunc(s, w):
    s = re.sub(r"[*_`#]+", "", s).strip()
    return s if len(s) <= w else s[:w].rstrip(" ，,。:：") + "…"

def points_svg(items, label, color, font):
    n = len(items)
    h = 132 + n * 84 + 32
    parts = [f'''<svg width="1200" height="{h}" viewBox="0 0 1200 {h}" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="{h}" rx="24" fill="#1e293b"/>
  <rect x="0" y="0" width="10" height="{h}" fill="{color}"/>
  <text x="60" y="78" font-family="{font}" font-size="38" font-weight="700" fill="#f1f5f9">{xesc(label)}</text>
  <line x1="60" y1="106" x2="1140" y2="106" stroke="#334155" stroke-width="1.5"/>''']
    for i, it in enumerate(items):
        y = 148 + i * 84
        parts.append(f'''
  <circle cx="102" cy="{y}" r="26" fill="none" stroke="{color}" stroke-width="2.5"/>
  <text x="102" y="{y + 9}" font-family="{font}" font-size="25" font-weight="700" fill="{color}" text-anchor="middle">{i + 1:02d}</text>
  <text x="162" y="{y + 11}" font-family="{font}" font-size="30" font-weight="600" fill="#cbd5e1">{xesc(it)}</text>''')
        if i < n - 1:
            parts.append(f'''
  <line x1="162" y1="{y + 42}" x2="1140" y2="{y + 42}" stroke="#334155" stroke-width="1"/>''')
    parts.append("\n</svg>\n")
    return "".join(parts)

def art(p):
    """Generate points.<lang>.svg from the post's H2s and embed it after the intro.
    Idempotent: skips embedding if the file already references the image."""
    num, slug = p[0], p[1]
    c = cluster_of(p)
    d = os.path.join(BASE, "public", "blog-images", slug)
    os.makedirs(d, exist_ok=True)
    out = []
    for lang, cfg in ART_CONF.items():
        fp = body_path(slug, lang)
        if not os.path.exists(fp):
            out.append(f"{lang}:no body"); continue
        md = open(fp, encoding="utf-8").read()
        h2 = re.findall(r"^## +(.+?)\s*$", md, re.M)
        if not h2:
            out.append(f"{lang}:no h2"); continue
        items = [_trunc(h, cfg["wrap"]) for h in h2[:8]]
        if len(h2) > 8:
            items[-1] = cfg["more"](len(h2) - 8)
        fname = f"points.{lang}.svg"
        with open(os.path.join(d, fname), "w", encoding="utf-8") as f:
            f.write(points_svg(items, cfg["label"], c["color"], cfg["font"]))
        if fname not in md:
            url = f"{CDN}/{slug}/{fname}"
            alt = f"{cfg['label']} — {_trunc(p[4] if lang == 'zh' else p[3], 40)}"
            i = md.find("\n## ")
            if i > 0:
                md = md[:i] + f"\n\n![{alt}]({url})\n" + md[i:]
                with open(fp, "w", encoding="utf-8") as f:
                    f.write(md)
        out.append(f"{lang}:ok({len(h2)}h2)")
    return " ".join(out)


# ---------- cli ----------

def selected(args):
    if not args:
        return POSTS
    want = {int(a) for a in args}
    return [p for p in POSTS if p[0] in want]

if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "status"
    args = sys.argv[2:]
    URL, KEY = env() if cmd == "insert" else ("", "")

    if cmd == "status":
        for p in POSTS:
            has = os.path.exists(body_path(p[1], "zh")) and os.path.exists(body_path(p[1], "en"))
            print(f"{p[0]:02d}  {schedule(p[0])[:10]}  c{p[2]}  {'OK ' if has else '---'}  {p[1]}")
    elif cmd == "covers":
        for p in selected(args):
            gen_cover(p)
            print("cover", p[0], p[1])
    elif cmd == "art":
        for p in selected(args):
            print(p[0], p[1], art(p))
    elif cmd == "insert":
        for p in selected(args):
            print(p[0], p[1], insert(p))
    else:
        print(__doc__)
