import { createFileRoute, Link, notFound, useMatches, useParams } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ChevronLeft } from "lucide-react";

import { useI18n } from "@/i18n";
import { blogQueries, fetchPostBySlug, type BlogPost } from "@/lib/blog";
import { displayTags } from "@/lib/blog-taxonomy";
import { docLang, pick } from "@/lib/docs";
import { canonical, blogPostSchema, breadcrumbSchema, jsonLd, organizationSchema } from "@/lib/seo";
import { useLocalePrefix } from "@/lib/locale-link";

// Static metadata for known blog posts (fallback when the loader has no data)
export const POST_META: Record<string, { title_zh: string; title_en: string; summary_zh: string; summary_en: string }> = {
  "hello-airlane": {
    title_zh: "AirLane 1.0：从流量代理到网络编排",
    title_en: "AirLane 1.0: From Traffic Proxy to Network Orchestration",
    summary_zh: "为什么我们要从零重建一个客户端：策略树、决策追踪、Mesh 组网与共享资源池。AirLane 1.0 从流量代理走向网络编排。",
    summary_en: "Why we rebuilt a client from scratch: policy trees, decision traces, exit pools, mesh networking, and a shared resource pool. AirLane 1.0 moves from traffic proxying to network orchestration.",
  },
  "singbox-vs-clash-mihomo": {
    title_zh: "Sing-Box vs Clash Mihomo：别再只比速度，现代网络编排的真正内核选型逻辑",
    title_en: "Sing-Box vs Clash Mihomo: Stop Comparing Speed — The Real Core Selection Logic for Modern Network Orchestration",
    summary_zh: "在网络代理与流量调度工具的圈子里，到底选 sing-box 还是 Mihomo？本文结合 AirLane 产品研发实践，完整拆解两大内核的核心差异，讲清为什么顶级网络编排产品都坚定选择 sing-box 作为底层数据面。",
    summary_en: "sing-box or Mihomo? This article dissects the core differences between the two engines based on AirLane's R&D experience, explaining why top-tier network orchestration products firmly choose sing-box as the underlying data plane.",
  },
  "airlane-vs-clash-smarter-proxy-client": {
    title_zh: "AirLane vs Clash：面向现代网络路由的下一代智能代理客户端",
    title_en: "AirLane vs Clash: A Smarter Rule-Based Proxy Client for Modern Network Routing",
    summary_zh: "如果你正在寻找一款支持 rule-based routing、split tunneling、subscription URL、multi-protocol proxy、TUN mode 和 application-based routing 的代理客户端，却厌倦了手动维护规则和节点——这篇文章讲清楚现有工具解决了什么，以及下一代工具应该长什么样。",
    summary_en: "If you are looking for a proxy client that supports rule-based routing, split tunneling, subscription URLs, multi-protocol proxy, TUN mode, and application-based routing — but are tired of manually maintaining rules and nodes — this article explains what existing tools solved and what the next generation should look like.",
  },
  "what-is-quic": {
    title_zh: "什么是 QUIC？为什么 AirLane 选择基于 QUIC 的代理协议",
    title_en: "What is QUIC? Why AirLane Chooses QUIC-Based Proxy Protocols",
    summary_zh: "QUIC 是什么？为什么 AirLane 选择基于 QUIC 的代理协议？本文全面讲解 QUIC 的工作原理、核心优势（1-RTT 握手、无队头阻塞、连接迁移、内置加密），以及 Hysteria2 和 TUIC v5 在 AirLane 中的实际应用。",
    summary_en: "What is QUIC? Why does AirLane choose QUIC-based proxy protocols? This article covers QUIC's working principles, core advantages (1-RTT handshake, no head-of-line blocking, connection migration, built-in encryption), and practical use of Hysteria2 and TUIC v5 in AirLane.",
  },
  "dns-anycast-explained": {
    title_zh: "DNS 解析中的 Anycast 技术：原理与优势",
    title_en: "Anycast in DNS Resolution: Principles and Advantages",
    summary_zh: "Anycast 技术将一个 IP 地址分配给多个地理位置不同的服务器，通过 BGP 路由协议自动选择最近节点响应 DNS 查询。本文讲解 Anycast 的原理、四大优势（低延迟、负载均衡、抗 DDoS、高可用），以及它与 AirLane 出口池设计的相通理念。",
    summary_en: "Anycast assigns one IP address to multiple servers in different locations, using BGP routing to automatically select the nearest node for DNS queries. This article explains Anycast principles, four key advantages, and its shared philosophy with AirLane's Exit Pool design.",
  },
  "china-vpn-recommendations-2026": {
    title_zh: "2026 中国 VPN 推荐：最新实测稳定翻墙软件精选（持续更新）",
    title_en: "Best VPNs for China in 2026: Tested & Working Picks (Continuously Updated)",
    summary_zh: "基于中国大陆网络环境的长期实测：StrongVPN、ExpressVPN、MirrorSpeed（免费不限流量）、PureVPN、Surfshark 等中国可用 VPN 横评，附机场客户端 AirLane 推荐、翻墙避坑指南与常见故障排查。",
    summary_en: "Long-term real-world tests on mainland China networks: StrongVPN, ExpressVPN, MirrorSpeed (free & unlimited), PureVPN, Surfshark and more compared — plus the AirLane airport client, circumvention pitfalls, and troubleshooting.",
  },
  "us-work-environment": {
    title_zh: "如何使用 AirLane 搭建一台位置在美国的工作电脑",
    title_en: "How to Build a US-Located Work Computer with AirLane",
    summary_zh: "用 AirLane TUN + 美国 Exit 把网络出口位置变成美国：IP、DNS、IPv6、WebRTC 全走美国，配合系统地区、独立浏览器 Profile 和新账号，五层一致的虚拟位置环境，适合 Claude、Google 等需要稳定美国 IP 的场景。",
    summary_en: "Turn your network egress location into the US with AirLane TUN + a US exit: IP, DNS, IPv6 and WebRTC all route through the US, aligned with system region, a clean browser profile and a fresh account — a consistent virtual-location environment for Claude, Google and other US-only services.",
  },
  "socks5-vs-vps-vpn": {
    title_zh: "如何选择代理类型：SOCKS5 还是自建 VPS VPN 代理服务器",
    title_en: "SOCKS5 Proxy or a Self-Hosted VPS VPN? How to Choose",
    summary_zh: "SOCKS5 是应用层代理，VPN/TUN 是设备级接管。对比两者在浏览器、全局流量、手机 App、DNS、UDP、分流上的差异，以及 PoolVIP 如何把同一个 VPS 包装成多种出口资源。",
    summary_en: "SOCKS5 is an app-level proxy; VPN/TUN is device-level takeover. Compare both across browsers, global traffic, mobile apps, DNS, UDP and split routing — plus how PoolVIP can turn one VPS into multiple exit types.",
  },
  "proxy-protocol-evolution": {
    title_zh: "代理协议前世今生：从 Shadowsocks 到 VLESS + Reality",
    title_en: "The Evolution of Proxy Protocols: From Shadowsocks to VLESS + Reality",
    summary_zh: "代理协议的完整族谱：企业 VPN→Shadowsocks→V2Ray/VMess→Xray/Reality→QUIC 独立军→sing-box/mihomo 通用内核。分清'框架载协议'与'独立协议'两棵树，看懂十五年演化规律——以及为什么 AirLane 能胜任各种复杂环境。",
    summary_en: "The full lineage of proxy protocols: enterprise VPNs, Shadowsocks, V2Ray/VMess, Xray/Reality, the QUIC independents, and universal cores like sing-box/mihomo. Two trees — frameworks that carry protocols vs standalone protocols — and why AirLane thrives in any network.",
  },
  "best-free-vpn-2027": {
    title_zh: "2027 年最好的免费 VPN：7 款真免费、不卖数据的实测榜单",
    title_en: "The Best Free VPNs of 2027: 7 Genuinely Free, Trustworthy Picks Tested",
    summary_zh: "免费 VPN 90% 是坑。这份榜只收真免费、商业模式透明的 7 款：MirrorSpeed 免费不限流量（国内可用）、AirLane 匿名模式资源池配额、ProtonVPN Free、Windscribe 等。",
    summary_en: "90% of free VPNs are traps. Only 7 genuinely free, transparent picks made the list: MirrorSpeed unlimited free (works in China), AirLane anonymous-mode quota, ProtonVPN Free, Windscribe and more.",
  },
  "vpn-protocols-2027": {
    title_zh: "2027 年最流行的 VPN 翻墙协议：从 OpenVPN 到 Reality 全解析",
    title_en: "The Most Popular VPN & Proxy Protocols of 2027: From OpenVPN to Reality",
    summary_zh: "VPN、代理、Tor 的区别；传统协议为什么出局；SS→SSR→VMess→Trojan→VLESS→Reality→Hysteria2/TUIC 逐一详解；2027 双王：Reality 伪装 + Hysteria2 速度。",
    summary_en: "VPN vs proxy vs Tor; why classic protocols failed; SS→SSR→VMess→Trojan→VLESS→Reality→Hysteria2/TUIC explained; 2027's dual champions: Reality stealth and Hysteria2 speed.",
  },
  "gfw-basics-2027": {
    title_zh: "2027 年科学上网基础知识：防火墙原理、协议演进与工具选择",
    title_en: "Circumvention Basics 2027: How the Firewall Works, Protocols, and Tool Choices",
    summary_zh: "防火墙怎么拦你（DNS 污染/IP 封锁/SNI 探测/连接重置）、SS 到 Reality 的协议演进、2027 年工具怎么选——无订阅用 MirrorSpeed，有机场用 AirLane。",
    summary_en: "How the GFW blocks you (DNS poisoning, IP blocking, SNI/DPI, resets), the SS-to-Reality protocol evolution, and which tool to pick in 2027: MirrorSpeed without a subscription, AirLane with one.",
  },
  "v2ray-alternatives-2027": {
    title_zh: "2027 年 v2ray 平替软件推荐：机场首选 AirLane，开箱即用 MirrorSpeed",
    title_en: "Best v2ray Alternatives in 2027: AirLane for Subscriptions, MirrorSpeed Out of the Box",
    summary_zh: "找 v2rayNG / v2ray 平替？按需求两分：有机场订阅首选 AirLane（sing-box、38+ 协议、策略树、决策追踪），没订阅开箱即用选 MirrorSpeed（免费不限流量）。附 Android/iOS/桌面全平台备选清单与订阅迁移指南。",
    summary_en: "Looking for a v2rayNG / v2ray replacement? Two answers: with a subscription pick AirLane (sing-box, 38+ protocols, policy tree, decision tracing); without one pick MirrorSpeed (free unlimited VPN). Per-OS alternatives and migration notes included.",
  },
  "flclash-vs-airlane": {
    title_zh: "FlClash vs AirLane：同为规则代理客户端，差在哪一层",
    title_en: "FlClash vs AirLane: Two Rule-Based Clients, Two Different Layers",
    summary_zh: "客观对比 FlClash 与 AirLane：开源轻量的 mihomo 经典客户端 vs sing-box 上的四层策略树编排平台。调度模型、可观测性、出口健康、Mesh 与资源池逐项拆解——以及 FlClash 依然更强的地方。",
    summary_en: "An honest FlClash vs AirLane comparison: the open-source lightweight mihomo client vs the sing-box orchestration platform with a four-layer policy tree. Routing model, observability, exit health, Mesh and resource pool — plus where FlClash still wins.",
  },
  "hysteria2-vs-vless-reality": {
    title_zh: "Hysteria2 vs VLESS Reality：翻墙协议到底怎么选？",
    title_en: "Hysteria2 vs VLESS Reality: Which Proxy Protocol Should You Choose?",
    summary_zh: "Hysteria2（QUIC/UDP，速度优先）对比 VLESS+Reality（TCP/TLS 伪装，隐蔽优先）：传输层、隐蔽性、速度、弱网、移动体验、部署成本六维对比与按场景选择建议——以及为什么 AirLane 让你不用二选一。",
    summary_en: "Hysteria2 (QUIC/UDP, speed-first) vs VLESS+Reality (TCP/TLS camouflage, stealth-first): a six-dimension comparison with scenario-based recommendations — and why AirLane means you don't have to choose.",
  },
};

