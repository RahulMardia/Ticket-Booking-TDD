import mongoose from 'mongoose';
import { authRequest, createTestEvent, createTestUser } from '../../helpers/test.helpers';

describe('Events API - PUT /api/events/:id', () => {
  it('should allow an admin to update event details', async () => {
    const { token: adminToken } = await createTestUser('admin');
    const event = await createTestEvent({ eventCode: 'UPD-001', name: 'Old Name' });

    const res = await authRequest(adminToken)
      .put(`/api/events/${event._id}`)
      .send({
        eventCode: 'UPD-001',
        name: 'Updated Concert Name',
        ticketPrice: 2200,
      });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Updated Concert Name');
    expect(res.body.data.ticketPrice).toBe(2200);
  });

  it('should reject update if new eventCode already belongs to another event (409)', async () => {
    const { token: adminToken } = await createTestUser('admin');
    await createTestEvent({ eventCode: 'EXISTING-001' });
    const targetEvent = await createTestEvent({ eventCode: 'TARGET-002' });

    const res = await authRequest(adminToken)
      .put(`/api/events/${targetEvent._id}`)
      .send({ eventCode: 'EXISTING-001' });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/event code/i);
  });

  it('should reject update by a non-admin user with 403', async () => {
    const { token: userToken } = await createTestUser('user');
    const event = await createTestEvent();

    const res = await authRequest(userToken)
      .put(`/api/events/${event._id}`)
      .send({ name: 'Hacked Name' });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('should return 404 when updating a non-existent event', async () => {
    const { token: adminToken } = await createTestUser('admin');
    const missingId = new mongoose.Types.ObjectId().toString();

    const res = await authRequest(adminToken)
      .put(`/api/events/${missingId}`)
      .send({ name: 'Does Not Exist' });

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});
