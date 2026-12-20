require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const request = require('supertest');
const mongoose = require('mongoose');

const app = require('../src/app');
const User = require('../src/models/User');
const Card = require('../src/models/Card');

jest.setTimeout(30000);

const createdUserIds = [];

const uniqueEmail = (prefix) =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}@test.local`;

async function registerUser(prefix = 'user') {
  const email = uniqueEmail(prefix);
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name: 'Test User', email, password: 'secret123' });
  if (res.body && res.body.user) createdUserIds.push(res.body.user.id);
  return { email, password: 'secret123', token: res.body.token, id: res.body.user && res.body.user.id, res };
}

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
});

afterAll(async () => {
  await Card.deleteMany({ userId: { $in: createdUserIds } });
  await User.deleteMany({ _id: { $in: createdUserIds } });
  await mongoose.connection.close();
});

describe('Auth', () => {
  test('register returns 201 with token', async () => {
    const { res } = await registerUser('reg');
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeTruthy();
  });

  test('duplicate email returns 409', async () => {
    const { email } = await registerUser('dup');
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Again', email, password: 'secret123' });
    expect(res.status).toBe(409);
  });

  test('login with wrong password returns 401', async () => {
    const { email } = await registerUser('badlogin');
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  test('/me without token returns 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Cards', () => {
  test('create card missing question returns 422', async () => {
    const { token } = await registerUser('val');
    const res = await request(app)
      .post('/api/cards')
      .set('Authorization', `Bearer ${token}`)
      .send({ answer: 'only answer' });
    expect(res.status).toBe(422);
  });

  test('GET /api/cards?due=true returns only due cards', async () => {
    const { token, id: userId } = await registerUser('due');
    const DAY = 24 * 60 * 60 * 1000;
    await Card.create({ userId, question: 'past due', answer: 'x', dueDate: new Date(Date.now() - DAY) });
    await Card.create({ userId, question: 'future due', answer: 'y', dueDate: new Date(Date.now() + 5 * DAY) });

    const res = await request(app)
      .get('/api/cards?due=true')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.cards).toHaveLength(1);
    expect(res.body.cards[0].question).toBe('past due');
  });

  test('rate "again" sets intervalDays 1 and increments lapses', async () => {
    const { token } = await registerUser('again');
    const create = await request(app)
      .post('/api/cards')
      .set('Authorization', `Bearer ${token}`)
      .send({ question: 'q', answer: 'a', topic: 'DSA' });

    const res = await request(app)
      .post(`/api/cards/${create.body.card._id}/rate`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 'again' });

    expect(res.status).toBe(200);
    expect(res.body.card.intervalDays).toBe(1);
    expect(res.body.card.lapses).toBe(1);
    expect(res.body.card.reps).toBe(1);
  });

  test('rate "good" on new card gives intervalDays 3', async () => {
    const { token } = await registerUser('good');
    const create = await request(app)
      .post('/api/cards')
      .set('Authorization', `Bearer ${token}`)
      .send({ question: 'q', answer: 'a', topic: 'DSA' });

    const res = await request(app)
      .post(`/api/cards/${create.body.card._id}/rate`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 'good' });

    expect(res.status).toBe(200);
    expect(res.body.card.intervalDays).toBe(3);
    expect(res.body.card.ease).toBe(2.5);
  });

  test('user B cannot access user A card (404)', async () => {
    const a = await registerUser('usera');
    const b = await registerUser('userb');

    const create = await request(app)
      .post('/api/cards')
      .set('Authorization', `Bearer ${a.token}`)
      .send({ question: 'private', answer: 'secret', topic: 'DSA' });
    const cardId = create.body.card._id;

    const listB = await request(app)
      .get('/api/cards')
      .set('Authorization', `Bearer ${b.token}`);
    expect(listB.body.cards).toHaveLength(0);

    const rateB = await request(app)
      .post(`/api/cards/${cardId}/rate`)
      .set('Authorization', `Bearer ${b.token}`)
      .send({ rating: 'good' });
    expect(rateB.status).toBe(404);

    const delB = await request(app)
      .delete(`/api/cards/${cardId}`)
      .set('Authorization', `Bearer ${b.token}`);
    expect(delB.status).toBe(404);
  });
});