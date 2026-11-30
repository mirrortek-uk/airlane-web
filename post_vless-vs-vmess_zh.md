# VLESS 和 VMess 是什么？区别在哪

VMess 是 V2Ray 平台的**带认证的加密协议**（2016），VLESS 是它的**瘦身进化版**（2020，来自 Xray 社区）——剥掉了 VMess 自带的加密层，只留认证，把加密交给外层 TLS。一句话：**VLESS = VMess 减去加密层 = 更轻、更快、更适合现代伪装**。

---


![本文速览 — VLESS 和 VMess 是什么？区别在哪](https://cdn.jsdelivr.net/gh/mirrortek-uk/airlane-web@main/public/blog-images/vless-vs-vmess/points.zh.svg)

## 核心区别：加密放哪

| | VMess | VLESS |
| --- | --- | --- |
| 加密位置 | 协议自带 AES-128-GCM 加密 | 不加密，交给外层 TLS |
| 认证 | 时间戳+UUID | 仅 UUID（更简） |
| 传输层 | TCP/mKCP/WebSocket/gRPC 多样 | 任意传输 + TLS |
| 典型组合 | VMess + WebSocket + TLS | **VLESS + XTLS Vision/Reality** |
| 安全性 | 协议内加密可被识别 | 完全 TLS 伪装（Reality 下不可识别） |

## VMess 为什么被淘汰

2019 年北理工的论文证明：即使内容加密，VMess 的**流量特征**（握手模式、包大小分布）可以被机器学习识别——加密防内容不防"被看出是代理"。这直接催生了下一代的思路转变：**不再"加密代理流量"，而是"让流量变成普通 HTTPS"**。

## VLESS 的进化逻辑

VLESS 做了减法：

1. 剥掉 VMess 的加密层（反正外层还有 TLS，双层加密是浪费）
2. 认证极简（只验 UUID，无时间戳无额外指令）
3. 把伪装完全交给传输层——配合 XTLS Vision/Reality，流量和正常 HTTPS 访问真实网站**不可区分**

## 2027 年的实际形态

- **VMess**：仍存在于老订阅和历史节点中——能用但别新配
- **VLESS+Reality**：TCP 伪装天花板，目前最隐蔽的主流方案
- **VLESS+XTLS Vision**：Reality 的前代，部分场景仍在用
- 机场现在主要发 VLESS 系节点，VMess 多是兼容遗留

## 怎么选

- 机场给了什么就用什么——现代客户端都兼容两者
- 自建节点新部署：**直接 VLESS+Reality**，没有理由再上 VMess
- 客户端推荐：[AirLane](/download) 38+ 协议全支持，VLESS/VMess 节点混在同一个出口池里按流量分配

相关阅读：[Reality 是什么](/blog/what-is-vless-reality) · [2027 协议全景](/blog/vpn-protocols-2027) · [Hysteria2 vs VLESS Reality](/blog/hysteria2-vs-vless-reality)
