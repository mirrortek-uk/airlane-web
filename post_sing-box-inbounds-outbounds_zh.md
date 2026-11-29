# sing-box 的入站和出站是什么

sing-box 的管道模型就三段：**inbound（流量从哪进）→ route（怎么分）→ outbound（往哪发）**。入站是"接入口"，出站是"目的地"——所有配置都是围绕这两个端点做排列组合。

![sing-box Inbounds & Outbounds](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/sing-box-inbounds-outbounds/cover.zh.svg)

---

## inbound：流量入口

"流量怎么进入 sing-box"的几种方式：

| 类型 | 场景 |
| --- | --- |
| `tun` | 虚拟网卡接管整机流量——最干净的接管方式，应用无感知 |
| `mixed` | 同时开 SOCKS5 + HTTP 端口，应用自选协议接入 |
| `socks` | 仅 SOCKS5 入口（`127.0.0.1:1080` 经典端口） |
| `http` | 仅 HTTP 代理入口 |
| `redirect`/`tproxy` | Linux 透明代理，路由器/网关场景 |

日常客户端场景：**TUN 接全局 + mixed 给应用自选**，两个 inbound 同时存在。

## outbound：流量出口

"流量最终往哪去"的几种可能：

| 类型 | 场景 |
| --- | --- |
| `vless`/`vmess`/`trojan`/`shadowsocks`/`hysteria2`/`tuic`/`wireguard` | 节点出站——38+ 协议 |
| `direct` | 直连（不走代理） |
| `block` | 黑洞（广告/恶意域名屏蔽） |
| `dns` | DNS 查询模块 |
| `selector` | 手动选择器（GUI 上的下拉菜单就是它） |
| `urltest` | 自动测速选最快节点 |

## 入站出站的配对逻辑

```
[应用流量] → inbound(tun)
   ├─ route: openai.com → outbound(vless-us)
   ├─ route: netflix.com → outbound(hysteria2-de)
   ├─ route: cn geoip → outbound(direct)
   └─ route: ads.com → outbound(block)
```

**inbound 决定"谁能进来"，route 决定"往哪走"，outbound 决定"怎么出去"**。三者解耦——同一个 TUN 入口可以把不同流量分发到几十个不同出站。

## 常见出站组合

- **节点池 + urltest**：`urltest` 出站里放多个节点，自动选延迟最低的
- **selector + 手动节点**：GUI 上"节点选择"下拉菜单 = `selector` 出站
- **fallback**：首节点挂了自动切下一个
- **direct/block**：分流规则的兜底

## GUI 化后的样子

这套 in/out 模型对应到 [AirLane](/download) 的产品层：

- `tun`/`mixed` 入站 → "接管模式"设置
- 节点出站 → 节点列表 + 出口池
- `route.rules` → **策略树**——把 JSON 规则变成可视化条件分支
- `urltest`/`selector`/`block` → 出口池策略（延迟感知/健康感知/手动）

也就是说 AirLane 的策略树本质就是 sing-box 的 route 规则的可视化——你拖的是图，底层生成的是 JSON。

相关阅读：[sing-box 是什么](/blog/what-is-sing-box) · [sing-box 配置](/blog/sing-box-configuration-guide) · [TUN 模式](/blog/what-is-tun-mode)
