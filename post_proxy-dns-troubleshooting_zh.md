# 代理客户端的 DNS 和路由问题怎么诊断

DNS 和路由问题是代理客户端最隐形的故障源——表面症状是"慢"或"部分网站打不开"，实际是 DNS 分流错或路由规则误配。这篇给一个系统的排查法：**先看 DNS，再看路由，再看规则**。

---


![本文速览 — 怎么诊断代理客户端的 DNS 和路由问题](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/proxy-dns-troubleshooting/points.zh.svg)

## 症状分类

| 症状 | 大概率层 |
| --- | --- |
| 网站打不开但 IP 能 ping 通 | DNS |
| 国内网站慢 | DNS 解析错（国内域名走远端） |
| 国外网站慢/错 CDN | DNS 解析错（国外域名走本地） |
| 某网站打不开但 IP 通 | DNS 污染/劫持/分流错 |
| 该走代理的没走 | 路由规则 |
| 该直连的走了代理 | 路由规则 |
| 全都没网 | DNS + 路由都可能 |

## 第一步：确认是 DNS 问题还是路由问题

```
# 测试 1：IP 直连通不通
ping 8.8.8.8           # 通 = 物理链路 OK
ping 142.250.x.x       # Google 真实 IP，通 = 网络层通

# 测试 2：域名解析通不通
dig google.com         # 能不能拿到响应
nslookup google.com    # Windows 等价

# 测试 3：解析结果对不对
dig google.com         # 返回的是合理 IP 还是污染/假 IP
```

- **IP 通域名不通** → DNS 层问题
- **域名通了但解析错** → DNS 分流错或污染
- **解析对了但流量走错** → 路由规则问题

## DNS 问题的排查

### 1. 检查 DNS 服务器可达性

```
# 逐个测你配置的 DNS
dig @223.5.5.5 baidu.com          # 阿里 DNS 能查吗
dig @119.29.29.29 baidu.com       # 腾讯 DNS
dig @1.1.1.1 google.com           # Cloudflare（国内该不通）
```

哪个 DNS 不通就找出来——**remote DNS 走代理的 `detour` 配置错是常见原因**。

### 2. 看 DNS 分流规则

用客户端的 DNS 决策追踪看每个域名走了哪个服务器：

```
google.com → remote    # 应该的（走远端解析）
baidu.com → local      # 应该的（走本地）
openai.com → ???       # 检查它有没有被误分到 local
```

**常见错误**：

- `geosite-cn` 规则顺序错了，把 openai.com 也分到 local
- 漏配 `geosite-google → remote`，Google 域名走本地被污染
- `final: local` 兜底错了——没匹配的域名该走 remote 却走 local

### 3. 检查 Fake-IP

```
dig google.com → 返回 198.18.x.x 吗？
```

- **返回 198.18.x.x** → Fake-IP 工作正常
- **返回真实 IP** → Fake-IP 没启用/被 filter 过滤
- **返回污染 IP**（33.x.x.x、错误段）→ DNS 被劫持/污染了

**Fake-IP 故障的常见原因**：

- fakeip 配置里 `enabled: false` 或漏配
- `inet4_range` 和内网网段冲突
- `filter` 误伤——不该真解析的域名被 filter 了

### 4. 污染和劫持检测

```
# 用国内 DNS vs 国外 DNS 对比
dig @223.5.5.5 google.com      # 国内
dig @1.1.1.1 google.com        # 国外（可能不通）

# 返回差异巨大 = 污染
```

**对策**：开 Fake-IP 或对国外域名强制 remote DNS。

## 路由问题的排查

### 1. 看决策追踪

客户端里看这条流量被分到了哪：

```
google.com → 走到 direct？  # 错：应该走代理
→ 检查规则里 google.com 是不是被误匹配到 direct
```

**决策追踪是最重要的排错工具**——直接看"这流量走了哪条规则"。

### 2. 检查规则顺序

经典错误：**通用规则放前面吞掉例外**：

```
错误顺序：
  domain_suffix com → proxy       ← 把所有 .com 都代理了
  domain baidu.com → direct       ← 永不命中（前面已匹配）

正确顺序：
  domain baidu.com → direct       ← 精确例外先
  domain_suffix com → proxy       ← 通用在后
```

### 3. 检查规则集版本

`geosite-cn`、`geosite-google` 这些规则集会更新——**老版本可能误伤/漏判**：

- 更新 rule_set 到最新
- 某些域名最近被划到别的类别——用 `domain` 精确规则手动补丁

### 4. 检查 geoip 准确性

GeoIP 库的 IP 归属会变——**一个原来中国的 IP 段被卖给美国公司后，geoip-cn 会误判**：

- 更新 GeoIP 库
- 误伤用 `domain` 规则手动补救

## 排查工具箱

| 工具 | 用途 |
| --- | --- |
| `dig` / `nslookup` | DNS 查询测试 |
| `ping` | 基础连通性 |
| `mtr` | 路径分析 |
| 客户端决策追踪 | 看流量分流结果 |
| DNS 决策追踪 | 看域名解析走向 |
| `ipleak.net` | 看最终出口 IP/DNS 泄漏 |

## AirLane 的 DNS + 路由排错

[AirLane](/en/download) 的双追踪系统是这个场景的利器：

- **DNS 决策追踪**：每个域名显示"走了哪个 DNS 出口 + 返回什么"——污染/误分流一目了然
- **流量决策追踪**：每条连接显示"走了哪条规则 + 哪个池 + 哪个节点"——路由问题直接定位
- **Fake-IP 映射可视化**：看假 IP ↔ 域名映射表——映射错立即发现
- **rule_set 自动更新**：GeoIP/Geosite 不用手动管理

**大多数 DNS/路由问题的原因都写在决策追踪里**——学会看它就学会排错。

相关阅读：[DNS 劫持](/blog/dns-hijacking-explained) · [DNS 路由](/blog/what-is-dns-routing) · [代理连上没网](/blog/proxy-connected-no-internet)
