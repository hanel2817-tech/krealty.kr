
const { db } = require('../lib/db');
const { notify } = require('../lib/request-notify');
const crypto = require('node:crypto');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).end();
  }

  try {
    const b = typeof req.body === 'string'
      ? JSON.parse(req.body)
      : req.body || {};

    const s = v => typeof v === 'string'
      ? v.trim()
      : '';

    const category = s(b.category);
    const name = s(b.name);
    const phone = s(b.phone).replace(/[- ]/g, '');
    const d = b.details || {};

    const titles = {
      listing: '간편 매물 접수',
      question: '비공개 문의',
      matching: '맞춤 매물 요청'
    };

    if (
      !['listing', 'question', 'matching'].includes(category) ||
      !name ||
      name.length > 50 ||
      !/^01[016789]\d{7,8}$/.test(phone) ||
      b.consent !== true ||
      b.website ||
      JSON.stringify(d).length > 8000
    ) {
      return res.status(400).json({
        error: '입력 내용을 확인해주세요.'
      });
    }

    const keys = {
      listing: [
        'address',
        'deposit',
        'rent',
        'premium',
        'area',
        'message'
      ],
      question: [
        'message'
      ],
      matching: [
        'region',
        'industry',
        'deposit',
        'rent',
        'area',
        'premium',
        'message'
      ]
    }[category];

    const details = Object.fromEntries(
      keys.map(k => [k, s(d[k]).slice(0, 2000)])
    );

    if (
      (
        category === 'listing' &&
        (
          !details.address ||
          !/^\d+(\.\d+)?$/.test(details.deposit) ||
          !/^\d+(\.\d+)?$/.test(details.rent)
        )
      ) ||
      (
        category === 'question' &&
        !details.message
      )
    ) {
      return res.status(400).json({
        error: '필수 항목을 입력해주세요.'
      });
    }

    if (!process.env.CRON_SECRET) {
      throw Error('configuration');
    }

    for (const v of [
      phone,
      String(
        req.headers['x-real-ip'] ||
        req.headers['x-forwarded-for'] ||
        'unknown'
      ).split(',')[0]
    ]) {
      const k = crypto
        .createHmac(
          'sha256',
          process.env.CRON_SECRET
        )
        .update(v)
        .digest('hex');

      if (
        !await db(
          'rpc/kr_limit',
          'POST',
          { p_key: k }
        )
      ) {
        return res.status(429).json({
          error: '잠시 후 다시 시도해주세요.'
        });
      }
    }

    const [row] = await db(
      'customer_requests',
      'POST',
      {
        category,
        name,
        phone,
        title: titles[category],
        details,
        content: Object.entries(details)
          .map(([k, v]) => k + ': ' + v)
          .join('\n'),
        consent: true,
        status: 'new',
        notification_status: 'pending'
      }
    );

    let status = 'failed';

    try {
      status = await notify(row);
    } catch {
      console.error('Notification failed');
    }

    try {
      await db(
        'customer_requests?id=eq.' + row.id,
        'PATCH',
        {
          notification_status: status
        }
      );
    } catch {
      console.error('Notification status update failed');
    }

    return res.status(200).json({
      ok: true
    });

  } catch (error) {
    console.error('Customer request failed:', {
      name: error.name,
      message: /^Supabase error: \d{3}$/.test(error.message)
        ? error.message
        : 'Internal request error'
    });

    return res.status(500).json({
      error: '접수 처리 오류입니다. 전화로 문의해주세요.'
    });
  }
};
