export interface PriceFields {
  price?: string;
  price_min?: number | null;
  list_price_min?: number | null;
  is_sale?: boolean;
  price_display?: string;
  list_price_display?: string;
}

export function isValidAffiliateUrl(url?: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  const s = url.trim();
  if (!s || s === "#" || s === "/") return false;
  if (!/^https?:\/\//i.test(s)) return false;
  if (/^https?:\/\/(?:www\.|al\.)?(?:dmm|fanza)\.co\.jp\/?$/i.test(s)) return false;
  if (/af_id=(?:&|$)/i.test(s)) return false;
  return true;
}

export function isFeaturePost(post: { id?: string; is_feature?: boolean; category?: string }): boolean {
  if (post.is_feature) return true;
  if (post.category === "feature" || post.category === "特集") return true;
  return Boolean(post.id && (post.id.startsWith("feature_") || post.id.startsWith("feature-")));
}

export function isVrPost(post: { id?: string; title?: string; genres?: string[]; is_vr?: boolean }): boolean {
  if (post.is_vr) return true;
  const t = (post.title || "").toUpperCase();
  if (t.includes("【VR】") || t.includes("[VR]") || t.includes("8KVR") || /\bVR\b/.test(t)) return true;
  if ((post.genres || []).some((g) => g.toUpperCase().includes("VR"))) return true;
  return false;
}

export function parsePriceInfo(post: PriceFields): {
  priceMin: number | null;
  listPriceMin: number | null;
  isSale: boolean;
  priceDisplay: string;
  listPriceDisplay: string;
} {
  if (post.price_display && post.price_min && post.price_min > 0) {
    return {
      priceMin: post.price_min,
      listPriceMin: post.list_price_min || post.price_min,
      isSale: Boolean(post.is_sale && post.list_price_min && post.list_price_min > post.price_min),
      priceDisplay: post.price_display,
      listPriceDisplay: post.list_price_display || "",
    };
  }
  const raw = (post.price || "").trim();
  if (!raw || raw.includes("準ずる") || raw === "不明") {
    return { priceMin: null, listPriceMin: null, isSale: false, priceDisplay: "", listPriceDisplay: "" };
  }
  const m = raw.replace(/,/g, "").match(/(\d+)/);
  if (!m) {
    return { priceMin: null, listPriceMin: null, isSale: false, priceDisplay: "", listPriceDisplay: "" };
  }
  const num = parseInt(m[1], 10);
  if (!num || num <= 0) {
    return { priceMin: null, listPriceMin: null, isSale: false, priceDisplay: "", listPriceDisplay: "" };
  }
  const hasTilde = raw.includes("~") || raw.includes("〜");
  return {
    priceMin: num,
    listPriceMin: num,
    isSale: false,
    priceDisplay: `${num.toLocaleString("ja-JP")}円${hasTilde ? "〜" : ""}`,
    listPriceDisplay: "",
  };
}

export function getPurchaseCtaLabel(post: PriceFields): string {
  const info = parsePriceInfo(post);
  if (info.isSale && info.priceDisplay && info.listPriceDisplay) {
    return `FANZAで${info.priceDisplay}で購入する（通常${info.listPriceDisplay}）`;
  }
  if (info.priceDisplay) {
    return `FANZAで${info.priceDisplay}で購入する`;
  }
  return "FANZAで価格を確認して購入する";
}

export function getCardCtaLabel(post: PriceFields): string {
  const info = parsePriceInfo(post);
  if (info.priceDisplay) {
    return `${info.priceDisplay}で購入`;
  }
  return "FANZAで購入";
}

export function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return "";
  return dateStr.split(" ")[0].split("T")[0];
}
