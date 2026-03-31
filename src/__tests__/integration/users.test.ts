import { describe, it, expect, beforeAll, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import { app } from '../../app';
import User from '../../models/User';

beforeAll(async () => {
  await mongoose.connect(process.env['MONGO_URI']!);
});

beforeEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});

// ─── helpers ────────────────────────────────────────────────────────────────

const validUser = {
  firstName: 'Alice',
  lastName: 'Smith',
  age: 30,
  email: 'alice@example.com',
  interests: ['coding'],
};

async function createUser(data = validUser) {
  const res = await request(app).post('/users').send(data);
  return res;
}

// ─── POST /users ─────────────────────────────────────────────────────────────

describe('POST /users', () => {
  it('should create a user and return 201', async () => {
    const res = await createUser();
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({
      age: validUser.age,
      email: validUser.email,
    });
  });

  it('should return 400 for invalid body', async () => {
    const res = await request(app).post('/users').send({ email: 'not-an-email', age: -5 });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation error');
  });

  it('should return 409 for duplicate email', async () => {
    await createUser();
    const res = await createUser();
    expect(res.status).toBe(409);
  });

  it('should return 400 when required fields are missing', async () => {
    const res = await request(app).post('/users').send({});
    expect(res.status).toBe(400);
  });
});

// ─── GET /users ───────────────────────────────────────────────────────────────

describe('GET /users', () => {
  it('should return paginated users', async () => {
    await createUser();
    await createUser({ ...validUser, email: 'bob@example.com', firstName: 'Bob' });

    const res = await request(app).get('/users').query({ page: 1, pageSize: 10 });
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(2);
    expect(res.body.users).toHaveLength(2);
    expect(res.body.page).toBe(1);
    expect(res.body.pageSize).toBe(10);
  });

  it('should respect pageSize', async () => {
    for (let i = 0; i < 5; i++) {
      await createUser({ ...validUser, email: `user${i}@example.com`, firstName: `User${i}` });
    }
    const res = await request(app).get('/users').query({ page: 1, pageSize: 2 });
    expect(res.status).toBe(200);
    expect(res.body.users).toHaveLength(2);
    expect(res.body.total).toBe(5);
  });

  it('should use defaults when query params are omitted', async () => {
    const res = await request(app).get('/users');
    expect(res.status).toBe(200);
    expect(res.body.page).toBe(1);
    expect(res.body.pageSize).toBe(10);
  });
});

// ─── GET /users/:id ───────────────────────────────────────────────────────────

describe('GET /users/:id', () => {
  it('should return the user by id', async () => {
    const created = await createUser();
    const id = created.body.user._id;

    const res = await request(app).get(`/users/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.user._id).toBe(id);
  });

  it('should return 404 when user not found', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).get(`/users/${fakeId}`);
    expect(res.status).toBe(404);
  });

  it('should return 400 for invalid id format', async () => {
    const res = await request(app).get('/users/invalid-id');
    expect(res.status).toBe(400);
  });
});

// ─── GET /users/first-name/:firstName ────────────────────────────────────────

describe('GET /users/first-name/:firstName', () => {
  it('should return user by first name', async () => {
    await createUser();
    const res = await request(app).get('/users/first-name/Alice');
    expect(res.status).toBe(200);
    expect(res.body.user).not.toBeNull();
  });

  it('should return null when no user matches', async () => {
    const res = await request(app).get('/users/first-name/Nobody');
    expect(res.status).toBe(200);
    expect(res.body.user).toBeNull();
  });
});

// ─── GET /users/interest/:interest ───────────────────────────────────────────

describe('GET /users/interest/:interest', () => {
  it('should return users that have the interest', async () => {
    await createUser();
    await createUser({ ...validUser, email: 'bob@example.com', firstName: 'Bob', interests: ['gaming'] });

    const res = await request(app).get('/users/interest/coding');
    expect(res.status).toBe(200);
    expect(res.body.users).toHaveLength(1);
    expect(res.body.users[0].email).toBe('alice@example.com');
  });

  it('should return empty array when no match', async () => {
    const res = await request(app).get('/users/interest/unknown');
    expect(res.status).toBe(200);
    expect(res.body.users).toEqual([]);
  });
});

// ─── PUT /users/:id ───────────────────────────────────────────────────────────

describe('PUT /users/:id', () => {
  it('should update the user', async () => {
    const created = await createUser();
    const id = created.body.user._id;

    const res = await request(app).put(`/users/${id}`).send({ age: 35 });
    expect(res.status).toBe(200);
    expect(res.body.user.age).toBe(35);
  });

  it('should return 404 when user not found', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).put(`/users/${fakeId}`).send({ age: 25 });
    expect(res.status).toBe(404);
  });

  it('should ignore unrecognised fields (partial update)', async () => {
    const created = await createUser();
    const id = created.body.user._id;

    const res = await request(app).put(`/users/${id}`).send({ firstName: 'Updated' });
    expect(res.status).toBe(200);
    expect(res.body.user.name.firstName).toBe('Updated');
  });
});

// ─── DELETE /users/:id ───────────────────────────────────────────────────────

describe('DELETE /users/:id', () => {
  it('should delete the user and return success message', async () => {
    const created = await createUser();
    const id = created.body.user._id;

    const res = await request(app).delete(`/users/${id}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/deleted/i);
  });

  it('should return 404 when user not found', async () => {
    const fakeId = new mongoose.Types.ObjectId().toString();
    const res = await request(app).delete(`/users/${fakeId}`);
    expect(res.status).toBe(404);
  });
});
