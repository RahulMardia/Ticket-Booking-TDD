import request from 'supertest';
import app from '../../../src/app';
import EventModel from '../../../src/models/Event';
import { authRequest, buildSampleEvents, createTestUser } from '../../helpers/test.helpers';

describe('Events API - GET /api/events/search', () => {
  let userToken: string;

  beforeEach(async () => {
    const { token } = await createTestUser('user');
    userToken = token;
    await EventModel.insertMany(buildSampleEvents());
  });

  it('should search events by name (case-insensitive partial match)', async () => {
    const res = await authRequest(userToken).get('/api/events/search?name=arijit');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].eventCode).toBe('CON-101');
  });

  it('should flexibly match multi-word search across name, venue, and eventCode', async () => {
    const res = await authRequest(userToken).get('/api/events/search?search=arijit%20stadium');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].eventCode).toBe('CON-101');
  });

  it('should search events by venue (case-insensitive partial match)', async () => {
    const res = await authRequest(userToken).get('/api/events/search?venue=stadium');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
  });

  it('should filter events by category', async () => {
    const res = await authRequest(userToken).get('/api/events/search?category=conference');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].eventCode).toBe('CONF-202');
  });

  it('should filter events by price range (minPrice and maxPrice)', async () => {
    const res = await authRequest(userToken).get(
      '/api/events/search?minPrice=900&maxPrice=2600',
    );

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    const codes = res.body.data.map((e: { eventCode: string }) => e.eventCode);
    expect(codes).toEqual(expect.arrayContaining(['CON-101', 'CONF-202']));
  });

  it('should filter events by date range (startDate and endDate)', async () => {
    const startDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
    const endDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    const res = await authRequest(userToken).get(
      `/api/events/search?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`,
    );

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    const codes = res.body.data.map((e: { eventCode: string }) => e.eventCode);
    expect(codes).toEqual(expect.arrayContaining(['CONF-202', 'SPT-303']));
  });

  it('should reject unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/events/search?category=concert');

    expect(res.status).toBe(401);
  });
});
