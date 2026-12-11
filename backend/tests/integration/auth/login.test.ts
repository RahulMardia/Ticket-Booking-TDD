import request from 'supertest';
import app from '../../../src/app';

describe('Auth API - POST /api/auth/login', () => {
  const testUser = {
    name: 'Rahul',
    email: 'rahullogin@test.com',
    password: 'Password123',
  };

  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(testUser);
  });

  it('should login successfully with valid credentials and return a JWT token', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.data).toMatchObject({
      name: testUser.name,
      email: testUser.email,
      role: 'user',
    });
    expect(res.body.data.password).toBeUndefined();
  });

  it('should return 401 for an unregistered email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nonexistent@test.com',
      password: 'Password123',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return 401 for an incorrect password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
      password: 'WrongPassword1',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('should return 400 when email or password is missing', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: testUser.email,
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
