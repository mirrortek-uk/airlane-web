# GeoIP 路由是什么，怎么工作

GeoIP 路由是**按目标 IP 的地理归属分流**——`geoip-cn → direct` 表示"中国 IP 直连"、`geoip-us → 美国组` 表示"美国流量走美国节点"。它是 IP 分流的王牌形态——一条规则覆盖整个国家的流量，不用枚举 IP 段。

---


![本文速览 — GeoIP 路由是什么？它是怎么工作的](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-geoip-routing/points.zh.svg)

## GeoIP 是什么

IP 地址不是随机分的——**IANA/RIR 把地址块分配给各国家和地区**，有规律可查。GeoIP 数据库就是把"IP 段 → 归属地"的对应关系做成了可查库：

- **国家码**（`cn`、`us`、`jp`……）——最常用粒度
- **ASN**（自治系统号）——运营商级粒度
- **私有/保留**（`private`）——特殊类别

主流 GeoIP 源：MaxMind GeoLite2、v2ray 社区维护的 `geoip.dat`（专为代理场景优化的精简版）。

## GeoIP 路由的典型用法

```
geoip private → direct      # 私有/回环地址
geoip cn      → direct      # 中国大陆 IP 直连
geoip us      → 美国组
geoip jp      → 日本组
geoip !cn     → 自动组       # 反向：非中国 IP 全代理
```

**`geoip cn → direct` 是国内用户规则栈的绝对主力**——一条规则处理"国内流量不走代理"的绝大部分。

## GeoIP vs 域名分流 vs 手动 IP 段

| | GeoIP | 域名分流 | 手写 IP 段 |
| --- | --- | --- | --- |
| 粒度 | 国家/ASN 级 | 域名级 | 网段级 |
| 维护 | 库自动更新 | 规则集自动更新 | 手动维护 |
| 覆盖 | 按归属地全量 | 按列表 | 按写的范围 |
| 典型用途 | "国内直连"这类大分流 | 精准控制 | 特殊网段 |

GeoIP 解决**"按国家粗分"**的问题——域名分流解决"按服务细分"的问题，两者配合。

## GeoIP 数据的准确度问题

IP 归属不是静态的：

- **IP 段易手**：运营商把 IP 块卖给别国——旧库判错国
- **Anycast IP**：`1.1.1.1`、`8.8.8.8` 这类全球任播地址，"归属国"概念模糊——各库标法不一
- **CDN 边缘**：Cloudflare 的 IP 标哪国？有的库标美、有的按实际接入点

**GeoIP 数据是"大概率对"而非"绝对正确"**——所以 GeoIP 规则后面总要留人工修正空间：

```
geoip cn → direct
domain-suffix <我知道在国外但被标成 cn 的域名> → 代理   # 人工补丁
```

## 反 GeoIP：!cn 的用法

`geoip !cn` 表示"不属于中国的 IP"——反向匹配让规则从"枚举要代理的国家"变成"只排除一个"：

```
geoip cn   → direct    # 中国 IP 直连
geoip !cn  → 自动组    # 其余全走代理（兜底）
```

这两条就能构成**国内用户的最小可用分流**——比列"美国走代理、日本走代理、欧洲走代理……"简洁得多。

## GeoIP 数据库的实现

代理客户端里的 GeoIP 通常有两种形态：

| 形态 | 来源 | 特点 |
| --- | --- | --- |
| **`.dat` 文件** | v2ray/社区打包 | 体积大（几 MB），覆盖全 |
| **SRS 规则集** | sing-box 生态 | 二进制、按需加载、可远程更新 |

sing-box 推荐后者——`geoip-cn` 是个可订阅的 SRS 文件，远程自动更新，本地不用管。

## GeoIP 的高级组合

```
geoip cn + domain-suffix openai.com → 美国组
# "虽然 openai.com 的 IP 可能是 GeoIP 标的某地，但按域名强制走美国"

geoip us + geosite netflix → 解锁组
# "美国IP + 是流媒体 → 解锁出口"
```

**GeoIP 和域名规则可以 AND 组合**——sing-box 规则支持多条件同时满足，GeoIP 作为"地域过滤器"嵌进更精细的规则里。

## AirLane 里的 GeoIP

[AirLane](/download) 的 GeoIP 是策略树的一等公民：

- 条件节点选"地理位置"→ 下拉选国家/ASN/私有
- `geoip cn → direct` 是默认规则栈的一部分——不用手动配
- GeoIP 库内置 SRS 订阅自动更新
- 决策追踪显示"这条连接被哪个 GeoIP 规则命中"——误判可查

GeoIP 是"用最少的规则做最大的分流"——它解决的是 80% 的粗分流需求，剩下的给域名规则精修。

相关阅读：[IP 分流](/blog/ip-based-routing) · [规则路由](/blog/what-is-rule-based-routing) · [域名分流](/blog/domain-based-routing)
