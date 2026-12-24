const OFFLINE_MESSAGE = 'Немає зв’язку з сервером. Спробуйте ще раз';

// Sends a request to the API; the session cookie is added by the browser
export async function request(path, body, method = 'GET') {
  let res;
  let data = null;
  try {
    res = await fetch(`/api/${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status !== 204) data = await res.json();
  } catch {
    throw new Error(OFFLINE_MESSAGE);
  }
  if (!res.ok) throw new Error(data?.error ?? OFFLINE_MESSAGE);
  return data;
}
