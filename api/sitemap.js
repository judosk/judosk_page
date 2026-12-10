const { SITE_URL, fetchPosts } = require('./_posts');

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

module.exports = async function handler(req, res) {
  try {
    const posts = await fetchPosts();
    const latestDate =
      (posts[0] && posts[0].date) || new Date().toISOString().split('T')[0];

    const urls = [
      {
        loc: `${SITE_URL}/`,
        lastmod: latestDate,
        changefreq: 'daily',
        priority: '1.0'
      },
      {
        loc: `${SITE_URL}/news`,
        lastmod: latestDate,
        changefreq: 'daily',
        priority: '0.9'
      },
      ...posts.map((post) => ({
        loc: `${SITE_URL}/news/${encodeURIComponent(post.id)}`,
        lastmod: post.date || latestDate,
        changefreq: 'weekly',
        priority: '0.8'
      }))
    ];

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls.map(
        (u) => `  <url>
    <loc>${escapeXml(u.loc)}</loc>
    <lastmod>${escapeXml(u.lastmod)}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
      ),
      '</urlset>'
    ].join('\n');

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    res.status(200).send(xml);
  } catch (err) {
    res.status(500).send('Internal Server Error');
  }
};
