import fs from "fs";
import path from "path";
import { isFeaturePost, isValidAffiliateUrl, isVrPost, parsePriceInfo } from "./postUtils";

export interface PostSummary {
  id: string;
  hinban?: string;
  title: string;
  review: string;
  image: string;
  sample_images?: string[];
  sample_movie_url?: string;
  affiliate_url: string;
  is_feature?: boolean;
  is_vr?: boolean;
  genres: string[];
  actresses: string[];
  maker: string;
  volume?: string;
  price?: string;
  price_min?: number | null;
  list_price_min?: number | null;
  is_sale?: boolean;
  price_display?: string;
  list_price_display?: string;
  date: string;
  posted_at?: string;
  release_date?: string;
  labels: string[];
}

export interface PostDetail extends PostSummary {
  content?: string;
}

let cachedSummaryPosts: PostSummary[] | null = null;
const postDetailCache = new Map<string, PostDetail>();

export function getAllSummaryPosts(): PostSummary[] {
  if (cachedSummaryPosts) return cachedSummaryPosts;

  const postsJsonPath = path.join(process.cwd(), "public", "data", "posts.json");
  if (fs.existsSync(postsJsonPath)) {
    try {
      cachedSummaryPosts = JSON.parse(fs.readFileSync(postsJsonPath, "utf-8")) as PostSummary[];
      return cachedSummaryPosts;
    } catch (e) {
      console.error("Failed to parse public/data/posts.json:", e);
    }
  }

  const postsDir = path.join(process.cwd(), "src", "data", "posts");
  if (!fs.existsSync(postsDir)) {
    cachedSummaryPosts = [];
    return [];
  }

  const files = fs.readdirSync(postsDir).filter((f) => f.endsWith(".json"));
  const posts: PostSummary[] = [];
  for (const file of files) {
    try {
      const p = JSON.parse(fs.readFileSync(path.join(postsDir, file), "utf-8")) as any;
      if (!p) continue;
      if (!p.id) p.id = file.replace(/\.json$/, "");
      const feat = isFeaturePost(p);
      const aff = String(p.affiliate_url || p.affiliateUrl || "").trim();
      if (!feat && !isValidAffiliateUrl(aff)) continue;
      const pInfo = parsePriceInfo(p);
      let shortReview = "";
      if (p.review) {
        shortReview = String(p.review).replace(/<[^>]*>?/gm, "").trim().slice(0, 120);
        if (String(p.review).length > 120) shortReview += "...";
      }
      posts.push({
        id: p.id,
        hinban: p.hinban || "",
        title: p.title || "",
        review: shortReview,
        image: p.image || p.imageUrl || "",
        affiliate_url: isValidAffiliateUrl(aff) ? aff : "",
        is_feature: feat,
        is_vr: isVrPost(p),
        genres: p.genres || [],
        actresses: Array.isArray(p.actresses) && p.actresses.length > 0
          ? p.actresses.flatMap((a: string) => String(a).split(/[,、]/).map((s: string) => s.trim()).filter(Boolean))
          : (typeof p.actress === "string" && p.actress.trim()
            ? p.actress.split(/[,、]/).map((s: string) => s.trim()).filter(Boolean)
            : []),
        maker: p.maker || "",
        volume: p.volume || "",
        price: p.price || "",
        price_min: pInfo.priceMin,
        list_price_min: pInfo.listPriceMin,
        is_sale: pInfo.isSale,
        price_display: pInfo.priceDisplay,
        list_price_display: pInfo.listPriceDisplay,
        date: p.date || "",
        posted_at: p.posted_at || (p.date ? String(p.date).split(" ")[0] : ""),
        release_date: p.release_date || (p.date ? String(p.date).split(" ")[0] : ""),
        labels: p.labels || (p.label ? [p.label] : []),
      });
    } catch {}
  }

  posts.sort((a, b) => new Date(b.posted_at || b.date || 0).getTime() - new Date(a.posted_at || a.date || 0).getTime());
  cachedSummaryPosts = posts;
  return cachedSummaryPosts;
}

export function getPostById(id: string): PostDetail | null {
  if (postDetailCache.has(id)) return postDetailCache.get(id)!;
  const filePath = path.join(process.cwd(), "src", "data", "posts", `${id}.json`);
  if (!fs.existsSync(filePath)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(filePath, "utf-8")) as any;
    const aff = String(raw.affiliate_url || raw.affiliateUrl || "").trim();
    const feat = isFeaturePost(raw);
    const pInfo = parsePriceInfo(raw);
    const detail: PostDetail = {
      id: raw.id || id,
      hinban: raw.hinban || "",
      title: raw.title || "",
      review: raw.review || raw.content || "",
      image: raw.image || raw.imageUrl || "",
      sample_images: raw.sample_images || raw.sampleImages || [],
      sample_movie_url: raw.sample_movie_url || raw.sampleMovie || "",
      affiliate_url: isValidAffiliateUrl(aff) ? aff : "",
      is_feature: feat,
      is_vr: isVrPost(raw),
      genres: raw.genres || [],
      actresses: Array.isArray(raw.actresses) && raw.actresses.length > 0
        ? raw.actresses.flatMap((a: string) => String(a).split(/[,、]/).map((s: string) => s.trim()).filter(Boolean))
        : (typeof raw.actress === "string" && raw.actress.trim()
          ? raw.actress.split(/[,、]/).map((s: string) => s.trim()).filter(Boolean)
          : []),
      maker: raw.maker || "",
      volume: raw.volume || "",
      price: raw.price || "",
      price_min: pInfo.priceMin,
      list_price_min: pInfo.listPriceMin,
      is_sale: pInfo.isSale,
      price_display: pInfo.priceDisplay,
      list_price_display: pInfo.listPriceDisplay,
      date: raw.date || "",
      posted_at: raw.posted_at || (raw.date ? String(raw.date).split(" ")[0] : ""),
      release_date: raw.release_date || (raw.date ? String(raw.date).split(" ")[0] : ""),
      labels: raw.labels || (raw.label ? [raw.label] : []),
    };
    postDetailCache.set(id, detail);
    return detail;
  } catch (e) {
    console.error(`Failed to read post ${id}:`, e);
    return null;
  }
}

export function getRelatedPosts(currentPost: { id: string; actresses?: string[]; genres?: string[]; maker?: string }, limit = 3): PostSummary[] {
  const all = getAllSummaryPosts();
  const scored: { post: PostSummary; score: number }[] = [];
  const curAct = currentPost.actresses || [];
  const curGen = currentPost.genres || [];

  for (const p of all) {
    if (p.id === currentPost.id || !isValidAffiliateUrl(p.affiliate_url)) continue;
    let score = 0;
    if (curAct.length > 0 && p.actresses?.some((a) => curAct.includes(a))) score += 10;
    if (curGen.length > 0 && p.genres) {
      for (const g of curGen) {
        if (p.genres.includes(g)) score += 2;
      }
    }
    if (currentPost.maker && p.maker === currentPost.maker) score += 3;
    if (score > 0) scored.push({ post: p, score });
  }

  scored.sort((a, b) => b.score - a.score);
  const res = scored.slice(0, limit).map((s) => s.post);
  if (res.length < limit) {
    for (const p of all) {
      if (p.id === currentPost.id || !isValidAffiliateUrl(p.affiliate_url) || res.some((r) => r.id === p.id)) continue;
      res.push(p);
      if (res.length >= limit) break;
    }
  }
  return res;
}

export function getAllPostIds(): string[] {
  return getAllSummaryPosts().map((p) => p.id);
}
