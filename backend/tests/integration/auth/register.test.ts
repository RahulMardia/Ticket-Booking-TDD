import request from 'supertest';
import app from '../../../src/app';

describe('Auth API - POST /api/auth/register', () => {
  it('should register a new user and return 201 with a JWT token', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Rahul',
      email: 'rahul@test.com',
      password: 'Password123',
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.data).toMatchObject({
      name: 'Rahul',
      email: 'rahul@test.com',
      role: 'user',
    });
    expect(res.body.data.password).toBeUndefined();
  });

  it('should always assign role "user" even if admin role is passed', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Attempted Admin',
      email: 'sneaky@test.com',
      password: 'Password123',
      role: 'admin',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.role).toBe('user');
  });

  it('should reject duplicate email registration with 409', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Rahul',
      email: 'duplicate@test.com',
      password: 'Password123',
    });

    const res = await request(app).post('/api/auth/register').send({
      name: 'Rahul 2',
      email: 'duplicate@test.com',
      password: 'Password123',
    });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('should reject weak passwords with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Rahul',
      email: 'weak@test.com',
      password: '123',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('should reject missing required fields with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      email: 'missing@test.com',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
