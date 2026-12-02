
function decode(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

module.exports = async function(req, res) {
  try {
    const r = await fetch(
      'https://rss.blog.naver.com/hanel2817.xml',
      { signal: AbortSignal.timeout(8000) }
    );

    if (!r.ok) throw Error('RSS unavailable');

    const xml = await r.text();

    const rows = [
      ...xml.matchAll(
        /<item\b[^>]*>([\s\S]*?)<\/item>/gi
      )
    ].map(m => {
      const get = k => decode(
        m[1].match(
          new RegExp(
            '<' + k + '[^>]*>([\\s\\S]*?)</' +
            k + '>', 'i'
          )
        )?.[1] || ''
      ).trim();

      return {
        title: get('title'),
        link: get('link'),
        description: get('description'),
        pubDate: get('pubDate')
      };
    }).filter(x =>
      x.title &&
      /^https:\/\/(m\.)?blog\.naver\.com\//i.test(x.link)
    );

    res.setHeader(
      'Cache-Control',
      's-maxage=300, stale-while-revalidate=600'
    );

    res.status(200).json(rows);

  } catch (e) {
    res.status(502).json({
      error: 'RSS unavailable'
    });
  }
};
