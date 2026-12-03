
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
    console.error('Supabase request failed:', response.status);
    throw new Error(`Supabase error: ${response.status}`);
  }

  return text ? JSON.parse(text) : null;
}

module.exports = { db };
