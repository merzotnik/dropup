import { request } from './request';

export const getOrders = async () => (await request('orders')).orders;
export const getTransactions = async () => (await request('transactions')).transactions;
export const createOrder = async (body) => (await request('orders', body, 'POST')).order;
export const setAvailability = (id, values) => request(`products/${id}/availability`, values, 'PATCH');
export const setOrderStatus = (id, status) => request(`orders/${id}`, { status }, 'PATCH');
