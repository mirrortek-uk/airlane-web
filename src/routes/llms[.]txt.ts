import { createFileRoute } from "@tanstack/react-router";

const SITE = "https://www.airlane.cloud";

const HEADER = `# AirLane

> AirLane is a modern network orchestration platform built on sing-box. It transforms traffic proxying into visual policy trees, decision tracing, exit pools, Mesh networking, and shared resource pools. Supports 38+ protocols including REALITY, Hysteria2, TUIC v5, AnyTLS, Snell v4, and WireGuard. Compatible with Clash/Mihomo ecosystem.

Full-text version: [llms-full.txt](${SITE}/llms-full.txt)

## Core Pages

- [AirLane Homepage](${SITE}/): Network orchestration platform overview
- [Download AirLane](${SITE}/download): Cross-platform client for Windows, macOS, Linux, Android, and iOS
- [Clash Alternative](${SITE}/clash-alternative): Why AirLane is a modern Clash alternative — comparison, migration, and feature differences
- [Mihomo Alternative](${SITE}/mihomo-alternative): Why AirLane is a modern Mihomo (Clash Meta) alternative — comparison and migration
- [Clash / Mihomo Migration](${SITE}/migration): Import existing subscriptions and configs
- [Account Center](${SITE}/account): Anonymous or registered identity, device pairing via pairing codes, plan quotas

## Documentation

- [AirLane Help Center](${SITE}/docs): Installation, protocols, policy orchestration, Mesh networking
- [Welcome to AirLane](${SITE}/docs/welcome): Product tour — dashboard, subscriptions, four-layer policy model, insights, diagnostic tools and settings, with FAQ
- [Quick Start](${SITE}/docs/quick-start): Add egress, create policies, verify with Decision Trace
- [Download & Install](${SITE}/docs/install): Platform installers for Windows, macOS, Linux, Android, iOS
- [Import a Subscription](${SITE}/docs/import-subscription): Subscription URL, Clash migration, manual import — dedup and region groups
- [Main Window Overview](${SITE}/docs/ui-overview): Module rail, dashboard cards, status bar and tray
- [Nodes & Subscriptions](${SITE}/docs/nodes): Node list, dedup, Clash migration report, snapshots, sharing and backup
- [Policy Tree](${SITE}/docs/policy-tree): Four-layer model — traffic, classifier, behavior, policy, exit pools
- [Rules](${SITE}/docs/rules): GEOSITE/GEOIP/remote/custom rulesets, priority, match simulation, hit analytics
- [Decision Tracing](${SITE}/docs/decision-trace): Hop-by-hop replay of every connection from entry to exit
- [Health & Self-healing](${SITE}/docs/health): Latency curves, P95, failover, network diagnostics, config self-check
- [Connections & Logs](${SITE}/docs/connections): Live connections, traffic ranking, attribution, core logs
- [Settings](${SITE}/docs/settings): General, network/TUN, DNS, core, profiles, identity, tray
- [Route AI via Asia](${SITE}/docs/scenario-ai): Pin AI services to an Asia exit pool in four steps
- [Streaming & Gaming](${SITE}/docs/scenario-streaming): Unlock regions for streaming, low-latency direct for games
- [TUN vs System Proxy](${SITE}/docs/scenario-tun): Two takeover modes compared and when to use each
- [DNS & Fake-IP](${SITE}/docs/scenario-dns): DNS profiles, Fake-IP, pollution detection, split-DNS
- [What is Mesh](${SITE}/docs/mesh-intro): Private device fabric — shared exits, interconnect, policy sync
- [Shared Resource Pool](${SITE}/docs/poolvip): PoolVIP VPS and residential-IP exits, quota by identity mode
- [Import PoolVIP Lines](${SITE}/docs/poolvip-import): Add pool lines to exit groups alongside subscriptions
- [Account Center](${SITE}/docs/account-center): Anonymous identities, login codes, device pairing, plan quotas
- [Can't Connect](${SITE}/docs/trouble-connect): Diagnostics-first checklist for connectivity failures
- [Site Won't Open](${SITE}/docs/trouble-site): Classification → DNS → exit debugging for single-site failures
- [Slow Speeds](${SITE}/docs/trouble-slow): Quantify latency, pool selectors, protocol choice
- [Platform FAQ](${SITE}/docs/trouble-platform): Windows/macOS/Android/iOS common issues
- [Supported Protocols](${SITE}/docs/ref-protocols): 38+ protocols — VLESS/Reality, Hysteria2, TUIC, Trojan, SS-2022, WireGuard
- [Rule Syntax](${SITE}/docs/ref-syntax): Match fields reference — domain, geosite, geoip, process_name, final
- [Changelog](${SITE}/docs/changelog): Release notes — v1.4 decision tracing and PoolVIP import
`;

const FOOTER = `
## Key Concepts

- **Policy Tree**: Visual decision relationships replacing config file syntax
- **Decision Trace**: Every network decision is traceable — see why traffic took a specific path
- **Exit**: Unified abstraction for network endpoints (VLESS, Shadowsocks, Hysteria2, WireGuard)
- **Exit Pool**: Resource pools with selection strategies (Latency Aware, Health Aware, Failover)
- **Exit Health**: Multi-dimensional health scoring (Reachability, Latency, Reliability, Transport Quality, Throughput, Service Capability)
- **Mesh**: Link multiple devices into a private network fabric
- **NodeFlow IR**: Intermediate representation connecting AirLane policy engine to sing-box runtime

## Optional

- [Privacy Policy](${SITE}/privacy): Data collection, anonymous identity, login codes
- [Terms of Service](${SITE}/terms): Usage terms and service scope
- [English Site](${SITE}/en/): Full English version of the site
`;

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        let blog = "";
        try {
          const { fetchPosts } = await import("@/lib/blog");
          const posts = await fetchPosts();
          const items = posts
            .filter((p) => p.published)
            .map(
              (p) =>
                `- [${p.title_en}](${SITE}/en/blog/${p.slug}): ${p.summary_en}`,
            )
            .join("\n");
          blog = `\n## Blog\n\n- [AirLane Blog Index](${SITE}/blog): All articles organized by sections, topics, and tags\n${items}\n`;
        } catch {
          blog = `\n## Blog\n\n- [AirLane Blog Index](${SITE}/blog): All articles organized by sections, topics, and tags\n`;
        }

        const date = new Date().toISOString().slice(0, 10);
        const text =
          HEADER.replace(
            "Full-text version:",
            `Last updated: ${date}. Full-text version:`,
          ) + blog + FOOTER;

        return new Response(text, {
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=300, s-maxage=3600",
          },
        });
      },
    },
  },
});
