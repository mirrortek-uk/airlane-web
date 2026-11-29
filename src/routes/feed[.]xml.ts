import { createFileRoute } from "@tanstack/react-router";

const SITE = "https://www.airlane.cloud";

function esc(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function rfc822(iso: string): string {
  return new Date(iso).toUTCString();
}

export const Route = createFileRoute("/feed.xml")({
  server: {
    handlers: {
      GET: async () => {
        let items = "";
        try {
          const { fetchPosts } = await import("@/lib/blog");
          const { localizedCover } = await import("@/routes/blog.$slug");
          const posts = await fetchPosts();
          items = posts
            .filter((p) => p.published)
            .map((p) => {
              const cover = p.cover_url
                ? localizedCover(p.cover_url, "en", "png")
                : "";
              return `  <item>
    <title>${esc(p.title_en)}</title>
    <link>${SITE}/en/blog/${esc(p.slug)}</link>
    <guid isPermaLink="true">${SITE}/en/blog/${esc(p.slug)}</guid>
    <pubDate>${rfc822(p.published_at)}</pubDate>
    <description>${esc(p.summary_en)}</description>
    ${p.tags.map((t) => `<category>${esc(t)}</category>`).join("\n    ")}
    ${cover ? `<media:content url="${esc(cover)}" medium="image" type="image/png" width="1200" height="630"><media:title>${esc(p.title_en)}</media:title></media:content>` : ""}
  </item>`;
            })
            .join("\n");
        } catch {
          items = "";
        }

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"
     xmlns:media="http://search.yahoo.com/mrss/"
     xmlns:dc="http://purl.org/dc/elements/1.1/">
<channel>
  <title>AirLane Blog</title>
  <link>${SITE}/en/blog</link>
  <description>Proxy protocols, network routing, privacy engineering, and AirLane tutorials — bilingual deep-dives.</description>
  <language>en</language>
  <lastBuildDate>${rfc822(new Date().toISOString())}</lastBuildDate>
${items}
</channel>
</rss>`;

        return new Response(xml, {
          headers: {
            "content-type": "application/rss+xml; charset=utf-8",
            "cache-control": "public, max-age=300, s-maxage=3600",
          },
        });
      },
    },
  },
});
