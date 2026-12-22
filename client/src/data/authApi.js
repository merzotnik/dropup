const OFFLINE_MESSAGE = 'Немає зв’язку з сервером. Спробуйте ще раз';

// Sends a request to /api/auth; the session cookie is added by the browser
async function request(path, body, method = 'POST') {
  let res;
  let data = null;
  try {
    res = await fetch(`/api/auth/${path}`, {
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

export const getCurrentUser = async () => (await request('me', null, 'GET')).user;
export const register = async (form) => (await request('register', form)).user;
export const login = async (form) => (await request('login', form)).user;
export const logout = async () => {
  await request('logout');
};
