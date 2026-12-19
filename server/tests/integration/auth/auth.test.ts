// Legacy /api/v1/auth was removed (its tables no longer exist). It must say so, not 500.

import request from 'supertest';
import app from '@/app';

jest.mock('@/utils/logger');

describe('Legacy /api/v1/auth', () => {
  it.each(['login', 'register', 'refresh'])('POST /api/v1/auth/%s returns 410 Gone', async (action) => {
    const res = await request(app).post(`/api/v1/auth/${action}`).send({});
    expect(res.status).toBe(410);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/\/api\/users\/login/);
  });
});
