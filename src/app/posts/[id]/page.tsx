import Link from "next/link";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { censorText } from "@/lib/censor";
import { getAllPostIds, getPostById, getRelatedPosts } from "@/lib/posts";
import {
  formatDisplayDate,
  getCardCtaLabel,
  getPurchaseCtaLabel,
  isValidAffiliateUrl,
  isVrPost,
  parsePriceInfo,
} from "@/lib/postUtils";

export const dynamicParams = false;

export async function generateStaticParams() {
  return getAllPostIds().map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const post = getPostById(id);

  if (!post) {
    return { title: "作品が見つかりません" };
  }

  const hinbanText = post.hinban || post.id;
  const shortTitle = post.title.length > 24 ? post.title.slice(0, 24) + "…" : post.title;
  const actressText = (post.actresses || []).slice(0, 2).join("・");
  const priceInfo = parsePriceInfo(post);
  const priceNote = priceInfo.priceDisplay ? `価格：${priceInfo.priceDisplay}。` : "";

  const titleText = actressText
    ? `【${hinbanText}】${actressText}『${shortTitle}』作品レビュー・見どころ解説`
    : `【${hinbanText}】『${shortTitle}』作品レビュー・見どころ解説`;

  const cleanReview = post.review ? post.review.replace(/<[^>]*>/g, "").replace(/\s+/g, " ") : "";
  const reviewExcerpt = cleanReview.slice(0, 70) + "...";

  const descriptionText = actressText
    ? `${actressText}出演『${hinbanText}』の公式作品情報・レビュー。${priceNote}${reviewExcerpt}`
    : `『${hinbanText}』の公式作品情報・レビュー。${priceNote}${reviewExcerpt}`;

  const keywords = (post.genres || [])
    .concat(post.actresses || [])
    .concat(post.labels || [])
    .concat([hinbanText, "レビュー", "FANZA"]);

  return {
    title: titleText,
    description: descriptionText.slice(0, 155),
    keywords: keywords.join(","),
    alternates: { canonical: `https://er-3.pages.dev/posts/${id}` },
    openGraph: {
      title: censorText(titleText),
      description: censorText(descriptionText.slice(0, 155)),
      url: `https://er-3.pages.dev/posts/${id}`,
      type: "article",
      publishedTime: post.posted_at || post.date || undefined,
      authors: ["禁断の美女ギャルクロニクル"],
      images: post.image ? [{ url: post.image, alt: censorText(post.title), width: 800, height: 538 }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: censorText(titleText),
      description: censorText(descriptionText.slice(0, 155)),
      images: post.image ? [post.image] : [],
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = getPostById(id);

  if (!post) {
    notFound();
  }

  const hasValidAff = isValidAffiliateUrl(post.affiliate_url);
  if (!hasValidAff) {
    notFound();
  }

  const hinbanText = post.hinban || post.id;
  const relatedPosts = getRelatedPosts(post, 3);
  const isVr = isVrPost(post);
  const priceInfo = parsePriceInfo(post);
  const purchaseCtaLabel = getPurchaseCtaLabel(post);
  const postedDate = formatDisplayDate(post.posted_at || post.date) || new Date().toISOString().split("T")[0];
  const releaseDate = formatDisplayDate(post.release_date || post.date);

  const cleanReviewText = post.review ? post.review.replace(/<[^>]*>/g, "") : "";

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: cleanReviewText.slice(0, 150),
    image: post.image ? [post.image] : [],
    author: { "@type": "Organization", name: "禁断の美女ギャルクロニクル" },
    publisher: { "@type": "Organization", name: "禁断の美女ギャルクロニクル" },
    datePublished: postedDate,
    dateModified: postedDate,
    url: `https://er-3.pages.dev/posts/${id}`,
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ホーム", item: "https://er-3.pages.dev" },
      { "@type": "ListItem", position: 2, name: post.title, item: `https://er-3.pages.dev/posts/${post.id}` },
    ],
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `${post.title}の配信先と価格は？`,
        acceptedAnswer: {
          "@type": "Answer",
          text: priceInfo.priceDisplay
            ? `${post.title}（品番：${hinbanText}）はFANZA（DMM）で配信されています。掲載時点の販売価格は${priceInfo.priceDisplay}です。`
            : `${post.title}（品番：${hinbanText}）はFANZA（DMM）で配信されています。最新価格は公式作品ページでご確認ください。`,
        },
      },
      ...(post.actresses && post.actresses.length > 0
        ? [
            {
              "@type": "Question",
              name: `${post.title}の出演女優は？`,
              acceptedAnswer: {
                "@type": "Answer",
                text: `出演女優は${post.actresses.join("・")}です。`,
              },
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <article className="space-y-6 max-w-4xl mx-auto" lang="ja">
        <nav aria-label="パンくずリスト">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-rose-600 transition-colors duration-200"
          >
            <span>←</span> <span>一覧に戻る</span>
          </Link>
        </nav>

        <div className="border border-slate-200 bg-white rounded-2xl p-6 md:p-10 shadow-sm space-y-8">
          {/* ヘッダー情報 */}
          <header className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold text-slate-500 tracking-wider">
              <time dateTime={postedDate}>投稿日: {postedDate}</time>
              {releaseDate && releaseDate !== postedDate && (
                <>
                  <span>•</span>
                  <span>発売日: {releaseDate}</span>
                </>
              )}
              {post.maker && (
                <>
                  <span>•</span>
                  <span className="text-pink-600">{post.maker}</span>
                </>
              )}
              {post.volume && (
                <>
                  <span>•</span>
                  <span className="text-slate-700">収録 {post.volume}分</span>
                </>
              )}
              {isVr && (
                <span className="bg-indigo-600 text-white px-2 py-0.5 rounded font-black text-[10px]">
                  VR専用作品
                </span>
              )}
            </div>
            <h1 className="text-xl md:text-3xl font-extrabold leading-snug text-slate-900">
              {post.title}
            </h1>
            {post.labels && post.labels.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {post.labels.map((lbl) => (
                  <span key={lbl} className="bg-rose-50 text-rose-600 border border-rose-100 text-[9px] font-bold px-2.5 py-0.5 rounded-full">
                    #{lbl}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* アートジャケット画像 */}
          <section className="flex justify-center bg-slate-50 rounded-xl p-4 border border-slate-200/60 overflow-hidden" aria-label="作品ジャケット">
            <a href={post.affiliate_url} target="_blank" rel="sponsored noopener" className="block relative group max-w-full">
              <img
                src={post.image}
                alt={`${post.title} ジャケット画像`}
                referrerPolicy="no-referrer"
                className="max-h-[500px] w-auto object-contain rounded-lg shadow-md group-hover:opacity-95 transition duration-300"
              />
            </a>
          </section>

          {/* 価格＋購入 主CTAボックス */}
          <section className="bg-gradient-to-r from-slate-900 to-slate-950 text-white p-5 md:p-6 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black text-amber-400 bg-amber-400/10 px-2.5 py-0.5 rounded border border-amber-400/20">
                    FANZA 公式配信
                  </span>
                  {priceInfo.isSale && (
                    <span className="text-[10px] font-black text-slate-950 bg-amber-400 px-2 py-0.5 rounded">
                      セール中
                    </span>
                  )}
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    🔒 明細はDMM表記のみ
                  </span>
                </div>
                {priceInfo.priceDisplay ? (
                  <div className="flex items-baseline gap-2.5 pt-1">
                    <span className="text-2xl md:text-3xl font-black text-amber-400">
                      {priceInfo.priceDisplay}
                    </span>
                    {priceInfo.isSale && priceInfo.listPriceDisplay && (
                      <span className="text-xs text-slate-400 line-through">
                        通常 {priceInfo.listPriceDisplay}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400">（税込・配信価格）</span>
                  </div>
                ) : (
                  <p className="text-sm font-bold text-white pt-1">
                    FANZA公式ページで最新価格・配信形式を確認できます
                  </p>
                )}
              </div>
              <div className="text-[11px] text-slate-400 flex flex-wrap sm:flex-col gap-1 flex-shrink-0">
                <span className="text-slate-300">💳 PayPay・楽天ペイ・クレカ対応</span>
                <span className="text-emerald-400">📱 アプリ不要・ブラウザ即再生</span>
              </div>
            </div>
            <a
              href={post.affiliate_url}
              target="_blank"
              rel="sponsored noopener"
              className="w-full text-center px-6 py-4 bg-gradient-to-r from-pink-600 via-rose-500 to-rose-600 hover:from-pink-500 hover:to-rose-500 text-white text-sm md:text-base font-black rounded-xl shadow-lg shadow-pink-600/30 transition flex items-center justify-center gap-2"
            >
              <span>🛒</span>
              <span>{purchaseCtaLabel}</span>
              <span className="text-xs opacity-80">›</span>
            </a>
          </section>

          {/* 作品基本スペック情報（API実データ） */}
          <section className="p-5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-4" aria-label="作品基本スペック情報">
            <h2 className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
              作品データ（FANZA公式情報）
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">品番</span>
                <span className="text-slate-900 font-black font-mono text-xs">{hinbanText}</span>
              </div>
              {post.maker && (
                <div className="space-y-1">
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">メーカー</span>
                  <Link href={`/maker/${encodeURIComponent(post.maker)}`} className="text-slate-800 hover:text-pink-600 font-bold underline">
                    {post.maker}
                  </Link>
                </div>
              )}
              {post.volume && (
                <div className="space-y-1">
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">収録時間</span>
                  <span className="text-slate-900 font-bold text-xs">{post.volume}分</span>
                </div>
              )}
              {releaseDate && (
                <div className="space-y-1">
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">発売日</span>
                  <span className="text-slate-900 font-bold text-xs">{releaseDate}</span>
                </div>
              )}
              {priceInfo.priceDisplay && (
                <div className="space-y-1">
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">販売価格</span>
                  <span className="text-pink-600 font-black text-xs">{priceInfo.priceDisplay}</span>
                </div>
              )}
              {post.actresses && post.actresses.length > 0 && (
                <div className="space-y-1 col-span-2 sm:col-span-3">
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">出演女優</span>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {post.actresses.map((a) => (
                      <Link
                        key={a}
                        href={`/actress/${encodeURIComponent(a)}`}
                        className="text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-2.5 py-1 rounded-lg transition"
                      >
                        {a}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
              {post.genres && post.genres.length > 0 && (
                <div className="space-y-1 col-span-2 sm:col-span-3">
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[9px]">ジャンル</span>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {post.genres.map((g) => (
                      <Link
                        key={g}
                        href={`/genre/${encodeURIComponent(g)}`}
                        className="text-xs font-bold text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-lg transition"
                      >
                        #{g}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* レビューテキスト */}
          <section className="prose prose-slate max-w-none text-slate-700 space-y-6 leading-relaxed text-sm md:text-base font-medium" aria-label="詳細考察レビュー">
            <h2 className="sr-only">レビュー詳細</h2>
            <div
              className="review-content-html"
              dangerouslySetInnerHTML={{ __html: post.review }}
            />
          </section>

          {/* サンプル動画と写真スライド */}
          {(post.sample_movie_url || (post.sample_images && post.sample_images.length > 0)) && (
            <section className="space-y-6" aria-label="サンプルプレビュー">
              {post.sample_movie_url && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    ▼ サンプル動画
                  </h3>
                  <div className="w-full aspect-video rounded-xl overflow-hidden bg-slate-900 shadow-xl border border-rose-900/30">
                    <iframe
                      src={post.sample_movie_url}
                      className="w-full h-full border-none"
                      allowFullScreen
                      scrolling="no"
                      title={`${post.title} サンプル動画`}
                    />
                  </div>
                </div>
              )}

              {post.sample_images && post.sample_images.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                    ▼ サンプル写真
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {post.sample_images.map((imgUrl, idx) => (
                      <a
                        key={idx}
                        href={post.affiliate_url}
                        target="_blank"
                        rel="sponsored noopener"
                        className="block aspect-video relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100 hover:border-slate-400 transition duration-200"
                      >
                        <img
                          src={imgUrl}
                          alt={`${post.title} サンプル場面カット ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* 関連作品 */}
          <section className="pt-6 border-t border-slate-100 space-y-4" aria-label="関連作品">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">
              ▼ あわせてチェックしたい関連作品
            </h3>
            <div className="flex flex-col gap-3">
              {relatedPosts.map((relPost) => {
                const relPrice = parsePriceInfo(relPost);
                return (
                  <div key={relPost.id} className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200/80 gap-3">
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      {relPost.image && (
                        <img src={relPost.image} alt={relPost.title} referrerPolicy="no-referrer" className="w-10 h-14 object-cover rounded shadow-sm flex-shrink-0" />
                      )}
                      <div className="text-left">
                        <span className="text-[9px] font-bold text-rose-500 block">
                          品番: {relPost.hinban || relPost.id}
                          {relPrice.priceDisplay ? ` / ${relPrice.priceDisplay}` : ""}
                        </span>
                        <span className="text-xs font-bold text-slate-800 line-clamp-1">{relPost.title}</span>
                      </div>
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto">
                      <Link
                        href={`/posts/${relPost.id}`}
                        className="flex-1 sm:flex-none text-center text-xs font-bold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 px-4 py-2 rounded-lg transition"
                      >
                        詳細を見る
                      </Link>
                      {isValidAffiliateUrl(relPost.affiliate_url) && (
                        <a
                          href={relPost.affiliate_url}
                          target="_blank"
                          rel="sponsored noopener"
                          className="flex-1 sm:flex-none text-center text-xs font-bold text-white bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-500 hover:to-rose-400 px-4 py-2 rounded-lg shadow transition"
                        >
                          {getCardCtaLabel(relPost)}
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}

              {post.actresses && post.actresses.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                  {post.actresses.map((actress) => {
                    const encodedActress = encodeURIComponent(actress);
                    const searchUrl = `https://al.fanza.co.jp/?lurl=https%3A%2F%2Fwww.dmm.co.jp%2Fsearch%2F-%2F%3Fsearchstr%3D${encodedActress}%2F&af_id=onchan555-008`;
                    return (
                      <a
                        key={actress}
                        href={searchUrl}
                        target="_blank"
                        rel="sponsored noopener"
                        className="w-full text-center text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 py-3 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {actress} の全出演作品を見る（FANZA）
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* 最終購入CTA + 副リンク（無料プレビューは下部サブリンクのみ） */}
          <section className="pt-6 border-t border-slate-100 text-center space-y-4" aria-label="購入案内">
            <div className="flex flex-col items-center gap-3">
              <a
                href={post.affiliate_url}
                target="_blank"
                rel="sponsored noopener"
                className="w-full sm:w-auto inline-block px-8 py-4 text-base font-extrabold text-white bg-gradient-to-r from-pink-600 via-rose-500 to-rose-600 hover:from-pink-500 hover:to-rose-500 rounded-xl shadow-md transition duration-200 cursor-pointer"
              >
                🛒 {purchaseCtaLabel} ›
              </a>
              <a
                href={post.affiliate_url}
                target="_blank"
                rel="sponsored noopener"
                className="text-xs text-slate-500 hover:text-rose-600 underline underline-offset-4 transition"
              >
                購入前にFANZA公式ページでサンプル・無料プレビューを確認する
              </a>
            </div>
            <p className="text-[10px] text-slate-400">
              ※クリックするとFANZA（18禁公式サイト）の作品ページへ遷移します
            </p>
          </section>
        </div>
      </article>
    </>
  );
}
