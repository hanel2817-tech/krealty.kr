
const { db } = require('../lib/db');

module.exports = async (req, res) => {

  if (
    !process.env.CRON_SECRET ||
    req.headers.authorization !==
      'Bearer ' + process.env.CRON_SECRET
  ) {
    return res.status(401).end();
  }

  try {
    const d = new Date();

    d.setUTCMonth(d.getUTCMonth() - 6);

    await db(
      'customer_requests?status=eq.done' +
      '&completed_at=lt.' +
      encodeURIComponent(d.toISOString()) +
      '&photo_paths=eq.%7B%7D',
      'DELETE'
    );

    await db(
      'kr_rate?expires=lt.' +
      encodeURIComponent(new Date().toISOString()),
      'DELETE'
    );

    res.status(200).json({
      ok: true
    });

  } catch {
    res.status(500).end();
  }
};
