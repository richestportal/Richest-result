/**
 * Safe fetch JSON utility to guarantee that non-JSON or HTML error pages
 * never throw "Unexpected token '<', <!... is not valid JSON".
 */
export async function safeFetchJson<T = any>(
  input: RequestInfo | URL,
  init?: RequestInit,
  fallbackValue: T | null = null
): Promise<{ ok: boolean; status: number; data: T | null; error?: string }> {
  try {
    const res = await fetch(input, init);
    const contentType = res.headers.get('content-type') || '';

    if (!res.ok) {
      let errorMsg = `HTTP Error ${res.status}`;
      if (contentType.includes('application/json')) {
        try {
          const errData = await res.json();
          errorMsg = errData?.error || errData?.message || errorMsg;
        } catch {
          // ignore parsing error
        }
      }
      return { ok: false, status: res.status, data: fallbackValue, error: errorMsg };
    }

    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        status: res.status,
        data: fallbackValue,
        error: 'Received non-JSON response from server'
      };
    }

    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      data: fallbackValue,
      error: err?.message || 'Network request failed'
    };
  }
}

/**
 * Safe helper for response.json() in promise chains:
 * fetch(...).then(safeJson).then(data => ...)
 */
export async function safeJson<T = any>(res: Response): Promise<T | null> {
  try {
    const contentType = res.headers.get('content-type') || '';
    if (!res.ok || !contentType.includes('application/json')) {
      return null;
    }
    return await res.json();
  } catch {
    return null;
  }
}
