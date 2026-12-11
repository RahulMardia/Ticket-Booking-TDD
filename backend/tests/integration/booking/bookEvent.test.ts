import mongoose from 'mongoose';
import request from 'supertest';
import app from '../../../src/app';
import EventModel from '../../../src/models/Event';
import BookingModel from '../../../src/models/Booking';
import { authRequest, createTestEvent, createTestUser } from '../../helpers/test.helpers';

describe('Bookings API - POST /api/events/:id/book', () => {
  it('should book tickets, create a booking record, and decrease seatsAvailable', async () => {
    const { user, token } = await createTestUser('user');
    const event = await createTestEvent({
      eventCode: 'BOOK-001',
      ticketPrice: 1200,
      seatsAvailable: 10,
    });

    const res = await authRequest(token)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.tickets).toBe(3);
    expect(res.body.data.totalPrice).toBe(3600);
    expect(res.body.data.status).toBe('confirmed');
    expect(res.body.data.bookedAt).toBeDefined();

    const updatedEvent = await EventModel.findById(event._id);
    expect(updatedEvent?.seatsAvailable).toBe(7);

    const savedBooking = await BookingModel.findById(res.body.data._id);
    expect(savedBooking).not.toBeNull();
    expect(savedBooking?.user.toString()).toBe(user._id.toString());
    expect(savedBooking?.totalPrice).toBe(3600);
  });

  it('should reject invalid ticket counts (0, negative, decimal, missing) without changing seats', async () => {
    const { token } = await createTestUser('user');
    const event = await createTestEvent({ seatsAvailable: 10 });

    for (const payload of [{ tickets: 0 }, { tickets: -2 }, { tickets: 1.5 }, {}]) {
      const res = await authRequest(token)
        .post(`/api/events/${event._id}/book`)
        .send(payload);

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    }

    const unchangedEvent = await EventModel.findById(event._id);
    expect(unchangedEvent?.seatsAvailable).toBe(10);
  });

  it('should reject booking when requested tickets exceed seatsAvailable without changing seats', async () => {
    const { token } = await createTestUser('user');
    const event = await createTestEvent({ seatsAvailable: 4 });

    const res = await authRequest(token)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 5 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);

    const unchangedEvent = await EventModel.findById(event._id);
    expect(unchangedEvent?.seatsAvailable).toBe(4);
  });

  it('should reject booking an event whose dateTime has already passed', async () => {
    const { token } = await createTestUser('user');
    const pastEvent = await createTestEvent({
      dateTime: new Date(Date.now() - 60 * 60 * 1000),
      seatsAvailable: 20,
    });

    const res = await authRequest(token)
      .post(`/api/events/${pastEvent._id}/book`)
      .send({ tickets: 2 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);

    const unchangedEvent = await EventModel.findById(pastEvent._id);
    expect(unchangedEvent?.seatsAvailable).toBe(20);
  });

  it('should return 404 for a non-existent event', async () => {
    const { token } = await createTestUser('user');
    const missingId = new mongoose.Types.ObjectId().toString();

    const res = await authRequest(token)
      .post(`/api/events/${missingId}/book`)
      .send({ tickets: 1 });

    expect(res.status).toBe(404);
  });

  it('should reject unauthenticated requests with 401', async () => {
    const event = await createTestEvent();

    const res = await request(app)
      .post(`/api/events/${event._id}/book`)
      .send({ tickets: 1 });

    expect(res.status).toBe(401);
  });
});
