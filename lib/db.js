
async function db(path, method = 'GET', body) {
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!url || !key) {
    throw new Error('Supabase environment variables missing');
  }

  const headers = {
    apikey: key,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  };

  if (!key.startsWith('sb_secret_')) {
    headers.Authorization = `Bearer ${key}`;
  }

  const response = await fetch(
    `${url.replace(/\/+$/, '')}/rest/v1/${path}`,
    {
      method,
      headers,
      body: body === undefined
        ? undefined
        : JSON.stringify(body)
    }
  );

  const text = await response.text();

  if (!response.ok) {
    let error = {};

    try {
      error = JSON.parse(text);
    } catch {}

    const missingColumn = String(error.message || '')
      .match(/null value in column "([^"]+)"/i);

    console.error('Supabase detailed error:', {
      status: response.status,
      endpoint: path.split('?')[0],
      code: error.code || 'unknown',
      missing_column: missingColumn?.[1] || 'unknown',
      sent_columns: Object.keys(body || {})
    });

    throw new Error(`Supabase error: ${response.status}`);
  }

  return text ? JSON.parse(text) : null;
}

module.exports = { db };
