import request from 'supertest';
import app from '../../src/app';
import { generateToken } from '../../src/utils/jwt';
import UserModel from '../../src/models/User';
import EventModel from '../../src/models/Event';

const daysFromNow = (days: number): Date => {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
};

export const createTestUser = async (role: 'user' | 'admin' = 'user') => {
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const user = await UserModel.create({
    name: role === 'admin' ? 'Admin User' : 'Test User',
    email: `test-${role}-${uniqueSuffix}@example.com`,
    password: 'TestPassword123',
    role,
  });

  const token = generateToken({ id: user._id.toString(), role: user.role });

  return { user, token };
};

export const createTestEvent = async (overrides: Record<string, unknown> = {}) => {
  const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const defaultEvent = {
    eventCode: `EVT-${uniqueSuffix}`,
    name: 'Summer Rock Concert',
    venue: 'Grand Arena',
    category: 'concert',
    dateTime: daysFromNow(10),
    ticketPrice: 1500,
    seatsAvailable: 100,
    ...overrides,
  };

  return EventModel.create(defaultEvent);
};

export const authRequest = (token: string) => {
  return {
    get: (url: string) => request(app).get(url).set('Authorization', `Bearer ${token}`),
    post: (url: string) => request(app).post(url).set('Authorization', `Bearer ${token}`),
    put: (url: string) => request(app).put(url).set('Authorization', `Bearer ${token}`),
    delete: (url: string) => request(app).delete(url).set('Authorization', `Bearer ${token}`),
  };
};

export const buildSampleEvents = () => [
  {
    eventCode: 'CON-101',
    name: 'Arijit Live Concert',
    venue: 'DY Patil Stadium',
    category: 'concert',
    dateTime: daysFromNow(5),
    ticketPrice: 2500,
    seatsAvailable: 200,
  },
  {
    eventCode: 'CONF-202',
    name: 'JS Tech Conference',
    venue: 'Convention Center',
    category: 'conference',
    dateTime: daysFromNow(15),
    ticketPrice: 1000,
    seatsAvailable: 150,
  },
  {
    eventCode: 'SPT-303',
    name: 'Premier Cricket Final',
    venue: 'Wankhede Stadium',
    category: 'sports',
    dateTime: daysFromNow(25),
    ticketPrice: 4000,
    seatsAvailable: 500,
  },
  {
    eventCode: 'THT-404',
    name: 'Shakespeare Night',
    venue: 'Royal Theatre',
    category: 'theatre',
    dateTime: daysFromNow(40),
    ticketPrice: 800,
    seatsAvailable: 80,
  },
];
