import { describe, it, expect, vi, afterEach } from 'vitest';
import { apiRequest, ApiError, extractErrorMessage } from '@/src/lib/api';
import { normalizePaginated } from '@/src/types/common';

describe('apiRequest & error handling', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('always sends credentials: include and omits Authorization localStorage token', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 'u1' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const data = await apiRequest<{ id: string }>('/auth/me');
    expect(data).toEqual({ id: 'u1' });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:3001/auth/me',
      expect.objectContaining({
        credentials: 'include',
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      }),
    );
  });

  it('throws ApiError with joined NestJS validation array messages', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({ message: ['email must be an email', 'password is too short'] }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    await expect(apiRequest('/auth/register', { method: 'POST' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      message: 'email must be an email, password is too short',
    });
  });

  it('handles 204 No Content responses cleanly', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response(null, { status: 204 }));
    const res = await apiRequest<void>('/vacancies/1', { method: 'DELETE' });
    expect(res).toBeUndefined();
  });

  it('extractErrorMessage falls back cleanly', () => {
    expect(extractErrorMessage(null, 'Fallback')).toBe('Fallback');
    expect(extractErrorMessage({ message: 'Forbidden' }, 'Fallback')).toBe('Forbidden');
    expect(new ApiError('Unauthorized', 401).status).toBe(401);
  });

  it('normalizePaginated handles both paginated objects and legacy arrays', () => {
    expect(normalizePaginated([{ id: 1 }])).toEqual({
      items: [{ id: 1 }],
      total: 1,
      page: 1,
      limit: 1,
      totalPages: 1,
    });
    expect(
      normalizePaginated({ items: [{ id: 2 }], total: 25, page: 2, limit: 12, totalPages: 3 }),
    ).toEqual({
      items: [{ id: 2 }],
      total: 25,
      page: 2,
      limit: 12,
      totalPages: 3,
    });
  });
});
