/**
 * Safely sends a POST JSON request and parses JSON only when the server
 * responds with `application/json`, preventing HTML error pages from crashing `res.json()`.
 */
export async function postJson<TResponse>(
  url: string,
  payload: unknown
): Promise<TResponse> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
  } catch (networkErr) {
    const detail = networkErr instanceof Error ? networkErr.message : 'Network connection failed';
    throw new Error(`Could not reach the Prompt Gym server (${detail}). Please check your connection and try again.`);
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    const rawPreview = (await response.text().catch(() => '')).trim().slice(0, 140);
    throw new Error(
      `API route ${url} returned an unexpected non-JSON response (HTTP ${response.status}).${
        rawPreview.startsWith('<') ? ' Received HTML instead of JSON.' : ''
      }`
    );
  }

  let parsed: unknown;
  try {
    parsed = await response.json();
  } catch {
    throw new Error(`API route ${url} returned invalid JSON (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    const errRecord = (parsed && typeof parsed === 'object' ? parsed : {}) as {
      error?: string;
      message?: string;
    };
    throw new Error(
      errRecord.error || errRecord.message || `Request to ${url} failed (HTTP ${response.status}).`
    );
  }

  return parsed as TResponse;
}
