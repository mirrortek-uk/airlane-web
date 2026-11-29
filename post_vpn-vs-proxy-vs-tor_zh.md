# VPN、代理、Tor：到底该用哪个

三者的核心差异：**VPN 是设备级加密隧道，代理是应用级流量中转，Tor 是多跳匿名网络**。要快选 VPN/代理，要极致匿名选 Tor——但 Tor 的速度和显眼特征让它不适合日常翻墙。

![VPN vs Proxy vs Tor](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/vpn-vs-proxy-vs-tor/cover.zh.svg)

---

## 一张表看懂

| | VPN | 代理 | Tor |
| --- | --- | --- | --- |
| 作用范围 | 整机所有流量 | 通常按应用/域名 | Tor Browser 内或全局路由 |
| 加密 | 全程加密 | 看协议（SOCKS5 本身不加密，SS/VLESS 系自带加密） | 三层加密 |
| 隐藏 IP | 服务器 IP | 代理 IP | 出口节点 IP，链路无人全知 |
| 速度 | 快 | 快 | 慢（三跳中继） |
| 信任模型 | 信任 VPN 提供商 | 信任节点运营者 | 无需信任单点 |
| 典型用途 | 日常隐私、公共 Wi-Fi、解锁 | 翻墙、分流、爬取、地区切换 | 记者/举报人等高匿名需求 |

## 各自的工作方式

- **VPN**：设备上建虚拟网卡，接管全部流量进加密隧道，到服务器解密转发
- **代理**：应用把流量交给代理软件，代理按规则转发——可以是设备级（TUN）也可以是应用级（SOCKS5）
- **Tor**：流量在进入网络前加密三层，依次经过入口/中继/出口三个志愿者节点各剥一层——任何单点都看不到完整路径

## 实际怎么选

| 场景 | 选 |
| --- | --- |
| 日常上网保护、公共 Wi-Fi | VPN（MirrorSpeed 类一体化） |
| 翻墙 + 精细分流（AI 走美区、国内直连） | 代理客户端（AirLane + 订阅） |
| 爬虫/批量请求/多账号 | 代理池（轮换 IP） |
| 暴露身份有真实危险（记者、活动人士） | Tor（并接受它的速度） |
| 只是想看地区限定视频 | 任一，选最快的 |

## 能不能叠加？

技术上可以（Tor over VPN、VPN over proxy），但普通人不需要——每层叠加都是速度和稳定性的代价。对绝大多数用户，**一个靠谱的 VPN 或代理客户端已经覆盖 99% 场景**。

## 常见误区

- **"代理不如 VPN 安全"**：现代代理协议（VLESS/Reality、Hysteria2）的加密强度不低于 VPN，区别在覆盖范围不在加密
- **"Tor 最隐蔽"**：Tor 入口节点和流量特征非常明显，在审查网络里反而一眼可辨——隐蔽性上现代伪装协议（Reality）更强
- **"隐身模式 + VPN = 匿名"**：Cookie、浏览器指纹照样追踪你

相关产品：[MirrorSpeed](https://www.mirrorspeed.com/)（一体化 VPN 路线）· [AirLane](/download)（代理客户端路线）

相关阅读：[VPN 是什么](/blog/what-is-a-vpn) · [代理客户端是什么](/blog/what-is-a-proxy-client) · [SOCKS5 代理](/blog/what-is-socks5-proxy)
