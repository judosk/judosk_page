const fs = require('fs');
const path = require('path');

const SITE_URL = 'https://judosk-page.vercel.app';
const GITHUB_OWNER = 'judosk';
const GITHUB_REPO = 'judosk_page';
const DATA_FILE_PATH = 'data/posts.json';

function readLocalPosts() {
  try {
    const filePath = path.join(process.cwd(), DATA_FILE_PATH);
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

async function fetchPosts() {
  const token = String(process.env.GITHUB_TOKEN || '').replace(/\s+/g, '');
  const headers = {
    Accept: 'application/vnd.github.v3+json',
    'User-Agent': 'judosk-page-ssr'
  };
  if (token && token !== 'YOUR_GITHUB_TOKEN') {
    headers.Authorization = `token ${token}`;
  }

  let posts = null;
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${DATA_FILE_PATH}`;
    const res = await fetch(url, { headers, signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (data && data.content) {
        const jsonStr = Buffer.from(data.content.replace(/\n/g, ''), 'base64').toString('utf8');
        const parsed = JSON.parse(jsonStr);
        if (Array.isArray(parsed)) posts = parsed;
      }
    }
  } catch (e) {
    // Fallback to bundled data/posts.json below
  }

  if (!posts) {
    posts = readLocalPosts();
  }

  return posts
    .slice()
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function escapeJsonForScript(obj) {
  return JSON.stringify(obj)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function renderMarkdown(src) {
  if (!src) return '';

  let html = escapeHtml(src);

  html = html.replace(/```([\s\S]*?)```/g, (_, code) =>
    '<pre style="background:#f4f4f4;border-radius:6px;padding:12px;overflow-x:auto;"><code>' + code.trim() + '</code></pre>'
  );

  const segments = html.split('`');
  html = segments
    .map((seg, i) =>
      i % 2 === 1
        ? '<code style="background:#f0f0f0;padding:1px 4px;border-radius:3px;">' + seg + '</code>'
        : seg
    )
    .join('');

  html = html
    .replace(/^###### (.+)$/gm, '<h6 style="font-size:0.875em;font-weight:700;margin:1em 0 0.5em;">$1</h6>')
    .replace(/^##### (.+)$/gm, '<h5 style="font-size:1em;font-weight:700;margin:1em 0 0.5em;">$1</h5>')
    .replace(/^#### (.+)$/gm, '<h4 style="font-size:1.125em;font-weight:700;margin:1em 0 0.5em;">$1</h4>')
    .replace(/^### (.+)$/gm, '<h3 style="font-size:1.25em;font-weight:700;margin:1em 0 0.5em;">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 style="font-size:1.5em;font-weight:700;margin:1.2em 0 0.6em;">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 style="font-size:1.875em;font-weight:700;margin:1.2em 0 0.6em;">$1</h1>');

  html = html.replace(/^---$/gm, '<hr style="border:none;border-top:1px solid #e2e5e9;margin:1.5em 0;">');
  html = html.replace(/~~(.+?)~~/g, '<del>$1</del>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');

  html = html.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)]+|mailto:[^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer" style="color:#005bb1;text-decoration:underline;">$1</a>'
  );

  html = html.replace(
    /^&gt; (.+)$/gm,
    '<blockquote style="border-left:4px solid #005bb1;padding:0.5em 1em;margin:1em 0;background:#edf5ff;color:#414753;">$1</blockquote>'
  );

  html = html.replace(/((?:^- .+\n?)+)/gm, (match) => {
    const items = match
      .trim()
      .split('\n')
      .map((l) => '<li>' + l.replace(/^- /, '') + '</li>')
      .join('');
    return '<ul style="list-style:disc;padding-left:1.5em;margin:0.75em 0;">' + items + '</ul>';
  });

  html = html.replace(/((?:^\d+\. .+\n?)+)/gm, (match) => {
    const items = match
      .trim()
      .split('\n')
      .map((l) => '<li>' + l.replace(/^\d+\. /, '') + '</li>')
      .join('');
    return '<ol style="list-style:decimal;padding-left:1.5em;margin:0.75em 0;">' + items + '</ol>';
  });

  const blocks = html.split(/\n\n+/);
  html = blocks
    .map((block) => {
      const t = block.trim();
      if (!t) return '';
      if (/^<(h[1-6]|ul|ol|pre|hr|blockquote)/.test(t)) return t;
      return '<p style="margin:0 0 1em;line-height:1.7;">' + t.replace(/\n/g, '<br>') + '</p>';
    })
    .join('');

  return html;
}

function markdownToText(src) {
  if (!src) return '';
  return String(src)
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`]*`/g, '')
    .replace(/^#\s+.+\n*/m, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/~~(.+?)~~/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^[-*]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/---/g, '')
    .replace(/\n+/g, ' ')
    .trim();
}

const CATEGORY_COLORS = {
  '정책': 'bg-blue-100 text-blue-700',
  '지역소식': 'bg-green-100 text-green-700',
  '시장동향': 'bg-orange-100 text-orange-700',
  '단지정보': 'bg-purple-100 text-purple-700',
  '전문가칼럼': 'bg-pink-100 text-pink-700'
};

const CATEGORY_COVERS = {
  '정책': {
    bg: 'from-blue-950 via-blue-900 to-slate-900',
    accent: 'text-sky-300',
    pill: 'bg-sky-400/20 text-sky-200 border-sky-300/30',
    icon: 'policy',
    label: '부동산 정책 · 제도 분석'
  },
  '지역소식': {
    bg: 'from-emerald-950 via-teal-900 to-slate-900',
    accent: 'text-emerald-300',
    pill: 'bg-emerald-400/20 text-emerald-200 border-emerald-300/30',
    icon: 'location_city',
    label: '중계동 지역 브리핑'
  },
  '시장동향': {
    bg: 'from-slate-900 via-blue-950 to-amber-950',
    accent: 'text-amber-300',
    pill: 'bg-amber-400/20 text-amber-200 border-amber-300/30',
    icon: 'trending_up',
    label: '중계동 현장 시황 리포트'
  },
  '단지정보': {
    bg: 'from-indigo-950 via-purple-900 to-slate-900',
    accent: 'text-purple-300',
    pill: 'bg-purple-400/20 text-purple-200 border-purple-300/30',
    icon: 'apartment',
    label: '핵심 단지 · 정비사업 분석'
  },
  '전문가칼럼': {
    bg: 'from-slate-900 via-rose-950 to-slate-900',
    accent: 'text-rose-300',
    pill: 'bg-rose-400/20 text-rose-200 border-rose-300/30',
    icon: 'workspace_premium',
    label: '대신부동산 전문가 칼럼'
  }
};

function getCategoryColor(cat) {
  return CATEGORY_COLORS[cat] || 'bg-gray-100 text-gray-700';
}

function getCategoryCover(cat) {
  return CATEGORY_COVERS[cat] || CATEGORY_COVERS['지역소식'];
}

module.exports = {
  SITE_URL,
  fetchPosts,
  escapeHtml,
  escapeJsonForScript,
  renderMarkdown,
  markdownToText,
  getCategoryColor,
  getCategoryCover
};
