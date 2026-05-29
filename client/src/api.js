export async function fetchScoreV2(username) {
  const res = await fetch(`/api/scorev2?username=${encodeURIComponent(username)}`);
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // if the backend/proxy returns html or empty body, dont blow up here
    data = null;
  }
  if (!res.ok) {
    const msg = data?.error || text || "request failed";
    throw new Error(msg);
  }
  if (!data) {
    // should never happen, but better error than json.parse explosion
    throw new Error("server returned empty response");
  }
  return data;
}

