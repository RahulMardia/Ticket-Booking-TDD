import request from 'supertest';
import app from '../../../src/app';
import { authRequest, createTestEvent, createTestUser } from '../../helpers/test.helpers';

describe('Bookings API - GET /api/bookings/me', () => {
  it('should return only the logged-in user bookings with event details', async () => {
    const { token: user1Token } = await createTestUser('user');
    const { token: user2Token } = await createTestUser('user');

    const event1 = await createTestEvent({ eventCode: 'ME-001', ticketPrice: 500 });
    const event2 = await createTestEvent({ eventCode: 'ME-002', ticketPrice: 900 });

    await authRequest(user1Token).post(`/api/events/${event1._id}/book`).send({ tickets: 2 });
    await authRequest(user2Token).post(`/api/events/${event2._id}/book`).send({ tickets: 1 });

    const res = await authRequest(user1Token).get('/api/bookings/me');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].tickets).toBe(2);
    expect(res.body.data[0].totalPrice).toBe(1000);
    expect(res.body.data[0].status).toBe('confirmed');
    expect(res.body.data[0].event.eventCode).toBe('ME-001');
  });

  it('should reject unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/bookings/me');

    expect(res.status).toBe(401);
  });
});
