# 在 sing-box 里编写自定义路由规则

sing-box 的 `route.rules` 是整个客户端的大脑——**每条规则 = 匹配条件 + 出站**。手写 JSON 看着复杂，但模式很固定：懂五种匹配类型 + 规则顺序 + rule_set 引用，你能写出任何分流需求。

---


![本文速览 — 怎么在 sing-box 里写自定义路由规则](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/sing-box-routing-rules-guide/points.zh.svg)

## 规则的基本结构

```json
{
  "route": {
    "rules": [
      {
        "domain_suffix": "google.com",
        "outbound": "proxy-us"
      },
      {
        "geoip": "cn",
        "outbound": "direct"
      },
      {
        "geosite": "ads",
        "outbound": "block"
      }
    ],
    "final": "auto"   // 兜底
  }
}
```

**从上到下匹配，第一条命中的生效；`final` 是兜底**。

## 五种匹配条件

### 1. 域名类

```json
{"domain": "www.google.com", "outbound": "proxy"}        // 精确匹配
{"domain_suffix": "google.com", "outbound": "proxy"}     // 后缀匹配（含子域）
{"domain_keyword": "google", "outbound": "proxy"}        // 关键词（粗）
{"domain_regex": ".*\\.google\\.com$", "outbound": "proxy"}  // 正则
```

**推荐**：`domain` + `domain_suffix` 为主——keyword/regex 易误伤。

### 2. IP 类

```json
{"ip_cidr": "8.8.8.0/24", "outbound": "proxy"}      // 指定网段
{"geoip": "cn", "outbound": "direct"}               // 按国家
{"geoip": "private", "outbound": "direct"}          // 私有地址
{"geoip": "!cn", "outbound": "proxy"}               // 反向匹配
```

### 3. 规则集类（引用社区库）

```json
{"rule_set": "geosite-google", "outbound": "proxy"}
{"rule_set": "geosite-ads", "outbound": "block"}
{"rule_set": "geoip-cn", "outbound": "direct"}
```

**社区维护的分类库**——不用手列每个域名/IP。rule_set 要在 `route.rule_set` 里先定义来源。

### 4. 协议/端口类

```json
{"port": 22, "outbound": "direct"}                // SSH 直连
{"network": "udp", "outbound": "proxy-udp"}        // UDP 流量
{"protocol": "bittorrent", "outbound": "direct"}   // BT 直连
```

### 5. 来源类

```json
{"process_name": "chrome.exe", "outbound": "proxy-jp"}  // Windows 按进程
{"process_path": "/usr/bin/curl", "outbound": "direct"} // 按路径
{"user_id": [1000], "outbound": "direct"}              // Linux 按 uid
```

## 多条件组合（AND）

一条规则可以同时指定多个条件——**全部满足才匹配**：

```json
{
  "domain_suffix": "netflix.com",
  "geoip": "us",
  "outbound": "unlock"
}
```

"域名是 netflix.com **且** IP 归属美国" → 走解锁出口。多条件做精细化。

## 规则顺序即语义

这是最容易错的点——**顺序决定优先级**：

```json
[
  {"geosite": "ads",      "outbound": "block"},     // 广告先拦
  {"domain": "qq.com",    "outbound": "direct"},    // 精确例外
  {"domain_suffix": "com", "outbound": "proxy"},    // 然后是通用 .com
  {"geoip": "cn",         "outbound": "direct"},
  {"final": "auto"}
]
```

**原则：具体在前、通用在后、兜底最后**。`domain_suffix com` 放最前会吞掉所有 `.com` 域名（包括后面想直连的）。

## 引用远程 rule_set

```json
{
  "route": {
    "rule_set": [
      {
        "tag": "geosite-ads",
        "type": "remote",
        "format": "binary",
        "url": "https://raw.githubusercontent.com/SagerNet/sing-geosite/rule-set/geosite-category-ads-all.srs",
        "download_detour": "direct"
      }
    ],
    "rules": [
      {"rule_set": "geosite-ads", "outbound": "block"}
    ]
  }
}
```

**SRS 是二进制规则集**——加载快、可远程更新。不用手动同步规则库。

## 一个完整的国内用户规则栈

```json
{
  "route": {
    "rule_set": [
      {"tag": "geosite-ads",   "type": "remote", "format": "binary",
       "url": ".../geosite-category-ads-all.srs"},
      {"tag": "geosite-cn",    "type": "remote", "format": "binary",
       "url": ".../geosite-cn.srs"},
      {"tag": "geosite-openai","type": "remote", "format": "binary",
       "url": ".../geosite-openai.srs"},
      {"tag": "geoip-cn",      "type": "remote", "format": "binary",
       "url": ".../geoip-cn.srs"}
    ],
    "rules": [
      {"rule_set": "geosite-ads",   "outbound": "block"},
      {"ip_cidr": ["10.0.0.0/8","172.16.0.0/12","192.168.0.0/16"], "outbound": "direct"},
      {"rule_set": "geosite-openai","outbound": "us-pool"},
      {"domain_suffix": "netflix.com","outbound": "unlock-pool"},
      {"rule_set": "geosite-cn",    "outbound": "direct"},
      {"rule_set": "geoip-cn",      "outbound": "direct"}
    ],
    "final": "auto"
  }
}
```

## 常见错误

| 错误 | 后果 |
| --- | --- |
| `block` 规则放最后 | 前面的规则已把流量分配，block 永远不命中 |
| 通用规则放前 | 吞掉该走例外的流量 |
| 漏 `final` | 未命中规则的流量报错 |
| rule_set 没配 URL | 引用空规则集报错 |
| 规则重复 | 冗余拖慢匹配（几千条时明显） |

## AirLane 的策略树 = 可视化规则

[AirLane](/download) 把这套 JSON 做成拖拽：

- 条件节点 = `domain`/`geoip`/`process`/...，拖进来就行
- 分支顺序即规则顺序——可视化直接体现优先级
- 内置 rule_set 订阅——`geosite-ads`/`geosite-cn` 一键启用，不用抄 URL
- 决策追踪显示每条连接"命中了树的哪条路径"——不用翻日志

**策略树写出的规则和手写 JSON 等价**——但更不易出错、更易理解。

相关阅读：[规则路由](/blog/what-is-rule-based-routing) · [域名分流](/blog/domain-based-routing) · [sing-box 配置](/blog/sing-box-configuration-guide)
