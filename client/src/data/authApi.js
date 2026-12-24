import { request } from './request';

export const getCurrentUser = async () => (await request('auth/me')).user;
export const register = async (form) => (await request('auth/register', form, 'POST')).user;
export const login = async (form) => (await request('auth/login', form, 'POST')).user;
export const logout = async () => {
  await request('auth/logout', null, 'POST');
};
