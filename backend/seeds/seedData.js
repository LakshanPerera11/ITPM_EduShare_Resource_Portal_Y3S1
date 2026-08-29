require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const User = require('../models/User');
const Course = require('../models/Course');
const Resource = require('../models/Resource');
const Transaction = require('../models/Transaction');

const usersSeed = [
  {
    name: 'Admin User',
    email: 'admin@edushare.com',
    password: 'Admin@123',
    role: 'admin',
  },
  {
    name: 'Student User',
    email: 'student@edushare.com',
    password: 'Student@123',
    role: 'student',
    faculty: 'Computing',
    academicYear: 3,
    semester: 'Semester 1',
    studentId: 'IT12345678',
  },
];

const coursesSeed = [
  {
    title: 'Advanced Web Development',
    code: 'IT3020',
    description: 'React, Node.js, security, and deployment techniques.',
    faculty: 'Computing',
    semester: 'Semester 1',
    instructor: 'Dr. Amanda Lee',
    thumbnail: 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600',
    downloads: 320,
    usersCount: 210,
    earnings: 1280,
  },
  {
    title: 'Data Structures and Algorithms',
    code: 'IT2010',
    description: 'Problem solving, complexity analysis, and optimization.',
    faculty: 'Computing',
    semester: 'Semester 2',
    instructor: 'Prof. Michael Silva',
    thumbnail: 'https://images.unsplash.com/photo-1516116216624-53e697fedbea?w=600',
    downloads: 410,
    usersCount: 260,
    earnings: 1520,
  },
  {
    title: 'Software Engineering Practices',
    code: 'SE3040',
    description: 'Agile workflows, architecture, and quality assurance.',
    faculty: 'Computing',
    semester: 'Semester 1',
    instructor: 'Dr. Sophia Fernando',
    thumbnail: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=600',
    downloads: 280,
    usersCount: 190,
    earnings: 940,
  },
  {
    title: 'Cloud Computing Essentials',
    code: 'IT4050',
    description: 'Virtualization, cloud architecture, and deployment pipelines.',
    faculty: 'Computing',
    semester: 'Semester 2',
    instructor: 'Dr. Kavindu Jayasekara',
    thumbnail: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600',
    downloads: 195,
    usersCount: 140,
    earnings: 760,
  },
];

const resourceTemplates = [
  { title: 'Week 1 Lecture Slides', type: 'Slides', size: '2.4 MB', url: '/resources/week1-slides', downloads: 120 },
  { title: 'Database Cheatsheet', type: 'PDF', size: '1.1 MB', url: '/resources/db-cheatsheet', downloads: 98 },
  { title: 'Lab Setup Video', type: 'Video', size: '48 MB', url: '/resources/lab-setup-video', downloads: 75 },
  { title: 'Practice Exercise Pack', type: 'ZIP', size: '8.9 MB', url: '/resources/exercise-pack', downloads: 62 },
  { title: 'Midterm Revision Notes', type: 'PDF', size: '3.3 MB', url: '/resources/midterm-notes', downloads: 84 },
  { title: 'Semester Project Starter', type: 'ZIP', size: '12.5 MB', url: '/resources/project-starter', downloads: 57 },
];

const months = [0, 1, 2, 3, 4, 5];

const shouldReset = process.argv.includes('--reset');
const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;

const hashPassword = async (plain) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(plain, salt);
};

const upsertUsers = async () => {
  const userDocs = {};

  for (const entry of usersSeed) {
    const hashed = await hashPassword(entry.password);
    const update = {
      name: entry.name,
      email: entry.email,
      role: entry.role,
      password: hashed,
      faculty: entry.faculty || '',
      academicYear: entry.academicYear || null,
      semester: entry.semester || '',
      studentId: entry.studentId || '',
    };

    const doc = await User.findOneAndUpdate(
      { email: entry.email },
      { $set: update },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    userDocs[entry.role] = doc;
  }

  return userDocs;
};

const upsertCourses = async () => {
  const courseDocs = [];

  for (const course of coursesSeed) {
    const doc = await Course.findOneAndUpdate(
      { code: course.code },
      { $set: course },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    courseDocs.push(doc);
  }

  return courseDocs;
};

const upsertResources = async (courses, uploaderId) => {
  const resources = [];

  for (let i = 0; i < resourceTemplates.length; i += 1) {
    const template = resourceTemplates[i];
    const course = courses[i % courses.length];

    const doc = await Resource.findOneAndUpdate(
      { title: template.title, course: course._id },
      {
        $set: {
          ...template,
          course: course._id,
          uploadedBy: uploaderId,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    resources.push(doc);
  }

  return resources;
};

const upsertTransactions = async (courses, userId) => {
  const tx = [];

  for (let i = 0; i < months.length; i += 1) {
    const course = courses[i % courses.length];
    const txDate = new Date(2026, months[i], 10);

    const doc = await Transaction.findOneAndUpdate(
      {
        user: userId,
        course: course._id,
        createdAt: {
          $gte: new Date(2026, months[i], 1),
          $lte: new Date(2026, months[i], 28),
        },
      },
      {
        $set: {
          user: userId,
          course: course._id,
          amount: 120 + i * 35,
          type: i % 2 === 0 ? 'sale' : 'subscription',
          paymentMethod: 'card',
          status: 'completed',
          createdAt: txDate,
          updatedAt: txDate,
        },
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    tx.push(doc);
  }

  return tx;
};

const run = async () => {
  if (!mongoUri) {
    throw new Error('Missing MONGO_URI or MONGODB_URI in backend/.env');
  }

  await mongoose.connect(mongoUri);

  if (shouldReset) {
    await Promise.all([
      User.deleteMany({}),
      Course.deleteMany({}),
      Resource.deleteMany({}),
      Transaction.deleteMany({}),
    ]);
    console.log('Existing collections cleared.');
  }

  const users = await upsertUsers();
  const courses = await upsertCourses();
  const resources = await upsertResources(courses, users.admin._id);
  let transactions = [];
  try {
    transactions = await upsertTransactions(courses, users.student._id);
  } catch (error) {
    console.warn('Transactions seed skipped:', error.message);
  }

  console.log('Seed complete.');
  console.log(`Users: ${Object.keys(users).length}, Courses: ${courses.length}, Resources: ${resources.length}, Transactions: ${transactions.length}`);
  console.log('Login credentials:');
  console.log('Admin -> admin@edushare.com / Admin@123');
  console.log('Student -> student@edushare.com / Student@123');

  await mongoose.disconnect();
};

run()
  .then(() => process.exit(0))
  .catch(async (error) => {
    console.error('Seed failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
