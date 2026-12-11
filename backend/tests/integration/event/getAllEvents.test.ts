import request from 'supertest';
import app from '../../../src/app';
import { authRequest, createTestEvent, createTestUser } from '../../helpers/test.helpers';

describe('Events API - GET /api/events', () => {
  it('should return all upcoming events sorted by dateTime and exclude past events', async () => {
    const { token } = await createTestUser('user');

    // Past event (should NOT be returned)
    await createTestEvent({
      eventCode: 'PAST-001',
      name: 'Past Concert',
      dateTime: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    });

    // Upcoming events
    const laterEvent = await createTestEvent({
      eventCode: 'UP-002',
      name: 'Later Event',
      dateTime: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
    });
    const soonerEvent = await createTestEvent({
      eventCode: 'UP-001',
      name: 'Sooner Event',
      dateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    });

    const res = await authRequest(token).get('/api/events');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data[0].eventCode).toBe(soonerEvent.eventCode);
    expect(res.body.data[1].eventCode).toBe(laterEvent.eventCode);
  });

  it('should reject unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/events');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});
