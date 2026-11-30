# IP 分流的工作原理：实用指南

IP 分流是**按目标 IP/网段决定路由**的分流方式——`8.8.8.0/24` 走代理、`192.168.0.0/16` 直连、`geoip-cn` 直连。比域名分流粗，但它是**不依赖 DNS 的兜底层**——裸 IP 应用、DNS 失败、域名规则未命中时，全靠 IP 规则接住。

---


![本文速览 — 按 IP 分流是怎么工作的：实用指南](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/ip-based-routing/points.zh.svg)

## IP 分流的定位：域名分流的补充层

理想分流应该按域名——但现实里有两类流量**天然没有域名**：

- **裸 IP 应用**：游戏、P2P、IoT 设备、直接连 IP 的工具——DNS 这一步被跳过
- **域名规则未命中**：域名分流配了 `google.com → proxy`，但应用连的是 Google 一个没收录在规则集的 IP

IP 分流就是**接住这两类流量的兜底网**——域名规则管不到的，IP 规则兜底。

## IP 匹配的语法

```
ip-cidr 8.8.8.0/24        → 单个网段
ip-cidr 192.168.0.0/16    → 私有网段（必直连）
geoip cn                  → IP 归属地数据库（按国家/ASN 分）
geoip private             → 保留/私有地址
```

和域名匹配并列使用——规则引擎先看域名命中没有，没命中再看 IP。

## 必须直连的 IP 段

无论怎么配代理，这些 IP 必须直连——否则轻则断网重则出问题：

```
geoip private / ip-cidr:
  10.0.0.0/8          → 内网 A 类
  172.16.0.0/12       → 内网 B 类
  192.168.0.0/16      → 内网 C 类
  127.0.0.0/8         → 回环
  169.254.0.0/16      → link-local
  224.0.0.0/4         → 组播
```

**私有网段 + 回环 + 组播是 IP 规则栈的"固定头部"**——永远放在最前面直连。

## GeoIP 分流：IP 分流的王牌

`geoip` 不是单条规则，是**IP→归属地数据库**（MaxMind 风格的 GeoLite/社区维护版）：

```
geoip cn    → direct      # 国内 IP 直连
geoip us    → 美国组       # 美国流量走美国节点
geoip jp    → 日本组
geoip !cn   → 自动组       # 非中国流量兜底代理（倒过来用）
```

**`geoip cn → direct` 是最经典的国内用户规则**——一条规则覆盖"国内流量直连"的 80% 需求，域名规则只需处理"国外域名"。

## IP 分流 vs 域名分流

| | IP 分流 | 域名分流 |
| --- | --- | --- |
| 粒度 | 粗（网段级） | 细（域名级） |
| 依赖 DNS | ❌ 不需要 | ✅ Fake-IP/sniffing |
| 覆盖裸 IP 应用 | ✅ | ❌ |
| CDN 适用 | ⚠️ 一个 IP 多域名时会误伤 | ✅ |
| 规则规模 | 大（geoip 数万条） | 小（常用域名有限） |
| 兜底能力 | ✅ 接住所有流量 | ❌ 管不到无域名流量 |

正确用法是**两层叠加**：

```
1. 域名规则（精细分流：google.com → 代理、baidu.com → 直连）
2. IP 规则（兜底分流：geoip-cn → direct、私有段 → direct、其他 → 自动组）
```

## IP 分流的边界问题

- **CDN 同 IP 多域名**：`104.x.x.x` 既服务 google.com 也服务 example.com——按 IP 分流会把不想代理的域名也代理走（或反之）——域名分流优先就是因为这个
- **GeoIP 库准确度**：IP 归属会变，库要定期更新——旧库可能把已易手的 IP 段判错国家
- **性能**：数万条 CIDR 匹配每条连接——sing-box 用预编译树 + SRS 二进制解决

## 典型 IP 规则栈（国内用户）

```
1. geoip private / 回环 / 组播  → direct
2. 公司内网 IP 段              → direct
3. geoip cn                   → direct
4. geoip us / jp / 流媒体区     → 对应组
5. 兜底                        → 自动组（urltest）
```

## AirLane 里的 IP 分流

[AirLane](/download) 策略树的"IP 节点"对应这套：

- 条件选"IP 网段"或"GeoIP"→ 直接拖 `cn`/`private`/`us` 这种地理标签
- 私有段/回环规则**预置为不可删的默认项**——避免用户误删导致断网
- GeoIP 库自动更新（内置 SRS 订阅）
- 决策追踪会显示"这条连接按哪个 IP 段/GeoIP 匹配的"——误分流排查直接看

IP 分流是分流的"地基"——域名规则做精修，IP 规则做兜底。两层配合，分流才算完整。

相关阅读：[规则路由](/blog/what-is-rule-based-routing) · [域名分流](/blog/domain-based-routing) · [GeoIP 路由](/blog/what-is-geoip-routing)
