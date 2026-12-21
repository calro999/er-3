const fs = require('fs');
const path = require('path');

const POSTS_DIR = path.join(__dirname, 'src', 'data', 'posts');
const PUBLIC_DATA_DIR = path.join(__dirname, 'public', 'data');
const OUTPUT_FILE = path.join(PUBLIC_DATA_DIR, 'posts.json');

function isValidAffiliateUrl(url) {
  if (!url || typeof url !== 'string') return false;
  const s = url.trim();
  if (!s || s === '#' || s === '/') return false;
  if (!/^https?:\/\//i.test(s)) return false;
  if (/^https?:\/\/(?:www\.|al\.)?(?:dmm|fanza)\.co\.jp\/?$/i.test(s)) return false;
  if (/af_id=(?:&|$)/i.test(s)) return false;
  return true;
}

function isFeaturePost(post) {
  if (post.is_feature) return true;
  if (post.category === 'feature' || post.category === '特集') return true;
  return Boolean(post.id && (post.id.startsWith('feature_') || post.id.startsWith('feature-')));
}

function isVrPost(post) {
  if (post.is_vr) return true;
  const t = String(post.title || '').toUpperCase();
  if (t.includes('【VR】') || t.includes('[VR]') || t.includes('8KVR') || /\bVR\b/.test(t)) return true;
  if ((post.genres || []).some(g => String(g).toUpperCase().includes('VR'))) return true;
  return false;
}

function normalizePrice(post) {
  if (post.price_display && post.price_min && post.price_min > 0) {
    return {
      price: post.price || '',
      price_min: post.price_min,
      list_price_min: post.list_price_min || post.price_min,
      is_sale: Boolean(post.is_sale && post.list_price_min && post.list_price_min > post.price_min),
      price_display: post.price_display,
      list_price_display: post.list_price_display || '',
    };
  }
  const raw = String(post.price || '').trim();
  if (!raw || raw.includes('準ずる') || raw === '不明') {
    return { price: '', price_min: null, list_price_min: null, is_sale: false, price_display: '', list_price_display: '' };
  }
  const m = raw.replace(/,/g, '').match(/(\d+)/);
  if (!m) {
    return { price: '', price_min: null, list_price_min: null, is_sale: false, price_display: '', list_price_display: '' };
  }
  const num = parseInt(m[1], 10);
  if (!num || num <= 0) {
    return { price: '', price_min: null, list_price_min: null, is_sale: false, price_display: '', list_price_display: '' };
  }
  const hasTilde = raw.includes('~') || raw.includes('〜');
  return {
    price: raw,
    price_min: num,
    list_price_min: num,
    is_sale: false,
    price_display: `${num.toLocaleString('ja-JP')}円${hasTilde ? '〜' : ''}`,
    list_price_display: '',
  };
}

function interleaveVr(posts) {
  // トップ上位がVRばかりにならないよう、通常動画を優先しつつVRを適度に分散（6件に1件程度）
  const normal = [];
  const vr = [];
  for (const p of posts) {
    if (p.is_vr) {
      vr.push(p);
    } else {
      normal.push(p);
    }
  }
  const result = [];
  let ni = 0;
  let vi = 0;
  while (ni < normal.length || vi < vr.length) {
    for (let k = 0; k < 5 && ni < normal.length; k++) {
      result.push(normal[ni++]);
    }
    if (vi < vr.length) {
      result.push(vr[vi++]);
    }
    if (ni >= normal.length) {
      while (vi < vr.length) result.push(vr[vi++]);
    }
  }
  return result;
}

function main() {
  console.log('--- Prebuild: Bundling individual post JSONs for Next.js ---');

  fs.mkdirSync(PUBLIC_DATA_DIR, { recursive: true });

  let posts = [];
  let skippedInvalidUrl = 0;

  if (fs.existsSync(POSTS_DIR)) {
    const files = fs.readdirSync(POSTS_DIR).filter(file => file.endsWith('.json'));

    posts = files.map(file => {
      try {
        const content = fs.readFileSync(path.join(POSTS_DIR, file), 'utf8');
        const data = JSON.parse(content);
        if (data && !data.id) {
          data.id = file.replace(/\.json$/, '');
        }
        return data;
      } catch (err) {
        console.error(`Failed to parse: ${file}`, err);
        return null;
      }
    }).filter(p => p && typeof p.id === 'string' && p.id.trim() !== '');

    // 空リンク・トップ行きURLの単品記事を公開対象から除外
    posts = posts.filter(post => {
      const feat = isFeaturePost(post);
      const aff = String(post.affiliate_url || post.affiliateUrl || '').trim();
      if (!feat && !isValidAffiliateUrl(aff)) {
        skippedInvalidUrl++;
        return false;
      }
      return true;
    });

    // 投稿日（posted_at）優先、同日の場合は発売日降順
    posts.sort((a, b) => {
      const pA = new Date(a.posted_at || a.date || 0).getTime() || 0;
      const pB = new Date(b.posted_at || b.date || 0).getTime() || 0;
      if (pB !== pA) return pB - pA;
      const rA = new Date(a.release_date || a.date || 0).getTime() || 0;
      const rB = new Date(b.release_date || b.date || 0).getTime() || 0;
      return rB - rA;
    });

    const summaryPosts = posts.map(post => {
      let shortReview = '';
      if (post.review) {
        shortReview = String(post.review).replace(/<[^>]*>?/gm, '').trim().slice(0, 120);
        if (String(post.review).length > 120) shortReview += '...';
      }
      const feat = isFeaturePost(post);
      const rawAff = String(post.affiliate_url || post.affiliateUrl || '').trim();
      const safeAff = isValidAffiliateUrl(rawAff) ? rawAff : '';
      const priceInfo = normalizePrice(post);

      return {
        id: post.id,
        hinban: post.hinban || '',
        title: post.title || '',
        review: shortReview,
        image: post.image || post.imageUrl || '',
        affiliate_url: safeAff,
        is_feature: feat,
        is_vr: isVrPost(post),
        genres: post.genres || [],
        actresses: Array.isArray(post.actresses) && post.actresses.length > 0
          ? post.actresses.flatMap(a => String(a).split(/[,、]/).map(s => s.trim()).filter(Boolean))
          : (typeof post.actress === 'string' && post.actress.trim()
            ? post.actress.split(/[,、]/).map(s => s.trim()).filter(Boolean)
            : []),
        maker: post.maker || '',
        volume: post.volume || '',
        price: priceInfo.price,
        price_min: priceInfo.price_min,
        list_price_min: priceInfo.list_price_min,
        is_sale: priceInfo.is_sale,
        price_display: priceInfo.price_display,
        list_price_display: priceInfo.list_price_display,
        date: post.date || '',
        posted_at: post.posted_at || (post.date ? String(post.date).split(' ')[0] : ''),
        release_date: post.release_date || (post.date ? String(post.date).split(' ')[0] : ''),
        labels: post.labels || (post.label ? [post.label] : []),
      };
    });

    const balanced = interleaveVr(summaryPosts);
    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(balanced), 'utf8');
    console.log(`Bundled ${balanced.length} posts into ${OUTPUT_FILE} (skippedInvalidUrl=${skippedInvalidUrl})`);
  }
}

main();
