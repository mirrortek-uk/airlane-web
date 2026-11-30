# sing-box 配置详解：新手入门指南

sing-box 用 JSON 配置，核心就三块：**inbound（流量从哪进）、route（怎么分）、outbound（往哪发）**。理解这个管道模型，90% 的配置都能看懂。

---


![本文速览 — sing-box 配置详解：新手入门指南](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/sing-box-configuration-guide/points.zh.svg)

## 最小可用配置

```json
{
  "inbounds": [
    { "type": "tun", "address": "172.18.0.1/30", "auto_route": true }
  ],
  "outbounds": [
    { "type": "vless", "server": "node.example.com", "server_port": 443,
      "uuid": "your-uuid", "flow": "xtls-rprx-vision",
      "tls": { "enabled": true, "server_name": "example.com" } },
    { "type": "direct" },
    { "type": "block" }
  ]
}
```

- `inbounds.tun`：虚拟网卡接管整机流量（最干净的接管方式）
- `outbounds`：三个出口——节点（vless）、直连（direct）、屏蔽（block）

这个配置已经能跑：全部流量进 TUN → 默认走 vless 节点出去。

## 三块结构拆解

### 1. inbound：流量怎么进来

| 类型 | 用途 |
| --- | --- |
| `tun` | 虚拟网卡接管全部流量——最常用 |
| `mixed` | 同时开 SOCKS5 + HTTP 端口，应用自选 |
| `socks` | 仅 SOCKS5 入口 |
| `http` | 仅 HTTP 代理入口 |
| `redirect`/`tproxy` | Linux 透明代理 |

### 2. route：流量怎么分

```json
"route": {
  "rules": [
    { "domain_suffix": "openai.com", "outbound": "vless-us" },
    { "geoip": "cn", "outbound": "direct" },
    { "domain_suffix": "ads.com", "outbound": "block" }
  ]
}
```

按顺序匹配——域名后缀、GeoIP、规则集、进程名都能当条件，命中哪个走哪个出站。

### 3. outbound：流量往哪去

| 类型 | 用途 |
| --- | --- |
| `vless`/`vmess`/`trojan`/`shadowsocks`/`hysteria2`/`tuic`/`wireguard` | 节点协议——38+ 种 |
| `direct` | 直连 |
| `block` | 屏蔽（广告/黑名单域名） |
| `selector` | 手动选择出口（GUI 上的下拉菜单就是它） |
| `urltest` | 自动选最快节点 |

## 五个新手最易踩的坑

1. **DNS 没配**：忘配 `dns` 段导致解析异常——sing-box 的 DNS 是独立子系统，必须显式配置
2. **JSON 语法错误**：少了逗号/括号——编辑器校验或用 `sing-box check -c config.json` 验证
3. **TUN 没 auto_route**：接管了流量但没配路由表，全断网
4. **规则顺序错**：先放 `direct` 兜底再放 `openai.com`——后面的规则永远命中不了
5. **MTU**：TUN 默认 MTU 不适配时网页卡——改 `mtu: 1420` 试试

## 不写 JSON 的替代

如果看着 JSON 头疼：[AirLane](/download) 就是 sing-box 的可视化前端——上面所有概念（inbound/路由规则/出站）都被包装成**策略树 + 节点列表 + 分流配置**的图形界面，底层还是 sing-box 生成的配置，你能用到全部能力不碰一行 JSON。

## 进阶阅读

- 官方文档：sing-box.sagernet.org/configuration
- 路由规则详解：[sing-box 自定义路由规则](/blog/sing-box-routing-rules-guide)
- DNS 子系统：[代理客户端 DNS 配置](/blog/proxy-dns-configuration)

相关阅读：[sing-box 是什么](/blog/what-is-sing-box) · [入站与出站](/blog/sing-box-inbounds-outbounds) · [TUN 模式](/blog/what-is-tun-mode)
