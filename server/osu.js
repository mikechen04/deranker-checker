let cachedToken = null;

function mustGetEnv(name) {
  const v = process.env[name];
  if (!v) throw new Error(`missing env var: ${name}`);
  return v;
}

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // ignore, we'll throw below
  }

  if (!res.ok) {
    const msg = data?.error || data?.message || text || `http ${res.status}`;
    throw new Error(msg);
  }

  return data;
}

async function getAccessToken() {
  // basic in-memory cache so we don't request a token every api call
  if (cachedToken && Date.now() < cachedToken.expiresAtMs - 10_000) {
    return cachedToken.token;
  }

  const clientId = mustGetEnv("OSU_CLIENT_ID");
  const clientSecret = mustGetEnv("OSU_CLIENT_SECRET");

  const data = await fetchJson("https://osu.ppy.sh/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: Number(clientId),
      client_secret: clientSecret,
      grant_type: "client_credentials",
      scope: "public"
    })
  });

  cachedToken = {
    token: data.access_token,
    // expires_in is seconds
    expiresAtMs: Date.now() + (data.expires_in || 0) * 1000
  };

  return cachedToken.token;
}

export async function osuGet(path) {
  const token = await getAccessToken();
  return await fetchJson(`https://osu.ppy.sh/api/v2${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json"
    }
  });
}

export function sumMonthlyPlaycounts(userJson, sinceDateStrOrNull) {
  const months = userJson?.monthly_playcounts || [];
  let sum = 0;

  for (const m of months) {
    // start_date is like "2024-01-01"
    if (sinceDateStrOrNull && m.start_date < sinceDateStrOrNull) continue;
    sum += Number(m.count || 0);
  }

  return sum;
}

// get monthly play rows since a date, sorted oldest first
export function getMonthlySince(userJson, sinceDateStr) {
  const months = userJson?.monthly_playcounts || [];
  const out = [];

  for (const m of months) {
    if (m.start_date < sinceDateStr) continue;
    out.push({
      date: m.start_date,
      count: Number(m.count || 0)
    });
  }

  out.sort((a, b) => a.date.localeCompare(b.date));
  return out;
}

