require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Course = require('./models/Course');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lms_payments');
  await User.deleteMany({});
  await Course.deleteMany({});

  const hashedPassword = await bcrypt.hash('password123', 10);
  await User.create({
    name: 'Demo Student',
    email: 'student@lms.com',
    password: hashedPassword,
    purchasedCourses: [],
  });

  await Course.insertMany([
    {
      title: 'Intro to Web Development (Free)',
      description: 'Learn HTML, CSS, and JavaScript fundamentals in this starter course.',
      instructor: 'Alex Rivera',
      price: 0,
      isPremium: false,
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    },
    {
      title: 'Full-Stack React & Node Mastery',
      description: 'Build production APIs, authentication, and payment integrations from scratch.',
      instructor: 'Sarah Chen',
      price: 49.99,
      isPremium: true,
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    },
    {
      title: 'System Design for Scale',
      description: 'Master distributed caching, queues, sharding, and cloud architecture.',
      instructor: 'David Kim',
      price: 79.00,
      isPremium: true,
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    },
  ]);

  console.log('Database seeded successfully! Demo login: student@lms.com / password123');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
