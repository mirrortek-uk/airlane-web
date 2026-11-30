# DNS 劫持是什么，代理客户端怎么处理 DNS

DNS 劫持是**第三方篡改你的 DNS 查询结果**——你问 `google.com` 在哪，返回的却是别人控制的 IP。它和 DNS 污染是一对兄弟：污染给你错答案，劫持把你引向攻击者的目的地。代理客户端的 DNS 模块设计，大半就是为了对付它。

---


![本文速览 — DNS 劫持是什么？代理客户端如何处理 DNS](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/dns-hijacking-explained/points.zh.svg)

## DNS 本来有多脆弱

传统 DNS（53 端口 UDP）是**明文 + 无认证**的：

- 链路上任何中间人都能看到你的查询
- 任何人都能抢先回一个假应答——查询者分不清真假
- 没有完整性校验——应答被改了也检测不出来

这给了中间设备三种玩法：

| 手法 | 机制 | 目的 |
| --- | --- | --- |
| **DNS 污染** | 抢先返回假 IP（如对 `google.com` 返回 `31.13.x.x`） | 阻断访问 |
| **DNS 劫持** | 返回攻击者服务器 IP | 钓鱼/广告注入 |
| **运营商劫持** | ISP 把错误应答指向自家广告页 | 变现 |

国内环境里第一种最常见——GFW 的 DNS 污染是其四层封锁体系的一部分。

## 污染和劫持的判别

```
问：google.com 在哪？
正常答案：142.250.x.x（Google IP）
污染答案：随机错误IP / Facebook的IP段
劫持答案：攻击者的钓鱼服务器
```

检测方法：

- `dig google.com @8.8.8.8` vs `dig google.com @114.114.114.114`——答案差异巨大就是污染/劫持
- 查返回 IP 的归属（`whois`）——应答指向无关 ASN 就是被篡改

## 代理客户端的 DNS 对策

现代代理客户端把 DNS 当成**一等公民**来管，而不是留给系统：

### 1. DNS 接管

TUN 模式下客户端拦截所有 DNS 查询（53 端口的 UDP）——不让查询出厂，在代理栈内部解决：

```
应用发 DNS 查询 → TUN 截获 → 客户端内部 DNS 模块 → 走加密通道查询
```

53 端口的明文 DNS 根本没机会被污染。

### 2. 加密 DNS 直连

对要直连的域名，用 DoH/DoT 查询（DNS over HTTPS/TLS）——查询本身加密，中间人看不了也改不了。

### 3. Fake-IP 模式

最巧妙的方案——客户端**自己当 DNS 服务器**，对所有查询立刻返回假 IP（`198.18.x.x` 段）：

```
应用问：google.com → 客户端答：198.18.0.5（假）
应用连 198.18.0.5 → TUN 截获 → 客户端查映射表 → 这是 google.com → 按域名分流 → 走代理
```

**好处**：

- DNS 应答零延迟（本地生成）
- 分流基于域名而不是 IP——规则更准确
- 应用永远拿不到真 DNS 应答，污染无从下手

### 4. 分流 DNS

不同域名用不同 DNS 源：

```
国内域名 → 阿里/腾讯 DoH（直连，快）
国外域名 → 走代理解析或 Cloudflare DoH（不被污染）
广告域名 → 直接返回 0.0.0.0
```

## 为什么"DNS 处理"是客户端的核心竞争力

同一个节点，DNS 配置差的客户端会：

- 泄漏 DNS 查询（ISP 全看见）
- 被污染后连错 IP
- DNS 应答慢拖累首字节时间

[AirLane](/download) 的 DNS 模块默认组合：TUN 接管 + Fake-IP + 分流解析 + DoH 直连兜底——四种手段叠起来，DNS 层在国内网络里基本是"无懈可击"的配置。

相关阅读：[什么是 DNS 泄漏](/blog/what-is-a-dns-leak) · [Fake-IP 模式](/blog/what-is-fake-ip-dns) · [加密 DNS：DoH vs DoT](/blog/encrypted-dns-doh-vs-dot)
