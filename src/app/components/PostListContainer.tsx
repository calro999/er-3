"use client";

import { useState, useEffect, useMemo } from "react";
import AmateurBanner from "./AmateurBanner";
import { PostSummary } from "@/lib/posts";
import {
  formatDisplayDate,
  getCardCtaLabel,
  isFeaturePost,
  isValidAffiliateUrl,
  isVrPost,
  parsePriceInfo,
} from "@/lib/postUtils";

interface PostListContainerProps {
  initialPosts: PostSummary[];
}

export default function PostListContainer({ initialPosts }: PostListContainerProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedGenre, setSelectedGenre] = useState<string>("すべて");
  const [selectedActress, setSelectedActress] = useState<string>("すべて");
  const [vrFilter, setVrFilter] = useState<"all" | "standard" | "vr">("all");
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);

  const allGenres = useMemo(
    () => ["すべて", ...Array.from(new Set(initialPosts.flatMap((p) => p.genres || [])))],
    [initialPosts]
  );
  const allActresses = useMemo(
    () => ["すべて", ...Array.from(new Set(initialPosts.flatMap((p) => p.actresses || []))).filter(Boolean)],
    [initialPosts]
  );

  const filteredPosts = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return initialPosts.filter((post) => {
      const matchesSearch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.review.toLowerCase().includes(q) ||
        post.maker.toLowerCase().includes(q) ||
        (post.hinban && post.hinban.toLowerCase().includes(q));

      const matchesGenre = selectedGenre === "すべて" || post.genres?.includes(selectedGenre);
      const matchesActress = selectedActress === "すべて" || post.actresses?.includes(selectedActress);
      const vr = isVrPost(post);
      const matchesVr = vrFilter === "all" || (vrFilter === "vr" ? vr : !vr);

      return matchesSearch && matchesGenre && matchesActress && matchesVr;
    });
  }, [initialPosts, searchQuery, selectedGenre, selectedActress, vrFilter]);

  const [visibleCount, setVisibleCount] = useState<number>(48);

  useEffect(() => {
    setVisibleCount(48);
  }, [searchQuery, selectedGenre, selectedActress, vrFilter]);

  const displayedPosts = filteredPosts.slice(0, visibleCount);
  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedGenre !== "すべて" ||
    selectedActress !== "すべて" ||
    vrFilter !== "all";

  return (
    <div className="space-y-8 md:space-y-12">
      {/* 検索・絞り込みパネル */}
      <section className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between md:hidden">
          <span className="text-xs font-bold text-slate-600">検索フィルター</span>
          <button
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="text-xs font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-lg border border-rose-100 cursor-pointer"
          >
            {isFilterOpen ? "閉じる" : "フィルターを表示"}
          </button>
        </div>

        <div className={`grid grid-cols-1 md:grid-cols-4 gap-4 ${isFilterOpen ? "block" : "hidden md:grid"}`}>
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">キーワード検索</label>
            <input
              type="text"
              placeholder="作品名、女優、品番、メーカー..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-rose-500 transition"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">ジャンル</label>
            <select
              value={selectedGenre}
              onChange={(e) => setSelectedGenre(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:border-rose-500 transition cursor-pointer"
            >
              {allGenres.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">出演女優</label>
            <select
              value={selectedActress}
              onChange={(e) => setSelectedActress(e.target.value)}
              className="w-full text-xs bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:outline-none focus:border-rose-500 transition cursor-pointer"
            >
              {allActresses.map((act) => (
                <option key={act} value={act}>{act}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">形式（通常 / VR）</label>
            <div className="grid grid-cols-3 gap-1 bg-slate-50 p-1 rounded-xl border border-slate-200">
              {[
                { key: "all", label: "すべて" },
                { key: "standard", label: "通常動画" },
                { key: "vr", label: "VR専用" },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setVrFilter(opt.key as "all" | "standard" | "vr")}
                  className={`text-[11px] font-bold py-1.5 rounded-lg transition cursor-pointer ${
                    vrFilter === opt.key
                      ? "bg-pink-600 text-white shadow-sm"
                      : "text-slate-600 hover:bg-slate-200/60"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center justify-between text-xs pt-3 border-t border-slate-100">
            <span className="text-slate-500">
              該当作品: <strong className="text-rose-600">{filteredPosts.length}</strong> 件
            </span>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedGenre("すべて");
                setSelectedActress("すべて");
                setVrFilter("all");
              }}
              className="text-rose-600 font-bold hover:text-rose-500 cursor-pointer"
            >
              条件をクリア ×
            </button>
          </div>
        )}
      </section>

      {/* 記事一覧グリッド */}
      {filteredPosts.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-slate-200 rounded-2xl bg-white">
          <p className="text-slate-400 text-xs">該当するレビュー記事はありません。</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {(() => {
            const list: React.ReactNode[] = [];
            const mobileBanners = [
              { affiliateId: "onchan555-008", bannerId: "1082_300_250" },
              { affiliateId: "onchan555-008", bannerId: "377_300_250" },
              { affiliateId: "onchan555-008", bannerId: "75_300_250" },
              { affiliateId: "onchan555-008", bannerId: "68_300_250" },
              { affiliateId: "onchan555-008", bannerId: "1980_300_250" },
              { affiliateId: "onchan555-008", bannerId: "1506_300_250" },
            ];

            displayedPosts.forEach((post, index) => {
              const feat = isFeaturePost(post);
              const vr = isVrPost(post);
              const hasValidAff = isValidAffiliateUrl(post.affiliate_url);
              const priceInfo = parsePriceInfo(post);
              const displayDate = formatDisplayDate(post.posted_at || post.date);

              list.push(
                <article
                  key={post.id}
                  className="flex flex-col rounded-2xl overflow-hidden bg-white border border-slate-200/80 card-hover-effect shadow-sm"
                >
                  <a
                    href={`/posts/${post.id}`}
                    className="aspect-[16/10] relative overflow-hidden bg-slate-100 flex items-center justify-center border-b border-slate-200/60"
                  >
                    {post.image ? (
                      <img
                        src={post.image}
                        alt={`${post.title} ジャケット画像`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <span className="text-slate-400 text-xs font-semibold">No Image</span>
                    )}
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="text-[9px] font-bold bg-rose-500 text-white px-2 py-0.5 rounded shadow-sm">
                        18+
                      </span>
                      {vr && (
                        <span className="text-[9px] font-black bg-indigo-600 text-white px-2 py-0.5 rounded shadow-sm">
                          VR専用
                        </span>
                      )}
                      {feat && (
                        <span className="text-[9px] font-black bg-amber-500 text-slate-950 px-2 py-0.5 rounded shadow-sm">
                          特集
                        </span>
                      )}
                    </div>
                    {priceInfo.priceDisplay && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 bg-slate-950/90 text-white px-2.5 py-1 rounded-lg shadow text-[11px] font-black border border-white/10">
                        {priceInfo.isSale && (
                          <span className="text-[9px] bg-amber-400 text-slate-950 px-1 rounded font-black">SALE</span>
                        )}
                        <span>{priceInfo.priceDisplay}</span>
                      </div>
                    )}
                    {post.maker && (
                      <span className="absolute bottom-3 right-3 text-[9px] font-bold bg-slate-900/80 text-white px-2 py-0.5 rounded">
                        {post.maker}
                      </span>
                    )}
                  </a>

                  <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between text-[9px] font-bold text-slate-400 tracking-wider">
                        <time dateTime={displayDate}>{displayDate}</time>
                        {post.hinban && (
                          <span className="text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded border border-rose-100 font-extrabold uppercase">
                            {post.hinban}
                          </span>
                        )}
                      </div>
                      <h2 className="text-sm md:text-base font-extrabold leading-snug text-slate-800 hover:text-rose-600 transition-colors duration-200 line-clamp-2">
                        <a href={`/posts/${post.id}`}>{post.title}</a>
                      </h2>
                      <div
                        className="text-xs text-slate-500 leading-relaxed line-clamp-3 font-medium"
                        dangerouslySetInnerHTML={{ __html: post.review }}
                      />
                    </div>

                    <div className="pt-3.5 flex flex-col gap-3 border-t border-slate-100">
                      <div className="flex flex-wrap gap-1">
                        {post.genres?.slice(0, 3).map((genre) => (
                          <span key={genre} className="text-[9px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                            {genre}
                          </span>
                        ))}
                      </div>
                      {priceInfo.priceDisplay && (
                        <div className="flex items-baseline gap-2 text-xs">
                          <span className="font-black text-pink-600 text-sm">{priceInfo.priceDisplay}</span>
                          {priceInfo.isSale && priceInfo.listPriceDisplay && (
                            <span className="text-[11px] text-slate-400 line-through">通常 {priceInfo.listPriceDisplay}</span>
                          )}
                        </div>
                      )}
                      <div className="flex gap-2">
                        {hasValidAff ? (
                          <>
                            <a
                              href={`/posts/${post.id}`}
                              className="flex-1 text-center text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 py-2.5 rounded-xl transition cursor-pointer"
                            >
                              詳細を見る
                            </a>
                            <a
                              href={post.affiliate_url}
                              target="_blank"
                              rel="sponsored noopener"
                              className="flex-1 text-center text-xs font-bold text-white bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 py-2.5 rounded-xl shadow transition duration-200 cursor-pointer"
                            >
                              {getCardCtaLabel(post)}
                            </a>
                          </>
                        ) : (
                          <a
                            href={`/posts/${post.id}`}
                            className="w-full text-center text-xs font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 py-2.5 rounded-xl shadow transition duration-200 cursor-pointer"
                          >
                            記事を読む ›
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );

              const count = index + 1;
              if (count % 6 === 0) {
                const bannerIndex = (Math.floor(count / 6) - 1) % mobileBanners.length;
                const banner = mobileBanners[bannerIndex];
                list.push(
                  <div
                    key={`mobile-banner-${count}`}
                    className="min-[1760px]:hidden flex items-center justify-center py-4 col-span-full"
                  >
                    <AmateurBanner affiliateId={banner.affiliateId} bannerId={banner.bannerId} />
                  </div>
                );
              }
            });

            return list;
          })()}
        </div>
      )}

      {visibleCount < filteredPosts.length && (
        <div className="flex justify-center mt-8 md:mt-12">
          <button
            onClick={() => setVisibleCount((prev) => prev + 48)}
            className="bg-white hover:bg-slate-50 text-slate-700 font-bold border border-slate-300 px-8 py-3.5 rounded-full shadow-sm transition hover:shadow flex items-center gap-2 cursor-pointer"
          >
            もっと見る ({filteredPosts.length - visibleCount}件)
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
