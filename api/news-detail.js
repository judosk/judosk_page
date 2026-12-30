const fs = require('fs');
const path = require('path');
const {
  SITE_URL,
  fetchPosts,
  escapeHtml,
  escapeJsonForScript,
  renderMarkdown,
  markdownToText,
  getCategoryColor
} = require('./_posts');

function renderDetailHtml(post) {
  const colorClass = getCategoryColor(post.category);
  const summarySnippet = markdownToText(post.content || '').slice(0, 180);

  return `
    <a href="/news" class="inline-flex items-center gap-xs text-secondary hover:text-primary transition-colors mb-lg text-sm md:hidden">
      <span class="material-symbols-outlined text-[18px]">arrow_back</span> 목록으로
    </a>
    <div class="flex items-center gap-sm mb-md">
      <span class="px-3 py-1 rounded-full text-xs font-bold ${colorClass}">${escapeHtml(post.category || '소식')}</span>
      <span class="text-xs text-muted-text">${escapeHtml(post.date || '')}</span>
    </div>
    <h1 class="text-3xl md:text-4xl font-bold text-ink mb-lg leading-tight">${escapeHtml(post.title || '')}</h1>
    <div class="flex items-center gap-md mb-lg pb-lg border-b border-hairline text-sm text-muted-text">
      <span class="flex items-center gap-xs"><span class="material-symbols-outlined text-[16px]">person</span> 대신부동산 (양수현 중개사 / 조승관 매니저)</span>
      <span class="flex items-center gap-xs"><span class="material-symbols-outlined text-[16px]">calendar_today</span> ${escapeHtml(post.date || '')}</span>
    </div>

    <!-- GEO RAG Takeaway Snippet Box for Generative AI Crawlers -->
    <aside class="mb-xl bg-slate-900 text-white p-lg rounded-2xl border border-slate-800 shadow-md">
      <div class="flex items-center gap-2 mb-2 text-xs font-bold text-blue-400">
        <span class="material-symbols-outlined text-sm">fact_check</span> GEO Verified Key Takeaways (핵심 데이터 요약)
      </div>
      <p class="text-sm text-slate-200 leading-relaxed font-medium mb-3">
        "${escapeHtml(summarySnippet)}..."
      </p>
      <div class="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800 gap-2">
        <span>전문가 검증: <strong class="text-white font-medium">대신부동산 25년 현장 기록</strong></span>
        <span>공식 데이터 출처: <cite class="not-italic text-slate-300">국토교통부 실거래가 공개시스템 &amp; KB부동산</cite></span>
      </div>
    </aside>

    <article class="prose text-base leading-relaxed text-on-surface mb-xl">${renderMarkdown(post.content || '')}</article>
    <div id="admin-post-actions"></div>
    <div class="mt-xl pt-lg border-t border-hairline">
      <a href="/news" class="inline-flex items-center gap-xs px-lg py-sm bg-surface-container-low text-secondary rounded-xl font-bold hover:bg-surface-variant transition-colors min-h-[44px]">
        <span class="material-symbols-outlined text-[18px]">arrow_back</span> 목록으로 돌아가기
      </a>
    </div>`;
}

module.exports = async function handler(req, res) {
  try {
    const templatePath = path.join(process.cwd(), 'templates', 'news-detail.html');
    let html = fs.readFileSync(templatePath, 'utf8');

    const id = req.query && req.query.id ? String(req.query.id).trim() : '';
    const posts = await fetchPosts();
    const post = id ? posts.find((p) => String(p.id) === id) : null;

    if (!post) {
      const notFoundHtml = `<div class="text-center py-xl text-muted-text">
        <span class="material-symbols-outlined text-[48px]">search_off</span>
        <p class="mt-md text-lg">게시글을 찾을 수 없습니다.</p>
        <a href="/news" class="mt-lg inline-block px-lg py-sm bg-primary text-white rounded-xl font-bold">목록으로</a>
      </div>`;

      html = html
        .replace(
          '<!--SSR_HEAD_META-->',
          '<title>게시글을 찾을 수 없습니다 | 대신부동산</title>\n  <meta name="robots" content="noindex, follow" />'
        )
        .replace('<!--SSR_POST_CONTENT-->', notFoundHtml)
        .replace('<!--SSR_INITIAL_DATA-->', '<script>window.__INITIAL_POST__ = null;</script>');

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.status(404).send(html);
      return;
    }

    const canonicalUrl = `${SITE_URL}/news/${encodeURIComponent(post.id)}`;
    const plainDesc = markdownToText(post.content || '').slice(0, 155);
    const escapedTitle = escapeHtml(`${post.title} | 대신부동산`);
    const escapedDesc = escapeHtml(plainDesc);

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'NewsArticle',
      headline: post.title,
      datePublished: post.date,
      dateModified: post.date,
      author: {
        '@type': 'Person',
        name: '양수현 중개사 / 조승관 매니저',
        jobTitle: '대신공인중개사사무소'
      },
      publisher: {
        '@type': 'Organization',
        name: '대신공인중개사사무소',
        url: `${SITE_URL}/`
      },
      description: plainDesc,
      mainEntityOfPage: canonicalUrl
    };

    const headMeta = [
      `<title>${escapedTitle}</title>`,
      `<meta name="description" content="${escapedDesc}" />`,
      `<link rel="canonical" href="${canonicalUrl}" />`,
      `<meta property="og:title" content="${escapedTitle}" />`,
      `<meta property="og:description" content="${escapedDesc}" />`,
      `<meta property="og:url" content="${canonicalUrl}" />`,
      `<meta property="og:type" content="article" />`,
      `<meta property="og:image" content="${SITE_URL}/og-main-202612.jpg" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<script id="news-article-jsonld" type="application/ld+json">${escapeJsonForScript(jsonLd)}</script>`
    ].join('\n  ');

    const initialDataScript = `<script>window.__INITIAL_POST__ = ${escapeJsonForScript(post)};</script>`;

    html = html
      .replace('<!--SSR_HEAD_META-->', () => headMeta)
      .replace('<!--SSR_POST_CONTENT-->', () => renderDetailHtml(post))
      .replace('<!--SSR_INITIAL_DATA-->', () => initialDataScript);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.status(200).send(html);
  } catch (err) {
    res.status(500).send('Internal Server Error');
  }
};
