import { supabase } from "@/integrations/supabase/client";

export type BlogPost = {
  id: string;
  slug: string;
  title_zh: string;
  title_en: string;
  summary_zh: string;
  summary_en: string;
  body_zh: string;
  body_en: string;
  cover_url: string;
  tags: string[];
  published: boolean;
  published_at: string;
};

const COLUMNS =
  "id, slug, title_zh, title_en, summary_zh, summary_en, body_zh, body_en, cover_url, tags, published, published_at";

function liveFilter() {
  return new Date().toISOString();
}

export async function fetchPosts(includeScheduled = false): Promise<BlogPost[]> {
  let q = supabase
    .from("blog_posts")
    .select(COLUMNS)
    .order("published_at", { ascending: false });
  if (!includeScheduled) q = q.lte("published_at", liveFilter());
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as BlogPost[];
}

export async function fetchPostBySlug(
  slug: string,
  includeScheduled = false,
): Promise<BlogPost | null> {
  let q = supabase.from("blog_posts").select(COLUMNS).eq("slug", slug);
  if (!includeScheduled) q = q.lte("published_at", liveFilter());
  const { data, error } = await q.single();
  if (error) {
    if (error.code === "PGRST116") return null;
    throw error;
  }
  return data as BlogPost;
}

export const blogQueries = {
  posts: () => ({ queryKey: ["blog_posts"], queryFn: () => fetchPosts() }),
  adminPosts: () => ({
    queryKey: ["blog_posts", "admin"],
    queryFn: () => fetchPosts(true),
  }),
  post: (slug: string) => ({
    queryKey: ["blog_posts", slug],
    queryFn: () => fetchPostBySlug(slug),
  }),
  adminPost: (slug: string) => ({
    queryKey: ["blog_posts", "admin", slug],
    queryFn: () => fetchPostBySlug(slug, true),
  }),
};