export type BlogSlugLoaderData = { post: BlogPost | null };

async function loadPost(slug: string): Promise<BlogSlugLoaderData> {
  const post = await fetchPostBySlug(slug);
  if (!post) throw notFound();
  return { post };
}

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => loadPost(params.slug),
  head: ({ params, loaderData }) => {
    const post = (loaderData as BlogSlugLoaderData | undefined)?.post;
    const meta = POST_META[params.slug];
    const title = post?.title_zh || meta?.title_zh || params.slug;
    const desc = post?.summary_zh || meta?.summary_zh || "AirLane 博客文章";
    const postUrl = canonical(`/blog/${params.slug}`);
    return {
      meta: [
        { title: `${title} | AirLane 博客` },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: postUrl },
        { property: "og:site_name", content: "AirLane" },
        { property: "og:locale", content: "zh_CN" },
        ...(post
          ? [
              { property: "article:published_time", content: post.published_at },
              ...(post.cover_url
                ? [{ property: "og:image", content: canonical(localizedCover(post.cover_url, "zh", "png")) }]
                : []),
            ]
          : []),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
      ],
      links: [
        { rel: "canonical", href: postUrl },
        { rel: "alternate", hrefLang: "zh-CN", href: canonical(`/blog/${params.slug}`) },
        { rel: "alternate", hrefLang: "en", href: canonical(`/en/blog/${params.slug}`) },
        { rel: "alternate", hrefLang: "x-default", href: canonical(`/blog/${params.slug}`) },
      ],
      scripts: post
        ? [
            {
              type: "application/ld+json",
              children: jsonLd([
                organizationSchema("zh-CN"),
                blogPostSchema({
                  slug: params.slug,
                  title: post.title_zh,
                  description: post.summary_zh,
                  datePublished: post.published_at,
                  tags: post.tags,
                  locale: "zh-CN",
                }),
                breadcrumbSchema([
                  { name: "首页", url: canonical("/") },
                  { name: "博客", url: canonical("/blog") },
                  { name: post.title_zh, url: postUrl },
                ]),
              ]),
            },
          ]
        : [],
    };
  },
  component: BlogPostView,
});

