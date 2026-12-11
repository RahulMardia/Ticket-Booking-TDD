import request from 'supertest';
import app from '../../../src/app';
import { authRequest, createTestUser } from '../../helpers/test.helpers';

describe('Events API - POST /api/events', () => {
  const validEventPayload = {
    eventCode: 'EVT-001',
    name: 'Coldplay World Tour',
    venue: 'National Stadium',
    category: 'concert',
    dateTime: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    ticketPrice: 3500,
    seatsAvailable: 250,
  };

  it('should allow an admin to create a new event and return 201', async () => {
    const { token: adminToken } = await createTestUser('admin');

    const res = await authRequest(adminToken).post('/api/events').send(validEventPayload);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({
      eventCode: validEventPayload.eventCode,
      name: validEventPayload.name,
      venue: validEventPayload.venue,
      category: validEventPayload.category,
      ticketPrice: validEventPayload.ticketPrice,
      seatsAvailable: validEventPayload.seatsAvailable,
    });
    expect(res.body.data._id).toBeDefined();
  });

  it('should reject creation by a non-admin user with 403', async () => {
    const { token: userToken } = await createTestUser('user');

    const res = await authRequest(userToken).post('/api/events').send(validEventPayload);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should reject unauthenticated requests with 401', async () => {
    const res = await request(app).post('/api/events').send(validEventPayload);

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should reject duplicate eventCode with 409', async () => {
    const { token: adminToken } = await createTestUser('admin');

    await authRequest(adminToken).post('/api/events').send(validEventPayload);

    const res = await authRequest(adminToken)
      .post('/api/events')
      .send({
        ...validEventPayload,
        name: 'Different Event Same Code',
      });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/event code/i);
  });

  it('should reject missing required fields or invalid numbers with 400', async () => {
    const { token: adminToken } = await createTestUser('admin');

    const res = await authRequest(adminToken).post('/api/events').send({
      eventCode: 'EVT-BAD',
      name: 'Incomplete Event',
      ticketPrice: -10,
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
