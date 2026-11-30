# ASN 是什么，它和 IP 地址的关系

ASN（Autonomous System Number，自治系统号）是**互联网路由层的"机构身份证号"**——每个能独立路由 IP 流量的组织（ISP、云厂商、大学、大企业）都有一个 ASN，它宣告自己管哪些 IP 段。查 IP 时 ASN 比"在哪个城市"重要得多——**它直接告诉你这个 IP 属于谁、什么性质**。

---


![本文速览 — ASN 是什么？它和 IP 地址什么关系](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-an-asn/points.zh.svg)

## 互联网是"自治系统的联邦"

互联网不是一张网——是**几万个"自治系统"（AS）互联起来的联邦**：

- **ISP**：电信、联通、Comcast、NTT
- **云厂商**：AWS、Google Cloud、Azure、阿里云
- **CDN**：Cloudflare、Akamai
- **大企业**：Google、Facebook、Netflix（都自己跑骨干网）
- **大学/机构**：MIT、斯坦福
- **IXP**：互联网交换点

每个 AS 在 BGP 路由表里宣告"我管这些 IP 段"——其他 AS 按这个宣告表转发流量。**BGP 是互联网的"电话簿"，ASN 是电话号码**。

## ASN 和 IP 的关系

```
IP 段 104.21.0.0/16
  ↓
在 BGP 中被宣告：
  AS13335 (Cloudflare) 宣告 104.21.0.0/16
  ↓
这个 IP 段就是"Cloudflare 的地盘"
```

**IP 属于某个 ASN = 属于那个组织**——这是"这个 IP 是谁的"最权威的答案。

## 查 IP 时的 ASN 解读

```
ipinfo.io 返回:
"org": "AS13335 Cloudflare, Inc."
```

把 ASN 读出来：

| ASN 字段 | 说明 |
| --- | --- |
| **AS13335** | 自治系统号（唯一标识） |
| **Cloudflare** | 组织名（俗称 ISP/公司名） |
| **Inc.** | 公司后缀 |

**ASN 是"谁宣告这段 IP"的最权威标识**——比城市定位、比 WHOIS 联系人、比域名都更直接。

## 按 ASN 识别 IP 类型

ASN 是最快的 IP 类型识别法：

```
住宅 ISP ASN:
  AS4837  China Unicom       → 联通家庭宽带
  AS4134  China Telecom      → 电信骨干/住宅
  AS7922  Comcast            → 美国住宅
  AS3320  Deutsche Telekom   → 德国住宅

数据中心 ASN:
  AS16509 Amazon AWS         → 云厂商
  AS15169 Google             → 云/搜索
  AS13335 Cloudflare         → CDN
  AS20473 Vultr              → VPS 提供商
  AS63949 Linode             → VPS 提供商
  AS21859 Zenlayer           → IDC

移动 ASN:
  AS9808  China Mobile       → 中国移动
  AS21928 T-Mobile           → 移动运营商

代理/VPN ASN:
  部分服务商有专用 ASN（被标记）
```

**看 ASN 就知道这个 IP"是住宅还是机房"**——比 geoip 数据库的类型标签更原始可靠。

## ASN 的特殊用法

### 1. 识别"假美国 IP"

```
声称"美国住宅 IP"  → 查 ASN 是 AS16509 (Amazon AWS)
                     → 实际是云机房 IP 伪装住宅
声称"美国 DC IP"  → 查 ASN 是 AS7922 (Comcast)
                     → 实际是住宅 IP 装 DC
```

**ASN 是验 IP 身份的第一工具**——很多"住宅 IP"卖家其实混了 DC IP 进去，ASN 查出来一目了然。

### 2. 代理节点质量判断

```
节点 ASN = AS20473 (Vultr) → 靠谱 VPS 商，正常
节点 ASN = 无名 IDC      → 可能是低端超售机房
节点 ASN = AS13335 (Cloudflare) → 经 CDN 中转（不是直连）
```

### 3. BGP 路径分析

```
traceroute 显示经过 AS4837 → AS3356 → AS13335
（联通 → Level3 → Cloudflare）
→ 知道流量怎么走、哪段是瓶颈
```

## ASN 数据库的维护

ASN 分配由 **RIR（区域互联网注册局）** 管理：

- **ARIN**：北美
- **RIPE NCC**：欧洲/中东
- **APNIC**：亚太
- **LACNIC**：拉美
- **AfriNIC**：非洲

新 ASN 分配、IP 段归属变更都会更新——GeoIP 库按时更新才能跟上。

## ASN 和代理的关系

| 场景 | ASN 告诉你什么 |
| --- | --- |
| 买 VPS | IP 是住宅段还是 DC 段——决定用途 |
| 选代理节点 | 节点背后的服务商类型——判断质量 |
| 住宅 IP 购买 | 卖家号称"住宅" → 查 ASN 验证 |
| 反爬对抗 | 目标可能按 ASN 封段——DC ASN 全军覆没 |
| 解锁流媒体 | 流媒体按 ASN 区分 DC/住宅——住宅 ASN 能过 |

**在代理/隐私/爬虫领域，ASN 是"IP 的户籍"**——户籍不对，做什么都受限。

## AirLane 里的 ASN 信息

[AirLane](/en/download) 的节点详情显示 ASN 元数据：

- 节点 IP 的 ASN（如 `AS20473 Vultr`）
- ASN 类型标签（住宅/DC/移动）
- 池级 ASN 分布——能看出"这个池是不是混了 DC IP"

对自建节点，AirLane 会显示 VPS 的 ASN——验证商家承诺的"美国住宅机房"是不是真的。

相关阅读：[IP 地理查询](/blog/ip-geolocation-lookup) · [住宅 IP](/blog/what-is-residential-ip) · [IP 信誉](/blog/what-is-ip-reputation)
