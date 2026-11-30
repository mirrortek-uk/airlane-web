# VLESS 的 Reality 协议是什么

Reality 是 VLESS 协议上的**终极伪装层**——它把代理流量伪装成"和某个真实知名网站的 HTTPS 会话"，而且**服务端不需要真的拥有那个网站、甚至不需要证书**。2027 年它是抗审查伪装的事实标准，VMess+TLS 和 Trojan 都被它超越。

---


![本文速览 — VLESS 的 Reality 是什么？技术入门](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-vless-reality/points.zh.svg)

## 要解决的问题：TLS 伪装的死角

在 Reality 之前的伪装方案有个共同破绽——**证书**：

- **VMess+TLS**：自签证书 → 一看就假；Let's Encrypt 临时签 → 域名和 IP 对不上
- **Trojan**：要真的跑一个网站 + 真证书 → 部署重，且"这个无名小站突然流量巨大"本身可疑
- **探测者的三板斧**：看证书是谁签的 → 访问这个"网站"看内容 → 证书域名和实际内容是否一致

**只要"证书背后没有对应的真实知名网站"，伪装就有缝。**

## Reality 的天才思路：借别人的网站

Reality 的做法是**"偷"一个知名网站的 TLS 身份**：

```
客户端 → 对代理服务器发起 TLS 握手
         │
         代理服务器把握手数据原封不动转发给 www.microsoft.com（真实存在的网站）
         │
         ← 返回 www.microsoft.com 的真证书（由真 CA 签发给微软）
         │
         客户端验证证书合法 → 完成握手
         │
         之后的数据携带 Reality 认证 → 服务器识别"是自己人"→ 转为代理
```

审查者看到：客户端在和 `www.microsoft.com` 做完全正常的 TLS——**证书是真的、域名是微软的、握手是标准 TLS 1.3**。它不知道握手数据被代理服务器"中转"了。

**服务端不需要微软的私钥**——它只是把握手转发给真微软，再把自己标记进后续流量。这是和 Trojan 的本质区别：Trojan 要自己持有证书，Reality 借用别人的。

## 和前辈对比

| | VMess+TLS | Trojan | VLESS+Reality |
| --- | --- | --- | --- |
| 证书 | 自签/临时 | **自己的**真证书 | **别人的**真证书 |
| 需要域名 | 是 | 是 | **否**（用 IP + SNI 借用） |
| 需要网站 | 否 | 是 | **否** |
| 探测应答 | 超时 | 回落到自己网站 | **转发给被借用网站** |
| 部署成本 | 低 | 高 | **中** |

**Reality 把"伪装"的成本压到最低，强度推到最高**——这就是为什么它 2023 年出现后两年内成为新标准。

## SNI 借用（dest 参数）

Reality 配置里的 `dest`/`serverNames` 指定"借谁的壳"：

```json
"realitySettings": {
  "dest": "www.microsoft.com:443",
  "serverNames": ["www.microsoft.com"]
}
```

借用目标的选择有讲究：

- **流量大、全球知名的站点**（microsoft/apple/cloudflare）——借了不显眼
- **支持 TLSv1.3 + h2**——握手特征要一致
- **不能借自己同 IP 段的**——IP 相邻容易被关联
- **别借本身被墙的**——Google/Facebook 类的借用等于自首

## Reality 的短板

不是无敌：

- **主动探测的高级版本**：探测者可以拿自己构造的握手去看服务器怎么处理——Reality 服务端的转发行为有细微特征（时序、对畸形包的反应），高级探测仍可能识别
- **TCP 单传输**：UDP 场景不适用（要配 Hy2 互补）
- **配置比 Trojan 复杂**：密钥对、short_id、dest 选择都有讲究
- **借用网站躺枪风险**：大规模使用同一 dest 会让那个网站被误伤

## 2027 年的定位

- **抗审查伪装的第一选择**——默认就用它
- **和 Hy2 形成互补**：Reality 管 TCP/伪装，Hy2 管 UDP/性能
- **生态全面**：sing-box/xray/Clash.Meta 全支持，机场大量部署

[AirLane](/download) 的 Reality 支持包括可视化 dest 配置、密钥自动生成、以及"Reality + Hy2"的双协议节点池策略——TCP 流量走 Reality、UDP 流量走 Hy2 的组合一键启用。

相关阅读：[协议全景 2027](/blog/vpn-protocols-2027) · [VLESS vs VMess](/blog/vless-vs-vmess) · [Trojan 协议](/blog/what-is-trojan-proxy)
