import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../../src/app';
import EventModel from '../../../src/models/Event';
import BookingModel from '../../../src/models/Booking';
import { authRequest, createTestEvent, createTestUser } from '../../helpers/test.helpers';

describe('Bookings API - POST /api/bookings/:id/cancel', () => {
  it('should allow the booking owner to cancel before the event starts and restore seats', async () => {
    const { token } = await createTestUser('user');
    const event = await createTestEvent({ seatsAvailable: 10 });

    const bookRes = await authRequest(token)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 4 });
    const bookingId = bookRes.body.data._id;

    const cancelRes = await authRequest(token).post(`/api/bookings/${bookingId}/cancel`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.success).toBe(true);
    expect(cancelRes.body.data.status).toBe('cancelled');

    const updatedEvent = await EventModel.findById(event._id);
    expect(updatedEvent?.seatsAvailable).toBe(10);
  });

  it('should forbid another user from cancelling someone else booking (403)', async () => {
    const { token: ownerToken } = await createTestUser('user');
    const { token: otherToken } = await createTestUser('user');
    const event = await createTestEvent({ seatsAvailable: 10 });

    const bookRes = await authRequest(ownerToken)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 2 });
    const bookingId = bookRes.body.data._id;

    const cancelRes = await authRequest(otherToken).post(`/api/bookings/${bookingId}/cancel`);

    expect(cancelRes.status).toBe(403);
    expect(cancelRes.body.success).toBe(false);

    const updatedEvent = await EventModel.findById(event._id);
    expect(updatedEvent?.seatsAvailable).toBe(8);
  });

  it('should reject cancelling an already cancelled booking (400)', async () => {
    const { token } = await createTestUser('user');
    const event = await createTestEvent({ seatsAvailable: 10 });

    const bookRes = await authRequest(token)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 3 });
    const bookingId = bookRes.body.data._id;

    await authRequest(token).post(`/api/bookings/${bookingId}/cancel`);
    const secondCancel = await authRequest(token).post(`/api/bookings/${bookingId}/cancel`);

    expect(secondCancel.status).toBe(400);
    expect(secondCancel.body.success).toBe(false);

    const updatedEvent = await EventModel.findById(event._id);
    expect(updatedEvent?.seatsAvailable).toBe(10);
  });

  it('should reject cancelling a booking after the event has started (400)', async () => {
    const { user, token } = await createTestUser('user');
    const pastEvent = await createTestEvent({
      dateTime: new Date(Date.now() - 60 * 60 * 1000),
      seatsAvailable: 10,
    });

    const booking = await BookingModel.create({
      user: user._id,
      event: pastEvent._id,
      tickets: 2,
      totalPrice: 3000,
      status: 'confirmed',
    });

    const cancelRes = await authRequest(token).post(`/api/bookings/${booking._id}/cancel`);

    expect(cancelRes.status).toBe(400);
    expect(cancelRes.body.success).toBe(false);
  });

  it('should return 404 for a non-existent booking', async () => {
    const { token } = await createTestUser('user');
    const missingId = new mongoose.Types.ObjectId().toString();

    const res = await authRequest(token).post(`/api/bookings/${missingId}/cancel`);

    expect(res.status).toBe(404);
  });

  it('should reject unauthenticated requests with 401', async () => {
    const missingId = new mongoose.Types.ObjectId().toString();

    const res = await request(app).post(`/api/bookings/${missingId}/cancel`);

    expect(res.status).toBe(401);
  });
});
