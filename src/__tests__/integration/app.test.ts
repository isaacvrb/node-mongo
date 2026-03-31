import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { app } from '../../app';

describe('App routes', () => {
  it('GET /ping should return 200 with pong', async () => {
    const res = await request(app).get('/ping');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ pong: true });
  });

  it('unknown route should return 404', async () => {
    const res = await request(app).get('/this-does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });
});
