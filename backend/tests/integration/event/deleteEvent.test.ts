import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../../src/app';
import { authRequest, createTestEvent, createTestUser } from '../../helpers/test.helpers';

describe('Events API - DELETE /api/events/:id', () => {
  it('should allow an admin to delete an event', async () => {
    const { token: adminToken } = await createTestUser('admin');
    const event = await createTestEvent({ eventCode: 'DEL-001' });

    const res = await authRequest(adminToken).delete(`/api/events/${event._id}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.eventCode).toBe('DEL-001');
  });

  it('should reject deletion by a non-admin user with 403', async () => {
    const { token: userToken } = await createTestUser('user');
    const event = await createTestEvent();

    const res = await authRequest(userToken).delete(`/api/events/${event._id}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should reject unauthenticated requests with 401', async () => {
    const event = await createTestEvent();

    const res = await request(app).delete(`/api/events/${event._id}`);

    expect(res.status).toBe(401);
  });

  it('should return 404 when deleting a non-existent event', async () => {
    const { token: adminToken } = await createTestUser('admin');
    const missingId = new mongoose.Types.ObjectId().toString();

    const res = await authRequest(adminToken).delete(`/api/events/${missingId}`);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
