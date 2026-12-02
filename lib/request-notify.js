
const crypto = require('node:crypto');

exports.notify = async function (row) {
  const e = process.env;

  if (![
    'SOLAPI_API_KEY',
    'SOLAPI_API_SECRET',
    'SOLAPI_PFID',
    'SOLAPI_TEMPLATE_ID',
    'SOLAPI_FROM_NUMBER',
    'ADMIN_PHONE'
  ].every(k => e[k])) {
    return 'not_configured';
  }

  const date = new Date().toISOString();
  const salt = crypto.randomBytes(32).toString('hex');

  const signature = crypto
    .createHmac('sha256', e.SOLAPI_API_SECRET)
    .update(date + salt)
    .digest('hex');

  const r = await fetch(
    'https://api.solapi.com/messages/v4/send-many/detail',
    {
      method: 'POST',
      headers: {
        Authorization: `HMAC-SHA256 apiKey=${e.SOLAPI_API_KEY}, date=${date}, salt=${salt}, signature=${signature}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messages: [{
          to: e.ADMIN_PHONE,
          from: e.SOLAPI_FROM_NUMBER,
          kakaoOptions: {
            pfId: e.SOLAPI_PFID,
            templateId: e.SOLAPI_TEMPLATE_ID,
            disableSms: true,
            variables: {
              '#{접수유형}': {
                listing: '간편 매물 접수',
                question: '비공개 문의',
                matching: '맞춤 매물 요청'
              }[row.category],
              '#{접수일시}': new Date(
                row.created_at
              ).toLocaleString('ko-KR', {
                timeZone: 'Asia/Seoul'
              })
            }
          }
        }]
      })
    }
  );

  const j = await r.json();

  return r.ok &&
    j.groupInfo?.count?.registeredSuccess > 0 &&
    !j.failedMessageList?.length
    ? 'submitted'
    : 'failed';
};