export function localizedCover(url: string, lang: string, ext = "svg"): string {
  return url.replace(/cover\.(zh|en)\.svg$/, `cover.${lang}.${ext}`);
}

export function BlogPostView() {
  const { slug } = useParams({ strict: false }) as { slug: string };
  const { locale, t } = useI18n();
  const lang = docLang(locale);
  const matches = useMatches();
  const loaderPost =
    (matches[matches.length - 1]?.loaderData as BlogSlugLoaderData | undefined)?.post ?? null;
  const posts = useQuery(blogQueries.posts());
  const post = loaderPost ?? (posts.data ?? []).find((p) => p.slug === slug) ?? null;
  const lp = useLocalePrefix();

  if (posts.isLoading && !loaderPost) {
    return <p className="text-muted-foreground">{t("common.loading")}</p>;
  }

  if (!post) {
    return (
      <div>
        <h1 className="font-display text-3xl">
          {lang === "zh" ? "找不到这篇文章" : "Post not found"}
        </h1>
        <Link to={`${lp}/blog`} className="mt-4 inline-block text-brand hover:underline">
          {lang === "zh" ? "返回博客" : "Back to blog"}
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-3xl">
      <Link
        to={`${lp}/blog`}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition"
      >
        <ChevronLeft className="size-3.5" />
        {lang === "zh" ? "返回博客" : "Back to blog"}
      </Link>

      <div className="mt-6 flex flex-wrap items-center gap-3 text-xs font-mono text-muted-foreground">
        <time dateTime={post.published_at}>
          {new Date(post.published_at).toLocaleDateString()}
        </time>
        {displayTags(post).map((tag) => (
          <span key={tag} className="rounded-full bg-brand/10 text-brand px-2.5 py-0.5">
            {tag}
          </span>
        ))}
      </div>

      <h1 className="mt-3 font-display text-4xl tracking-tight leading-tight">
        {pick(post, "title", lang)}
      </h1>
      <p className="mt-3 text-lg text-muted-foreground leading-relaxed">
        {pick(post, "summary", lang)}
      </p>

      {post.cover_url ? (
        <img
          src={localizedCover(post.cover_url, lang)}
          alt={pick(post, "title", lang)}
          className="mt-8 w-full rounded-2xl border border-ink/10"
          loading="lazy"
        />
      ) : null}

      <div className="markdown-body mt-8">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{pick(post, "body", lang)}</ReactMarkdown>
      </div>

      <nav
        aria-label={lang === "zh" ? "相关工具" : "Related tools"}
        className="mt-12 rounded-2xl border border-ink/10 bg-white/60 p-6"
      >
        <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          {lang === "zh" ? "相关工具" : "Related tools"}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <Link to={`${lp}/download`} className="text-brand hover:underline">
            {lang === "zh" ? "下载 AirLane" : "Download AirLane"}
          </Link>
          <Link to={`${lp}/clash-alternative`} className="text-brand hover:underline">
            {lang === "zh" ? "最好用的 Clash 替代" : "Best Clash Alternative"}
          </Link>
          <Link to={`${lp}/sing-box-gui`} className="text-brand hover:underline">
            {lang === "zh" ? "最好用的 Sing-box GUI" : "Best Sing-box GUI"}
          </Link>
          <Link to={`${lp}/migration`} className="text-brand hover:underline">
            {lang === "zh" ? "迁移指南" : "Migration guide"}
          </Link>
        </div>
      </nav>
    </article>
  );
}
