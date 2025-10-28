import { APIRequestContext } from '@playwright/test';

export const BASE_URL = 'https://fakestoreapi.com';

export async function get(request: APIRequestContext, path: string) {
  return request.get(`${BASE_URL}${path}`);
}

export async function post(request: APIRequestContext, path: string, data: any) {
  return request.post(`${BASE_URL}${path}`, { data });
}

export async function put(request: APIRequestContext, path: string, data: any) {
  return request.put(`${BASE_URL}${path}`, { data });
}

export async function del(request: APIRequestContext, path: string) {
  return request.delete(`${BASE_URL}${path}`);
}
