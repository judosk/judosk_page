const fs = require('fs');
const path = require('path');
const {
  fetchPosts,
  escapeHtml,
  escapeJsonForScript,
  markdownToText,
  getCategoryColor
} = require('./_posts');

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
        const summary = markdownToText(post.content || '').slice(0, 80);
        const color = getCategoryColor(post.category);
        const href = `/news/${encodeURIComponent(post.id)}`;
        if (i === 0) {
          return `<article class="lg:col-span-2 bento-card-hover bg-white border border-hairline rounded-xl overflow-hidden">
          <a href="${href}" class="flex flex-col md:flex-row h-full text-inherit no-underline">
            <div class="md:w-1/2 relative bg-surface-container-low flex items-center justify-center h-48 md:h-auto">
              <span class="material-symbols-outlined text-[80px] text-primary/20">article</span>
              <div class="absolute top-4 left-4"><span class="px-3 py-1 bg-primary text-white text-xs font-bold rounded-full">LATEST</span></div>
            </div>
            <div class="p-lg md:w-1/2 flex flex-col justify-between">
              <div>
                <div class="flex gap-sm mb-md">
                  <span class="px-2 py-0.5 rounded text-xs font-bold ${color}">${escapeHtml(post.category || '소식')}</span>
                  <span class="text-muted-text text-xs">${escapeHtml(post.date || '')}</span>
                </div>
                <h2 class="text-2xl font-bold text-ink mb-md leading-tight hover:text-primary transition-colors">${escapeHtml(post.title || '')}</h2>
                <p class="text-muted-text text-sm line-clamp-3">${escapeHtml(summary)}${summary.length >= 80 ? '…' : ''}</p>
              </div>
              <div class="mt-lg flex items-center justify-between">
                <span class="text-xs text-muted-text">대신부동산</span>
                <span class="material-symbols-outlined text-primary">arrow_forward</span>
              </div>
            </div>
          </a>
        </article>`;
        }
        return `<article class="bento-card-hover bg-white border border-hairline rounded-xl overflow-hidden">
        <a href="${href}" class="block h-full text-inherit no-underline">
          <div class="h-40 bg-surface-container-low flex items-center justify-center">
            <span class="material-symbols-outlined text-[56px] text-primary/20">article</span>
          </div>
          <div class="p-md">
            <div class="flex gap-sm mb-sm">
              <span class="px-2 py-0.5 rounded text-xs font-bold ${color}">${escapeHtml(post.category || '소식')}</span>
              <span class="text-muted-text text-xs">${escapeHtml(post.date || '')}</span>
            </div>
            <h3 class="font-bold text-base text-ink mb-sm line-clamp-2 hover:text-primary transition-colors">${escapeHtml(post.title || '')}</h3>
            <p class="text-xs text-muted-text line-clamp-2">${escapeHtml(summary)}${summary.length >= 80 ? '…' : ''}</p>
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
