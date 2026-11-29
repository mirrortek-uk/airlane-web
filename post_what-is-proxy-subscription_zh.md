# 代理订阅是什么

代理订阅是"**一键更新节点列表的机制**"——机场给你一个订阅链接，客户端定期拉取，节点更新/失效自动同步，不用手动一个个填服务器。它是"机场模式"的核心交互约定。

![What is a Proxy Subscription](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-proxy-subscription/cover.zh.svg)

---

## 订阅解决什么问题

代理节点是**动态的**：

- 节点 IP 被墙 → 换 IP → 用户得知道
- 节点扩容/下线 → 列表要更新
- 流量配额 → 实时更新

如果让用户手动管理这些，每换一次 IP 就得重新配置。订阅链接把"节点目录"变成一个 URL——客户端拉一次就拿到全部当前节点，不用管后端怎么变。

## 订阅的工作方式

```
订阅链接：https://provider.example/sub/abc123token
        ↓ 客户端定期 GET
返回：节点列表（base64 / YAML / JSON）
        ↓ 解析
导入为客户端的节点池
```

订阅链接本质是**一个返回节点列表的 HTTP 端点**。内容格式有：

| 格式 | 说明 |
| --- | --- |
| **Base64 节点串** | 最古老格式：`vmess://`、`ss://`、`trojan://` 链接的集合，base64 编码 |
| **Clash YAML** | 完整 Clash 配置（节点 + 规则），yaml 格式 |
| **sing-box JSON** | 现代客户端用 |
| **Surge/Loon/Quantumult** | 各家自定义格式 |

订阅提供者按 `User-Agent` 判断客户端类型，返回对应格式——同一链接在不同客户端可能拿到不同内容。

## 订阅链接的安全面

- **订阅 URL 是凭证**：泄露=节点被盗用，不要在公开截图/聊天里露出
- **HTTPS 订阅**：必须用 https，http 订阅链接的节点列表可被篡改
- **订阅转换器**（subconverter）是第三方服务：把订阅粘贴给它时你在把节点凭证发给陌生人——自建 subconverter 或不用转换器才是安全做法

## 订阅 vs 手动节点

| | 订阅 | 手动节点 |
| --- | --- | --- |
| 管理 | 自动同步 | 手动维护 |
| 节点变化 | 无感 | 逐个改 |
| 适用 | 机场用户 | 自建 VPS 用户 |
| 隐私 | 提供者掌握你的节点使用 | 自己掌控 |

两条路都常见：**订阅 = 消费节点，手动 = 自建节点**。成熟玩家常常两者混用。

## AirLane 的订阅管理

[AirLane](/download) 对订阅做了完整支持：

- **多订阅并存**：多机场/订阅导入，统一进同一个节点池
- **自动更新**：定时拉取 + 更新失败告警
- **格式自动识别**：base64/YAML/sing-box 自动探测，不用先转换
- **流量显示**：订阅返回的流量配额直接显示在节点池上
- **和自建节点混合**：订阅节点 + 手动导入的 VPS 节点统一管理、统一分流

不想买订阅的话，MirrorSpeed 是"订阅制的反面"——服务本身提供节点，不用管任何订阅链接。

相关阅读：[什么是代理节点](/blog/what-is-a-proxy-node) · [什么是代理服务器组](/blog/what-is-proxy-server-group) · [VLESS vs VMess](/blog/vless-vs-vmess)
