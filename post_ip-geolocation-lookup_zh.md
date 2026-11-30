# 怎么查 IP 的地理位置、ASN 和 ISP 信息

IP 地理查询就是拿一个 IP 反查"它在哪、属于谁、是什么类型"——国家、城市、ASN、ISP、是否数据中心/住宅。买 VPS、选代理节点、验证出口位置都靠这一步——**一个说自己是"美国节点"实际 ASN 在欧洲的 IP 能坑你一整天**。

---


![本文速览 — 怎么查 IP 的归属地、ASN 和运营商信息](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/ip-geolocation-lookup/points.zh.svg)

## 查 IP 能拿到什么信息

```
输入: 104.21.x.x

输出:
  国家:     美国
  地区:     加利福尼亚州
  城市:     旧金山
  坐标:     37.7749, -122.4194
  时区:     America/Los_Angeles
  ASN:      AS13335 Cloudflare
  ISP:      Cloudflare, Inc.
  类型:     数据中心 / CDN
  邮编:     94103
  PTR:      可能无（Cloudflare 常没 PTR）
```

**ASN + ISP + 类型三个字段比"在哪个城市"重要得多**——它告诉你这个 IP"是谁的、什么性质"。

## 免费查询工具

| 工具 | 特点 | 用法 |
| --- | --- | --- |
| **ipinfo.io** | 最推荐——ASN/类型/定位全 | `ipinfo.io/104.21.1.1` 或 API |
| **ip-api.com** | 免费额度大，API 友好 | `ip-api.com/json/<ip>` |
| **iplocation.net** | 聚合多库 | 网页查 |
| **db-ip.com** | 准确度高 | 网页/API |
| **whois** | 官方注册信息 | `whois <ip>` 命令行 |
| **ip2location** | 商业级 | 付费但全 |

**日常用 ipinfo.io 一站式**——免费 API 足够个人用，信息也最准。

## 查询 API 用法

```
# 命令行
curl ipinfo.io/104.21.1.1
curl ip-api.com/json/104.21.1.1

# 输出（ipinfo.io）
{
  "ip": "104.21.1.1",
  "city": "San Francisco",
  "region": "California",
  "country": "US",
  "loc": "37.7749,-122.4194",
  "org": "AS13335 Cloudflare, Inc.",   ← ASN + ISP 一起
  "postal": "94103",
  "timezone": "America/Los_Angeles"
}
```

程序化查询用 `ip-api.com`（免费额度大）或 `ipinfo.io`（准确度高）。

## 怎么解读查询结果

### ASN：识别"谁的 IP"

```
AS13335 Cloudflare   → 这是 Cloudflare 的 IP（CDN/数据中心）
AS7922  Comcast      → 美国住宅宽带
AS4837  China Unicom → 中国联通（住宅/骨干）
AS16509 Amazon       → AWS（数据中心）
AS4134  China Telecom → 中国电信骨干/住宅
```

**ASN 一眼区分"住宅段还是数据中心段"**——这是比"在哪个城市"更关键的维度。

### ISP 和 ASN 的区别

- **ASN**：路由层的身份（谁宣告这段 IP）
- **ISP**：商业层的身份（谁把这 IP 卖给终端用户）
- 常常同体（Cloudflare 既是 ASN 也是 ISP），但有时不同（住宅 ISP 用上游骨干 ASN）

### 类型标签的坑

IP 数据库的类型标签（datacenter/residential/mobile）是**数据库的判断，不是绝对真理**——新 IP 段可能标错，小型提供商可能漏标。**重要场景多库对比**。

## 代理场景的用途

### 1. 买 VPS 验货

```
买"美国洛杉矶 VPS" → 拿到 IP 查一下：
  如果 ASN 显示 AS12345 ABC-Hosting 但 IP 归属显示"香港" → 商家谎报位置
  如果类型标"数据中心"是正常，标"住宅"反而可疑（谁给你住宅 VPS？）
```

### 2. 验证代理节点出口

```
节点说"我是美国节点" → 用节点发请求 → 查你的出口 IP →
  查出来在"荷兰数据中心" → 节点实际不在美国
```

**不信任提供商标签——自己查出口 IP**。

### 3. 判断"是否会被封"

```
数据中心 IP + 用于注册 → 大概率被风控
住宅 IP + 用于注册 → 通过率高
```

类型标签直接预测"这个 IP 过不过得了反爬/风控"。

### 4. traceroute 对照

```
traceroute 显示路径先到"香港"再到"美国"
→ 节点实际是香港中转的美国出口——不是直连美国
→ 延迟和路径都对得上
```

## 常见误区

- **"位置精确到城市"**：GeoIP 的城市级精度其实很不准——只能信国家/区域级
- **"ASN 美国 = 人在美国"**：美国公司 ASN 在全球都有 IP——AS16509 亚马逊的 IP 在美国标 AS 但实际机器可能在东京
- **"查一次就够"**：IP 归属会变——同一个 IP 上周是住宅这周可能被转卖

## AirLane 里的 IP 信息集成

[AirLane](/download) 的节点详情直接显示 IP 元数据：

- 节点 IP 的地理归属（旗标 + 城市）
- ASN 名称和 ISP
- 类型标签（数据中心/住宅）
- 出口 IP 实时验证——客户端实际出口和配置比对

不用开 `ipinfo.io` 手动查——每个节点的"身份"在 UI 里一目了然。

相关阅读：[什么是 ASN](/blog/what-is-an-asn) · [IP 信誉](/blog/what-is-ip-reputation) · [怎么测 VPS 速度](/blog/vps-network-speed-test)
