# IP 信誉是什么，为什么它重要

IP 信誉是**这个 IP 地址的"历史信用记录"**——有没有被用于发垃圾邮件、扫描、滥注册、刷量——决定了目标服务对这个 IP 的态度。同一个 IP，干净的像"清白公民"能过所有门，脏的像"惯犯"进不了任何店。**买 VPS/代理本质是买 IP 信誉**。

![IP Reputation](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/what-is-ip-reputation/cover.zh.svg)

---

## 信誉从哪来：多方打分

IP 信誉不是单一数据库——是**几十个黑名单/评分系统的组合**：

| 系统 | 记什么 | 谁查 |
| --- | --- | --- |
| **Spamhaus RBL** | 垃圾邮件 IP | 邮件服务器、部分网站 |
| **AbuseIPDB** | 滥用行为（扫描/暴力破解） | 安全设备、CDN |
| **Cloudflare/Bot得分** | 机器人行为 | CF 保护的网站 |
| **Google reCAPTCHA** | 自动化嫌疑 | 用 reCAPTCHA 的网站 |
| **MaxMind 风险分** | 综合风险 | 付费集成方 |
| **流媒体黑名单** | 已知代理/DC IP | Netflix/Disney+ |

**IP 一旦被记进这些库，影响是跨平台的**——不是"这个站屏蔽你"，是"集成了这个库的所有站都对你提高警惕"。

## 什么行为搞坏 IP 信誉

| 行为 | 后果 |
| --- | --- |
| 发垃圾邮件 | 进 Spamhaus/SURBL——邮件发不出去 + 部分网站降权 |
| 端口扫描 | AbuseIPDB 收录——反入侵系统封禁 |
| 批量注册账户 | 平台风控标记——再访问被严格检查 |
| 高频爬虫 | 反爬系统封 IP——目标站拒绝访问 |
| 暴力破解 | 进 AbuseIPDB + 目标封 |
| 作为开放代理 | 被标记"公共代理"——所有用户连带降权 |

**关键是共享环境不可控**——你不知道前任用户干过什么，也不知道同 IP 的邻居现在在干什么。

## 怎么查 IP 信誉

拿到新 IP（VPS 或代理 IP）先做四项检查：

### 1. AbuseIPDB

```
abuseipdb.com → 输入 IP → 看举报记录和分类
```

举报数、最近举报时间、举报类型（SSH brute force、spam、hack attempt）。

### 2. 黑名单检查

```
mxtoolbox.com/blacklists → 输入 IP → 查几十家 RBL
```

一次扫多家黑名单，看进没进 Spamhaus/SORBS/BARRACUDA 等。

### 3. IPinfo.io

```
ipinfo.io/<IP> → 看 ASN/归属/类型标签
```

确认 IP 类型（datacenter/residential）和归属和预期一致。

### 4. 实际探测

```
目标站点访问测试：
- Google reCAPTCHA 通过率
- Netflix 是否解锁
- Cloudflare 拦截级别
```

黑名单没进≠服务好——有的服务自己维护私有黑名单。

## IP 信誉的不可逆性

**IP 信誉的修复几乎不可能**——黑名单有 TTL（几周到几年），你不作死也不会"加分"只会"慢慢被遗忘"。所以：

- **拿到脏 IP 别挣扎——换 IP**（提供商换 IP 服务）
- **预防胜于治疗**：选 IP 质量好的提供商（Oracle/Vultr/大厂 IP 池相对干净）
- **共享环境别指望干净**：机场/共享 IP 的信誉天生受限

## 不同场景的信誉容忍度

| 场景 | 容忍度 | 说明 |
| --- | --- | --- |
| 普通浏览 | 高 | 差点也能用 |
| Google 搜索 | 中 | 频繁 reCAPTCHA 烦 |
| 流媒体 | 低 | DC IP 直接不可用 |
| 账户注册 | 极低 | 脏 IP 注册直接被拒 |
| 发邮件 | 极低 | 黑名单 IP 邮件全进垃圾箱 |
| 银行/支付 | 极低 | 脏 IP 触发风控锁户 |

## 信誉和 IP 类型的关系

| IP 类型 | 天生信誉 | 原因 |
| --- | --- | --- |
| 住宅 IP | ⭐⭐⭐⭐ 高 | 真人家庭，默认信任 |
| 移动 IP | ⭐⭐⭐⭐ 高 | 运营商 CGNAT 段，默认真人 |
| 数据中心 IP | ⭐⭐ 低 | 机器段，默认警惕 |
| 开放代理 IP | ⭐ 极低 | 被滥用历史 |

**住宅 IP 贵的一部分原因就是"自带信誉"**——这解释了为什么 PoolVIP 类服务值这个价。

## AirLane 和 IP 信誉

[AirLane](/download) 的节点健康管理隐含信誉维度：

- **节点探测**：不光测延迟，还测试关键服务可达性——"这个节点能不能正常访问 Google/Netflix"
- **可用性标签**：节点按"流媒体可用/注册可用/AI 可用"打标——信誉维度可视化
- **专属 vs 共享**：自建 VPS 节点 = 专属 IP，信誉你自己管；共享节点 = 信誉看机场

**IP 信誉是节点的隐形属性**——延迟再低信誉差也没用。选节点应该"延迟 + 信誉"双看。

相关阅读：[什么是住宅 IP](/blog/what-is-residential-ip) · [IP 地理查询](/blog/ip-geolocation-lookup) · [专属 vs 共享](/blog/dedicated-ip-vs-shared-ip)
