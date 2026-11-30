# 如何设置代理客户端：新手完整步骤

代理客户端的初始设置其实就四步：**装客户端 → 导入节点 → 选模式 → 启动**。但每一步都有坑——这篇按 2027 年主流工具（sing-box 系/Clash 系）走一遍完整流程，把坑标出来。

---


![本文速览 — 怎么配置代理客户端：新手分步指南](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/set-up-proxy-client-guide/points.zh.svg)

## Step 0：决定你要哪类客户端

三条路线先想清楚：

| 路线 | 适合 | 代表 |
| --- | --- | --- |
| **零配置服务** | 不想折腾 | MirrorSpeed |
| **机场订阅 + 现代客户端** | 普通用户 | [AirLane](/download) / FlClash / sing-box |
| **自建 VPS + 客户端** | 技术玩家 | sing-box 原生 / Xray |

**大多数人走中间路线**：订阅机场（或免费资源）+ 配个客户端。这篇按这条线讲。

## Step 1：装客户端

下载渠道优先级：

```
1. 官方 GitHub release / 官网        ← 最可信
2. 官方文档的镜像链接                ← 官方认可的 CDN
3. 第三方下载站                      ← 尽量不用
```

**特别注意 Windows 客户端要装 TUN 驱动**——多数现代客户端（sing-box/AirLane）会引导你装 wintun，同意即可。

## Step 2：导入节点

四种来源对应四种操作：

### A. 订阅链接导入（最常见）

```
设置 → 订阅 → 新建订阅 → 粘贴订阅链接 → 更新
```

客户端自动拉取节点列表。订阅 URL 通常是 `https://provider.com/sub/xxxx`——**这就是你的凭证，别泄露**。

### B. 节点链接导入

```
节点列表 → 导入 → 粘贴 vmess://、vless://、trojan:// 等链接
```

单节点快导。

### C. 配置文件导入

```
导入 YAML（Clash）或 JSON（sing-box）文件
```

拿到整个配置文件的情况——常见于教程附赠配置。

### D. 手动添加

```
新建节点 → 填服务器地址/端口/协议/凭证
```

自建 VPS 的场景——你有一台服务器自己配置。

## Step 3：选接管模式

客户端的"接管范围"有三种：

| 模式 | 效果 | 适合 |
| --- | --- | --- |
| **TUN 模式**（推荐） | 虚拟网卡接管所有流量 | 大多数人 |
| **系统代理** | 只接管遵守系统代理的应用 | TUN 有问题时 |
| **仅 SOCKS/HTTP 端口** | 应用自己填代理 | 精细场景 |

**默认开 TUN**——客户端第一次开会要管理员/root 权限授权虚拟网卡。

## Step 4：配分流规则

最小可用配置（国内用户标准）：

```
私有/回环/内网   → direct
国内域名/IP      → direct
广告域名         → block
国外流量         → 自动组（urltest）
```

大多数客户端有"国内分流模板"——直接启用别从零写。

[AirLane](/download) 的策略树是可视化的——不用写规则文本，拖块拼图就行。传统客户端（sing-box 原生/Clash）要手写 JSON/YAML。

## Step 5：启动 + 验证

```
启动 → 状态变"已连接" → 访问 google.com → 通了
```

验证三件事：

1. **能连**：客户端显示连接成功
2. **能通**：能访问被墙的网站
3. **分流对**：baidu.com 直连快、google.com 走代理

验证工具：

- `ipleak.net`：看你的出口 IP 是不是代理节点的
- `whoer.net`：DNS 泄漏检查

## 常见新手坑

| 坑 | 症状 | 解法 |
| --- | --- | --- |
| 订阅链接过期 | 拉不到节点 | 重新拿链接/续费 |
| TUN 权限没给 | 开了但没接管 | 以管理员身份重启客户端 |
| 系统时间不对 | TLS 握手失败 | 校准系统时间 |
| 系统代理残留 | 关了客户端还没网 | 关系统代理设置 |
| DNS 泄漏 | 能连但慢/间歇 | 客户端开 Fake-IP 或加密 DNS |

## 各平台特别注意

- **Windows**：wintun 驱动要装；别同时开多个 VPN 客户端（网卡打架）
- **macOS**：授予网络扩展权限；M 芯片客户端要选 arm64 版本
- **Linux**：TUN 要 root 或 `setcap`；systemd 集成自启动
- **Android**：VPN 权限弹窗同意；注意电池优化别杀后台
- **iOS**：要 TestFlight 或侧载——App Store 政策限制

## 推荐起点

如果你已经看到这，最简单的起步是：

1. **AirLane 下载** → 免费配额池直接可用
2. 开 TUN 模式 + 默认分流模板
3. 跑 `ipleak.net` 验证
4. 按需加订阅/自建节点

进阶才考虑 MirrorSpeed（零配置服务）或自建 VPS——先把客户端玩熟。

相关阅读：[怎么导入订阅](/blog/import-proxy-subscription) · [多节点配置](/blog/multiple-proxy-nodes-one-client) · [什么是代理客户端](/blog/what-is-a-proxy-client)
