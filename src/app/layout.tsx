import type { Metadata } from "next";
import Script from "next/script";
import AmateurBanner from "./components/AmateurBanner";
import TagCloud from "./components/TagCloud";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://er-3.pages.dev"),
  title: {
    template: "%s | 美女ギャルクロニクル",
    default: "禁断の美女ギャルクロニクル - 素人・流出・ハプニング濃厚レビュー",
  },
  description: "決して覗いてはならない、素人たちの裏の顔。裏アカ、流出、ハプニング映像を徹底レビュー。あなたの本能を直撃するリアルな快感記録。マニアが厳選したお宝映像アーカイブ。",
  keywords: [
    "美女 AV", "ギャル AV", "美女 レビュー", "ギャル 動画", "巨乳 AV",
    "スレンダー AV", "FANZA 美女", "AV 感想", "AV レビュー", "品番 検索",
    "AV女優 レビュー", "FANZA おすすめ", "AV ランキング 2026",
    "ギャル 系 AV", "美人 AV女優"
  ],
  robots: {
    index: true, follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  referrer: "origin-when-cross-origin",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: "https://er-3.pages.dev",
    siteName: "禁断 of 美女ギャルクロニクル",
    title: {
      template: "%s | 美女ギャルクロニクル",
      default: "禁断の美女ギャルクロニクル - 素人・流出・ハプニング濃厚レビュー",
    },
    description: "決して覗いてはならない、素人たちの裏の顔。裏アカ、流出、ハプニング映像を徹底レビュー。あなたの本能を直撃するリアルな快感記録。マニアが厳選したお宝映像アーカイブ。",
  },
  twitter: {
    card: "summary_large_image",
    title: {
      template: "%s | 美女ギャルクロニクル",
      default: "禁断の美女ギャルクロニクル - 素人・流出・ハプニング濃厚レビュー",
    },
    description: "決して覗いてはならない、素人たちの裏の顔。裏アカ、流出、ハプニング映像を徹底レビュー。あなたの本能を直撃するリアルな快感記録。マニアが厳選したお宝映像アーカイブ。",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <head>
        <link rel="alternate" type="application/rss+xml" title="RSS Feed" href="/feed.xml" />
        <meta name="referrer" content="origin-when-cross-origin" />
        <link rel="preconnect" href="https://p.dmm.co.jp" />
        <link rel="preconnect" href="https://pics.dmm.co.jp" />
        <link rel="preconnect" href="https://cc3001.dmm.co.jp" />
        <link rel="dns-prefetch" href="https://p.dmm.co.jp" />
        <link rel="dns-prefetch" href="https://pics.dmm.co.jp" />
        <link rel="dns-prefetch" href="https://cc3001.dmm.co.jp" />
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-XMJN1W1EBN"
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());

            gtag('config', 'G-XMJN1W1EBN');
          `}
        </Script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&family=Noto+Sans+JP:wght@400;500;700;900&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col bg-[#f1f5f9] text-slate-900 selection:bg-rose-500 selection:text-white font-sans antialiased">

        {/* 極薄トップインフォバー */}
        <div className="w-full text-center py-2 bg-gradient-to-r from-slate-200 via-rose-100 to-slate-200 border-b border-slate-300/60 text-[10px] font-bold tracking-widest text-slate-600">
          FOR ADULTS ONLY • 18歳未満の閲覧は固く禁止されています
        </div>

        {/* プレミアムなクリーンガラスヘッダー（スマホでも1行スマート表示・横はみ出し防止） */}
        <header className="border-b border-slate-200 glass-header sticky top-0 z-50 py-2.5 px-4 md:px-6 shadow-sm">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <a href="/" className="flex items-center gap-1.5 group flex-shrink-0">
              <span className="text-base md:text-xl font-black tracking-tight bg-gradient-to-r from-slate-900 via-rose-700 to-slate-800 bg-clip-text text-transparent group-hover:opacity-90 transition whitespace-nowrap">
                美女ギャルクロニクル
              </span>
              <span className="hidden sm:inline text-[9px] font-bold tracking-widest text-slate-500 uppercase border border-slate-300 px-2 py-0.5 rounded-md bg-white whitespace-nowrap">
                AMATEUR
              </span>
            </a>
            <nav className="flex items-center gap-2.5 md:gap-4 text-[11px] md:text-xs font-bold text-slate-500 whitespace-nowrap overflow-x-auto no-scrollbar">
              <a href="/" className="hover:text-slate-950 transition">Home</a>
              <span className="text-slate-300">/</span>
              <a href="/ranking" className="hover:text-rose-600 transition">ランキング</a>
              <span className="text-slate-300">/</span>
              <a href="/manga" className="hover:text-purple-600 transition font-black text-purple-600">📚漫画</a>
              <span className="text-slate-300">/</span>
              <a href="https://haitoku.pages.dev/" target="_blank" rel="noopener noreferrer" className="hover:text-rose-600 transition text-rose-700 border border-rose-500/30 px-2 py-0.5 rounded text-[10px]">深夜書斎</a>
              <span className="text-slate-300">/</span>
              <a href="https://er-2.pages.dev/" target="_blank" rel="noopener noreferrer" className="hover:text-rose-600 transition text-rose-700 border border-rose-500/30 px-2 py-0.5 rounded text-[10px]">バクロファイル</a>
              <span className="text-[10px] bg-rose-500 text-white font-black px-1.5 py-0.5 rounded flex-shrink-0">
                R-18
              </span>
            </nav>
          </div>
        </header>

        {/* メインコンテンツ（サイドバナーは十分な横幅がある画面のみflex横並び配置し本文との重なりを完全防止） */}
        <div className="flex-grow w-full flex justify-center items-start gap-6 px-4">
          {/* 左サイド追従バナー */}
          <aside className="hidden min-[1760px]:flex flex-col shrink-0 w-[270px] sticky top-24 py-8 space-y-6 items-center">
            <AmateurBanner affiliateId="onchan555-008" bannerId="1082_300_250" />
            <AmateurBanner affiliateId="onchan555-008" bannerId="377_300_250" />
            <AmateurBanner affiliateId="onchan555-008" bannerId="1980_300_250" />
          </aside>

          <main className="flex-grow min-w-0 max-w-6xl w-full mx-auto py-8 md:py-12">
            {children}
          </main>

          {/* 右サイド追従バナー */}
          <aside className="hidden min-[1760px]:flex flex-col shrink-0 w-[270px] sticky top-24 py-8 space-y-6 items-center">
            <AmateurBanner affiliateId="onchan555-008" bannerId="75_300_250" />
            <AmateurBanner affiliateId="onchan555-008" bannerId="68_300_250" />
            <AmateurBanner affiliateId="onchan555-008" bannerId="1506_300_250" />
          </aside>
        </div>





        {/* ランダムタグクラウド */}
        <TagCloud />

        {/* ミニマル・モダンなフッター */}
        <footer className="border-t border-slate-200 bg-white py-10 text-xs text-slate-500 shadow-inner">
          <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5 text-center md:text-left">
              <p className="font-bold text-slate-700">© 2026 禁断の美女ギャルクロニクル. All Rights Reserved.</p>
              <p className="text-[10px] max-w-md leading-relaxed text-slate-400">
                当サイトに記載されているアフィリエイトリンクは適正に管理されており、紹介する作品はマニアが厳選した大人の作品のみです。
              </p>
            </div>
            <div className="flex flex-wrap gap-4 text-[10px] font-bold text-slate-500 justify-center md:justify-end">
              <a href="/" className="hover:text-slate-950">ホーム</a>
              <span>•</span>
              <a href="/manga" className="hover:text-purple-600 text-purple-600 font-bold">📚漫画コーナー</a>
              <span>•</span>
              <a href="/archives" className="hover:text-rose-600 text-slate-600 font-bold">HTMLサイトマップ</a>
              <span>•</span>
              <span className="text-slate-400">姉妹サイト:</span>
              <a href="https://haitoku.pages.dev/" target="_blank" rel="noopener noreferrer" className="hover:text-rose-600 text-rose-700">背徳の深夜書斎</a>
              <span>•</span>
              <a href="https://er-2.pages.dev/" target="_blank" rel="noopener noreferrer" className="hover:text-rose-600 text-rose-700">禁断のバクロファイル</a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
