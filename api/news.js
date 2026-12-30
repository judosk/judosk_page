const fs = require('fs');
const path = require('path');
const {
  fetchPosts,
  escapeHtml,
  escapeJsonForScript,
  markdownToText,
  getCategoryColor,
  getCategoryCover
} = require('./_posts');

function renderCoverHtml(post, isFeatured) {
  if (post.thumbnail) {
    return `<img src="${escapeHtml(post.thumbnail)}" alt="${escapeHtml(post.title || '')}" class="w-full h-full object-cover" />
      <div class="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent"></div>
      ${isFeatured ? '<div class="absolute top-4 left-4"><span class="px-3 py-1 bg-primary text-white text-xs font-bold rounded-full shadow">LATEST</span></div>' : ''}`;
  }

  const cover = getCategoryCover(post.category);
  const shortTitle = escapeHtml(post.title || '').split('—')[0].trim();

  return `<div class="w-full h-full bg-gradient-to-br ${cover.bg} relative overflow-hidden p-5 flex flex-col justify-between text-white">
      <div class="absolute inset-0 opacity-15" style="background-image:linear-gradient(rgba(255,255,255,0.25) 1px, transparent 1px),linear-gradient(90deg, rgba(255,255,255,0.25) 1px, transparent 1px);background-size:24px 24px;"></div>
      <div class="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-white/10 blur-2xl"></div>
      <div class="relative z-10 flex items-center justify-between gap-2">
        ${isFeatured
          ? '<span class="px-2.5 py-0.5 bg-primary text-white text-[11px] font-extrabold rounded-full shadow tracking-wide">LATEST</span>'
          : `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${cover.pill}"><span class="material-symbols-outlined text-[14px]">${cover.icon}</span> ${escapeHtml(post.category || '소식')}</span>`}
        <span class="text-[10px] font-semibold tracking-wider text-white/60 uppercase">DAESIN REPORT</span>
      </div>
      <div class="relative z-10 my-auto py-2">
        <p class="text-[11px] font-semibold ${cover.accent} mb-1 flex items-center gap-1">
          <span class="material-symbols-outlined text-[15px]">${cover.icon}</span> ${cover.label}
        </p>
        <p class="${isFeatured ? 'text-lg md:text-xl' : 'text-sm'} font-extrabold leading-snug line-clamp-2 break-keep text-white/95">${shortTitle}</p>
      </div>
      <div class="relative z-10 flex items-center justify-between text-[10px] text-white/60 border-t border-white/15 pt-2">
        <span>대신공인중개사사무소</span>
        <span>${escapeHtml(post.date || '')}</span>
      </div>
    </div>`;
}

function renderNewsListHtml(posts) {
  if (!posts || posts.length === 0) {
    return `<div class="flex flex-col items-center justify-center py-xl text-muted-text gap-md">
      <span class="material-symbols-outlined text-[48px]">search_off</span>
      <p class="text-lg font-medium">게시글이 없습니다.</p>
    </div>`;
  }

  return `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
    ${posts
      .map((post, i) => {
        const summary = markdownToText(post.content || '').slice(0, 90);
        const color = getCategoryColor(post.category);
        const href = `/news/${encodeURIComponent(post.id)}`;
        if (i === 0) {
          return `<article class="lg:col-span-2 bento-card-hover bg-white border border-hairline rounded-xl overflow-hidden shadow-sm">
          <a href="${href}" class="flex flex-col md:flex-row h-full text-inherit no-underline">
            <div class="md:w-1/2 relative h-52 md:h-auto min-h-[210px] overflow-hidden">
              ${renderCoverHtml(post, true)}
            </div>
            <div class="p-lg md:w-1/2 flex flex-col justify-between">
              <div>
                <div class="flex items-center gap-sm mb-md">
                  <span class="px-2 py-0.5 rounded text-xs font-bold ${color}">${escapeHtml(post.category || '소식')}</span>
                  <span class="text-muted-text text-xs">${escapeHtml(post.date || '')}</span>
                </div>
                <h2 class="text-2xl font-bold text-ink mb-md leading-tight hover:text-primary transition-colors break-keep">${escapeHtml(post.title || '')}</h2>
                <p class="text-muted-text text-sm line-clamp-3 leading-relaxed">${escapeHtml(summary)}${summary.length >= 90 ? '…' : ''}</p>
              </div>
              <div class="mt-lg flex items-center justify-between">
                <span class="text-xs text-muted-text">대신부동산</span>
                <span class="material-symbols-outlined text-primary">arrow_forward</span>
              </div>
            </div>
          </a>
        </article>`;
        }
        return `<article class="bento-card-hover bg-white border border-hairline rounded-xl overflow-hidden shadow-sm">
        <a href="${href}" class="flex flex-col h-full text-inherit no-underline">
          <div class="h-44 relative overflow-hidden">
            ${renderCoverHtml(post, false)}
          </div>
          <div class="p-md flex-1 flex flex-col justify-between">
            <div>
              <div class="flex items-center gap-sm mb-sm">
                <span class="px-2 py-0.5 rounded text-xs font-bold ${color}">${escapeHtml(post.category || '소식')}</span>
                <span class="text-muted-text text-xs">${escapeHtml(post.date || '')}</span>
              </div>
              <h3 class="font-bold text-base text-ink mb-sm line-clamp-2 hover:text-primary transition-colors break-keep">${escapeHtml(post.title || '')}</h3>
              <p class="text-xs text-muted-text line-clamp-2 leading-relaxed">${escapeHtml(summary)}${summary.length >= 90 ? '…' : ''}</p>
            </div>
          </div>
        </a>
      </article>`;
      })
      .join('')}
  </div>`;
}

module.exports = async function handler(req, res) {
  try {
    const templatePath = path.join(process.cwd(), 'templates', 'news.html');
    let html = fs.readFileSync(templatePath, 'utf8');
    const posts = await fetchPosts();

    const ssrListHtml = renderNewsListHtml(posts);
    const initialDataScript = `<script>window.__INITIAL_POSTS__ = ${escapeJsonForScript(posts)};</script>`;

    html = html
      .replace('<!--SSR_NEWS_LIST-->', () => ssrListHtml)
      .replace('<!--SSR_INITIAL_DATA-->', () => initialDataScript);

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.status(200).send(html);
  } catch (err) {
    res.status(500).send('Internal Server Error');
  }
};
