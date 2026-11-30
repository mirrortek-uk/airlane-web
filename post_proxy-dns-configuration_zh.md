# 怎么在代理客户端里配置 DNS

代理客户端的 DNS 配置决定"每个域名去哪解析"——配错了要么被污染、要么被泄漏、要么解析到次优 CDN。现代客户端（sing-box/AirLane）的 DNS 模块有四个要素：**接管、解析器、路由、Fake-IP**，按这套配就稳了。

---


![本文速览 — 怎么在代理客户端里配置 DNS](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/proxy-dns-configuration/points.zh.svg)

## DNS 配置的四个要素

| 要素 | 作用 | 推荐值 |
| --- | --- | --- |
| **接管** | 谁处理 DNS 查询 | TUN 模式下客户端接管 53 |
| **解析器** | 用哪些 DNS 服务 | 国内 DoH + 远端解析 |
| **路由** | 哪个域名找谁 | 国内直连、国外远端 |
| **Fake-IP** | 假 IP 触发域名分流 | 默认开 |

## sing-box 的 DNS 配置结构

```json
{
  "dns": {
    "servers": [
      {"tag": "local",  "address": "223.5.5.5"},
      {"tag": "remote", "address": "https://1.1.1.1/dns-query", "detour": "proxy"},
      {"tag": "block",  "address": "rcode://refused"}
    ],
    "rules": [
      {"geosite": "ads",   "server": "block"},
      {"geosite": "cn",    "server": "local"},
      {"geosite": "google","server": "remote"},
      {"geosite": "openai","server": "remote"}
    ],
    "final": "local",
    "strategy": "prefer_ipv4",
    "fakeip": {
      "enabled": true,
      "inet4_range": "198.18.0.0/16"
    }
  }
}
```

## servers：定义"能用的解析器"

| tag | 地址 | 用途 |
| --- | --- | --- |
| `local` | `223.5.5.5` / `119.29.29.29` | 国内 DoH——直连、快、不污染 |
| `remote` | `https://1.1.1.1/dns-query` | Cloudflare DoH——**必须配 `detour: proxy` 走代理**（1.1.1.1 国内不通） |
| `block` | `rcode://refused` | 广告/追踪域名黑洞 |

**关键**：`remote` 必须指定 `detour`（经哪个出站走）——不然 Cloudflare 的 DoH 在国内直连不可达。

## rules：DNS 分流规则

**格式和路由规则同构**——只是作用对象是"DNS 查询"不是"流量"：

```json
{"geosite": "ads",     "server": "block"},   // 广告域名黑洞
{"geosite": "cn",      "server": "local"},   // 国内域名走本地 DNS
{"geosite": "google",  "server": "remote"},  // Google 走远端
{"geosite": "openai",  "server": "remote"}   // AI 走远端
```

**三段式骨架**：广告黑洞、国内本地、国外远端——90% 用户这就够了。

## Fake-IP：默认开启

```json
"fakeip": {
  "enabled": true,
  "inet4_range": "198.18.0.0/16",
  "filter": [
    "*.stun.*.*",
    "*.ntp.org.cn",
    "time.*.com"
  ]
}
```

- `inet4_range`：假 IP 分配的段（`198.18/16` 是约定俗成）
- `filter`：**哪些域名不用假 IP**（要真 IP 的场景：STUN/NTP/部分微软服务）

## 各场景的推荐配置

### 国内用户（标准）

```json
{
  "servers": [
    {"tag":"local","address":"223.5.5.5"},
    {"tag":"remote","address":"https://1.1.1.1/dns-query","detour":"proxy"},
    {"tag":"block","address":"rcode://refused"}
  ],
  "rules":[
    {"geosite":"ads","server":"block"},
    {"geosite":"cn","server":"local"},
    {"geosite":"category-games@cn","server":"local"}
  ],
  "final":"remote",
  "fakeip":{"enabled":true}
}
```

国外域名默认走 remote（节点侧解析最准），国内走 local。

### 隐私极致

```json
{
  "servers": [
    {"tag":"remote","address":"https://1.1.1.1/dns-query","detour":"proxy"}
  ],
  "final":"remote",
  "strategy":"prefer_ipv4"
}
```

全部走加密远端——本地 ISP 连 DNS 查询都看不到（但要接受国内域名解析慢）。

### 游戏优化

```json
{
  "servers":[
    {"tag":"local","address":"223.5.5.5"},
    {"tag":"remote","address":"https://1.1.1.1/dns-query","detour":"proxy"}
  ],
  "rules":[
    {"geosite":"category-games@cn","server":"local"},
    {"geosite":"cn","server":"local"}
  ],
  "fakeip":{
    "enabled":true,
    "filter":["*.stun.*.*","*.blz.edu.cn"]
  }
}
```

游戏域名全走真解析（`filter` 里加 STUN/游戏服务域名）——fakeip 不能给游戏用。

## 常见坑

| 坑 | 症状 | 解法 |
| --- | --- | --- |
| remote 没配 detour | Cloudflare DoH 全失败 | `detour:"proxy"` 或指定节点 |
| 国内域名走 remote | 解析慢/错 CDN | rules 里 `geosite-cn → local` 要在前 |
| fakeip 配游戏 | 连不上服务器 | filter 加游戏/STUN 域名 |
| DNS 服务器地址写错 | 全查询失败 | 测试 `dig @223.5.5.5 baidu.com` |
| fakeip 网段冲突 | 和某些内网重叠 | 改 `inet4_range`（198.18/15 内的其他段） |

## 验证 DNS 配置生效

```
# 假 IP 应答（说明 fakeip 工作）
dig google.com → 应返回 198.18.x.x

# 国内域名走本地
dig baidu.com  → 应返回真实百度 IP（而不是 198.18.x.x 或被污染）

# 分流验证（看 DNS 决策追踪）
客户端里看 "google.com → remote"、"baidu.com → local"
```

## AirLane 的 DNS 配置

[AirLane](/download) 把这套做成"预设 + 高级"两层：

- **默认开**：TUN 接管 + Fake-IP + 三段式 DNS 路由——开箱即用
- **预设可选**：标准/隐私极致/游戏——一键切换
- **DNS 决策追踪**：每个域名显示"走了哪个解析器"——排错不用猜
- **自定义**：高级用户能改 `inet4_range`、加自定义 filter

你不需要写 JSON——默认就已经是"安全且合理"的配置，需要时再调。

相关阅读：[DNS 劫持](/blog/dns-hijacking-explained) · [Fake-IP](/blog/what-is-fake-ip-dns) · [DNS 路由](/blog/what-is-dns-routing)
