import type { Article } from '@/types/article';

const FREQUENCY_LABELS: Record<string, string> = {
  immediate: '即时通知',
  daily: '每日摘要',
  weekly: '每周摘要',
};

const CATEGORY_LABELS: Record<string, string> = {
  'research-paper': '研究论文',
  'industry-news': '行业动态',
  'product-release': '产品发布',
  'technical-update': '技术更新',
  general: '综合',
};

export function buildDigestEmail(
  articles: Article[],
  frequency: string,
  siteUrl: string = 'https://aipulse.news'
): { html: string; text: string } {
  const label = FREQUENCY_LABELS[frequency] ?? '订阅通知';
  const now = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const articleRows = articles
    .slice(0, 20) // cap at 20 articles per email
    .map((a) => {
      const cat = CATEGORY_LABELS[a.category] ?? a.category;
      const date = new Date(a.publishedAt).toLocaleDateString('zh-CN');
      const articleUrl = `${siteUrl}/article/${a.id}`;
      const summary = a.summary
        ? a.summary.slice(0, 200) + (a.summary.length > 200 ? '…' : '')
        : '';

      return `
        <tr>
          <td style="padding: 20px 0; border-bottom: 1px solid #f0f0f0;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td>
                  <span style="display:inline-block; padding:2px 8px; border-radius:12px; background:#eff6ff; color:#2563eb; font-size:11px; font-weight:600; margin-bottom:6px;">${cat}</span>
                  <h3 style="margin:0 0 8px 0; font-size:16px; line-height:1.4; font-weight:600;">
                    <a href="${articleUrl}" style="color:#111827; text-decoration:none;">${a.title}</a>
                  </h3>
                  ${summary ? `<p style="margin:0 0 10px 0; font-size:13px; color:#6b7280; line-height:1.6;">${summary}</p>` : ''}
                  <div style="display:flex; align-items:center; gap:12px;">
                    <span style="font-size:12px; color:#9ca3af;">${a.sourceLabel} · ${date}</span>
                    <a href="${articleUrl}" style="font-size:12px; color:#2563eb; text-decoration:none; font-weight:500;">查看详情 →</a>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      `;
    })
    .join('');

  const html = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AIPulse ${label}</title>
</head>
<body style="margin:0; padding:0; background:#f9fafb; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f9fafb; padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0" style="max-width:600px; width:100%;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#2563eb,#7c3aed); border-radius:16px 16px 0 0; padding:28px 32px; text-align:center;">
              <h1 style="margin:0; font-size:24px; font-weight:800; color:#ffffff; letter-spacing:-0.5px;">
                AI<span style="color:#93c5fd;">Pulse</span>
              </h1>
              <p style="margin:8px 0 0; font-size:13px; color:#bfdbfe;">
                ${label} · ${now}
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="background:#ffffff; padding:8px 32px 24px; border-radius:0 0 16px 16px; border:1px solid #e5e7eb; border-top:none;">
              <p style="font-size:14px; color:#6b7280; margin:20px 0 4px;">
                以下是 AIPulse 为你精选的最新 AI 资讯：
              </p>
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                ${articleRows}
              </table>
              ${articles.length === 0 ? '<p style="font-size:14px;color:#9ca3af;text-align:center;padding:32px 0;">暂无新文章</p>' : ''}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 0; text-align:center;">
              <p style="font-size:12px; color:#9ca3af; margin:0 0 8px;">
                你收到此邮件是因为你订阅了 AIPulse 的邮件通知。
              </p>
              <a href="${siteUrl}/profile" style="font-size:12px; color:#6b7280; text-decoration:underline;">
                管理订阅设置
              </a>
              <span style="color:#d1d5db; margin:0 8px;">·</span>
              <a href="${siteUrl}" style="font-size:12px; color:#6b7280; text-decoration:underline;">
                访问 AIPulse
              </a>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  // Plain-text version
  const text = [
    `AIPulse ${label} — ${now}`,
    '='.repeat(40),
    '',
    ...articles.slice(0, 20).map((a, i) => {
      const articleUrl = `${siteUrl}/article/${a.id}`;
      const date = new Date(a.publishedAt).toLocaleDateString('zh-CN');
      return [
        `${i + 1}. ${a.title}`,
        a.summary ? `   ${a.summary.slice(0, 150)}` : '',
        `   来源：${a.sourceLabel} · ${date}`,
        `   链接：${articleUrl}`,
        '',
      ].filter(Boolean).join('\n');
    }),
    '—',
    `管理订阅：${siteUrl}/profile`,
  ].join('\n');

  return { html, text };
}
