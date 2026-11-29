import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useMatches,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { I18nProvider } from "@/i18n";
import { Toaster } from "@/components/ui/sonner";
import { canonical } from "@/lib/seo";
import { supabase } from "@/integrations/supabase/client";

const GA_ID =
  (import.meta.env["VITE_GA_MEASUREMENT_ID"] as string | undefined) ||
  (typeof process !== "undefined" ? process.env["VITE_GA_MEASUREMENT_ID"] : "") ||
  "G-Z48KK7JGBG";

const GTM_ID =
  (import.meta.env["VITE_GTM_ID"] as string | undefined) ||
  (typeof process !== "undefined" ? process.env["VITE_GTM_ID"] : "") ||
  "";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          This page didn't load
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Something went wrong on our end. You can try refreshing or head back home.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Try again
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-input bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { name: "baidu-site-verification", content: "codeva-x5V6tsl0Dl" },
      { name: "bytedance-verification-code", content: "gw3uc6nfyJGO5HiUvhhQ" },
      { name: "sogou_site_verification", content: "eHWJE28q1q" },
      { title: "AirLane｜可视化流量调度客户端" },
      {
        name: "description",
        content:
          "支持订阅链接导入、应用分流、多出口策略管理、多终端Mesh组网与路由规则配置。告别复杂YAML配置，可视化编排你的网络流量。",
      },
      { name: "author", content: "AirLane" },
      {
        name: "robots",
        content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      {
        property: "og:title",
        content: "AirLane｜可视化流量调度客户端",
      },
      {
        property: "og:description",
        content:
          "支持订阅链接导入、应用分流、多出口策略管理、多终端Mesh组网与路由规则配置。告别复杂YAML配置，可视化编排你的网络流量。",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: canonical("/") },
      { property: "og:site_name", content: "AirLane" },
      { property: "og:locale", content: "zh_CN" },
      { property: "og:image", content: canonical("/brand/og-image.png") },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:site", content: "@airlanecloud" },
      { name: "twitter:title", content: "AirLane｜可视化流量调度客户端" },
      {
        name: "twitter:description",
        content:
          "支持订阅链接导入、应用分流、多出口策略管理、多终端Mesh组网与路由规则配置。告别复杂YAML配置，可视化编排你的网络流量。",
      },
      { name: "twitter:image", content: canonical("/brand/og-image.png") },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "icon", type: "image/png", sizes: "192x192", href: "/favicon-192.png" },
      { rel: "icon", type: "image/png", sizes: "48x48", href: "/favicon-48.png" },
      { rel: "apple-touch-icon", sizes: "192x192", href: "/favicon-192.png" },
      { rel: "alternate", type: "application/rss+xml", title: "AirLane Blog", href: "/feed.xml" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap",
      },
    ],
    scripts: [
      ...(GTM_ID
        ? [
            {
              src: `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`,
              async: true,
            },
            {
              type: "text/javascript",
              children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());`,
            },
          ]
        : GA_ID
          ? [
              {
                src: `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`,
                async: true,
              },
              {
                type: "text/javascript",
                children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${GA_ID}");`,
              },
            ]
          : []),
      {
        type: "text/javascript",
        children: `(function(){var el=document.createElement("script");el.src="https://lf1-cdn-tos.bytegoofy.com/goofy/ttzz/push.js?6e895f7e62d42eef227e6ff26cfd4125c89e58d9d9edada312b745660308be8d65e0a2ada1d5e86b11e7de7c1a83287d04743a02fd1ee8dd8558a8cad50e91cb354f8c6f3f78e5fd97613c481f678e6d";el.id="ttzz";var s=document.getElementsByTagName("script")[0];s.parentNode.insertBefore(el,s);})(window)`,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const matches = useMatches();
  const isEnglish = matches.some((m) => m.pathname.startsWith("/en"));
  return (
    <html lang={isEnglish ? "en" : "zh-CN"}>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // Email confirmation / magic links can land on any page (older emails point
  // at the site root). The Supabase client is lazy, so unless something touches
  // it the #access_token fragment is never consumed and the session is lost.
  // Detect auth fragments here, wake the client, and route into /account.
  useEffect(() => {
    const url = window.location.href;
    const isRecovery = /type=recovery/.test(url);
    const hasAuthParams =
      url.includes("access_token") ||
      /[?&]code=/.test(url) ||
      /type=(signup|magiclink|invite|email)/.test(url);
    if (!hasAuthParams && !isRecovery) return;

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) return;
      if (isRecovery) {
        if (!window.location.pathname.startsWith("/reset-password")) {
          window.location.replace("/reset-password");
        }
      } else {
        window.location.replace("/account");
      }
    });
    // Instantiating the client triggers detectSessionInUrl processing.
    void supabase.auth.getSession();
    return () => sub.subscription.unsubscribe();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <Outlet />
        <Toaster position="top-center" richColors />
      </I18nProvider>
    </QueryClientProvider>
  );
}
