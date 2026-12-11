import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../../src/app';
import { authRequest, createTestEvent, createTestUser } from '../../helpers/test.helpers';

describe('Bookings API - POST /api/events/:id/add-seats', () => {
  it('should allow an admin to add seats to an event', async () => {
    const { token: adminToken } = await createTestUser('admin');
    const event = await createTestEvent({ seatsAvailable: 20 });

    const res = await authRequest(adminToken)
      .post(`/api/events/${event._id}/add-seats`)
      .send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.seatsAvailable).toBe(70);
  });

  it('should reject non-admin users with 403', async () => {
    const { token: userToken } = await createTestUser('user');
    const event = await createTestEvent({ seatsAvailable: 20 });

    const res = await authRequest(userToken)
      .post(`/api/events/${event._id}/add-seats`)
      .send({ seats: 50 });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should reject invalid seat counts (0, negative, decimal, missing) with 400', async () => {
    const { token: adminToken } = await createTestUser('admin');
    const event = await createTestEvent({ seatsAvailable: 20 });

    for (const payload of [{ seats: 0 }, { seats: -10 }, { seats: 2.5 }, {}]) {
      const res = await authRequest(adminToken)
        .post(`/api/events/${event._id}/add-seats`)
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    }
  });

  it('should return 404 for a non-existent event', async () => {
    const { token: adminToken } = await createTestUser('admin');
    const missingId = new mongoose.Types.ObjectId().toString();

    const res = await authRequest(adminToken)
      .post(`/api/events/${missingId}/add-seats`)
      .send({ seats: 10 });

    expect(res.status).toBe(404);
  });

  it('should reject unauthenticated requests with 401', async () => {
    const event = await createTestEvent();

    const res = await request(app)
      .post(`/api/events/${event._id}/add-seats`)
      .send({ seats: 10 });

    expect(res.status).toBe(401);
  });
});
