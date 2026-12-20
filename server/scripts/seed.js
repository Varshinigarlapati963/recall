require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Card = require('../src/models/Card');

(async () => {
  try {
    await connectDB();

    await User.deleteOne({ email: 'demo@recall.test' });
    const user = await User.create({
      name: 'Demo User',
      email: 'demo@recall.test',
      passwordHash: await bcrypt.hash('demo123', 10),
    });

    await Card.deleteMany({ userId: user._id });

    const now = Date.now();
    const DAY = 24 * 60 * 60 * 1000;

    await Card.insertMany([
      { userId: user._id, question: 'What is a process?', answer: 'A program in execution with its own memory space.', topic: 'OS', dueDate: new Date(now - 2 * DAY) },
      { userId: user._id, question: 'What is deadlock?', answer: 'Two or more processes waiting on each other forever.', topic: 'OS', dueDate: new Date(now - 1 * DAY) },
      { userId: user._id, question: 'Time complexity of binary search?', answer: 'O(log n) on a sorted array.', topic: 'DSA', dueDate: new Date(now - 5 * 60 * 60 * 1000) },
      { userId: user._id, question: 'What is normalization?', answer: 'Organizing tables to reduce redundancy.', topic: 'DBMS', dueDate: new Date(now + 5 * DAY) },
      { userId: user._id, question: 'Difference between SQL and NoSQL?', answer: 'SQL = relational tables; NoSQL = flexible documents/key-value.', topic: 'DBMS', dueDate: new Date(now + 10 * DAY) },
      { userId: user._id, question: 'Tell me about yourself', answer: 'Short pitch: current role + key skills + why this internship.', topic: 'HR', dueDate: new Date(now + 3 * DAY) },
    ]);

    console.log('Seeded demo@recall.test / demo123 with 6 cards (3 due now)');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  }
})();