# 公共 Wi-Fi 安全：为什么应该开 VPN

公共 Wi-Fi 的本质风险：**你和一堆陌生人在同一个局域网里**。咖啡馆、机场、酒店的免费热点上，你的未加密流量对同网任何人都是可嗅探的明文——VPN 加密隧道是把这个风险直接归零的最简单手段。

---


![本文速览 — 公共 Wi-Fi 安全：为什么应该开 VPN](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/public-wifi-security-vpn/points.zh.svg)

## 公共 Wi-Fi 上的真实攻击

| 攻击 | 原理 | 后果 |
| --- | --- | --- |
| 流量嗅探 | 同网设备抓包，未加密流量明文可见 | 密码、Cookie、聊天内容泄漏 |
| 钓鱼热点（Evil Twin） | 假冒"Starbucks WiFi"的恶意热点 | 你主动连上，流量全过攻击者 |
| 中间人攻击（MITM） | 攻击者劫持你和路由器之间的流量 | 篡改内容、注入恶意代码 |
| Session 劫持 | 偷走登录 Cookie，冒充你的身份 | 账号被接管 |

**现实判断**：普通城市热点上被针对性攻击的概率不高，但风险是完全不对等的——免费流量背后是别人的午餐，你只是顺便上网；攻击者蹲热点却是一整天等的是猎物。

## HTTPS 已经加密了，还要 VPN 吗？

要。HTTPS 保护内容，但仍有这些缺口：

- **元数据**：SNI 域名、连接时间、流量大小仍明文可见——知道你上了哪个站就够了
- **DNS 查询**：默认走本地解析，你查的域名在局域网上是明文的
- **降级攻击**：攻击者尝试剥掉 HTTPS（sslstrip），没有 HSTS 的老站仍可能中招
- **应用层泄漏**：不是所有 App 都全程 HTTPS

VPN 把**全部流量**包进加密隧道，连元数据和 DNS 都看不到——粒度不同，保护范围也不同。

## 公共 Wi-Fi 安全清单

- ✅ 开 VPN（最重要的一条）
- ✅ 确认连的是官方热点（问店员要准确名字，防 Evil Twin）
- ✅ 关闭"自动加入公共网络"
- ✅ 文件共享/AirDrop 在非信任网络关掉
- ✅ 网银等敏感操作尽量走手机流量
- ✅ 系统/浏览器保持最新（HSTS、补丁）

## 最简方案

如果连"开关 VPN"都嫌麻烦：[MirrorSpeed](https://www.mirrorspeed.com/) 安装后一键连接，免费档不限流量——把它养成"出就连"的习惯，公共 Wi-Fi 风险基本归零。需要分流（比如只让浏览器走 VPN、游戏直连）用 [AirLane](/download)。

相关阅读：[VPN 加密怎么工作](/blog/how-vpn-encryption-works) · [DNS 泄漏](/blog/what-is-a-dns-leak)
