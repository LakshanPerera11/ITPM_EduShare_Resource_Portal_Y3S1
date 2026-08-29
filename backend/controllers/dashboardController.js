const Course = require('../models/Course');
const Resource = require('../models/Resource');
const Transaction = require('../models/Transaction');
const User = require('../models/User');

const sampleCourses = [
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
];

const sampleResources = [
  {
    title: 'Week 1 Lecture Slides',
    type: 'Slides',
    size: '2.4 MB',
    url: '/resources/week1-slides',
    downloads: 120,
  },
  {
    title: 'Database Cheatsheet',
    type: 'PDF',
    size: '1.1 MB',
    url: '/resources/db-cheatsheet',
    downloads: 98,
  },
  {
    title: 'Lab Setup Video',
    type: 'Video',
    size: '48 MB',
    url: '/resources/lab-setup-video',
    downloads: 75,
  },
  {
    title: 'Practice Exercise Pack',
    type: 'ZIP',
    size: '8.9 MB',
    url: '/resources/exercise-pack',
    downloads: 62,
  },
];

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

const ensureSeedData = async (userId) => {
  const existingCourses = await Course.countDocuments();
  if (existingCourses === 0) {
    await Course.insertMany(sampleCourses);
  }

  const courses = await Course.find().limit(3);

  const existingResources = await Resource.countDocuments();
  if (existingResources === 0 && courses.length > 0) {
    const mapped = sampleResources.map((resource, index) => ({
      ...resource,
      uploadedBy: userId,
      course: courses[index % courses.length]._id,
    }));
    await Resource.insertMany(mapped);
  }

  const existingTransactions = await Transaction.countDocuments({ user: userId });
  if (existingTransactions === 0 && courses.length > 0) {
    const tx = months.map((_, index) => ({
      user: userId,
      course: courses[index % courses.length]._id,
      amount: 120 + index * 35,
      type: index % 2 === 0 ? 'sale' : 'subscription',
      paymentMethod: 'card',
      status: 'completed',
      createdAt: new Date(2026, index, 7),
      updatedAt: new Date(2026, index, 7),
    }));
    await Transaction.insertMany(tx);
  }
};

exports.getOverview = async (req, res) => {
  try {
    await ensureSeedData(req.user.id);

    const [courses, resources, usersCount, transactions] = await Promise.all([
      Course.find().sort({ createdAt: -1 }),
      Resource.find().populate('course', 'title code').sort({ createdAt: -1 }),
      User.countDocuments(),
      Transaction.find({ user: req.user.id, status: 'completed' }).sort({ createdAt: 1 }),
    ]);

    const totalDownloads = courses.reduce((sum, c) => sum + (c.downloads || 0), 0);
    const totalEarnings = transactions.reduce((sum, t) => sum + (t.amount || 0), 0);

    const monthlyDownloads = months.map((month, index) => ({
      month,
      value: courses.reduce((sum, c) => sum + Math.max(0, Math.round((c.downloads || 0) * (0.1 + index * 0.03))), 0),
    }));

    const monthlyEarnings = months.map((month, index) => ({
      month,
      value: transactions
        .filter((tx) => tx.createdAt.getMonth() === index)
        .reduce((sum, tx) => sum + tx.amount, 0),
    }));

    const recentActivities = resources.slice(0, 6).map((resource) => ({
      id: resource.id,
      title: resource.title,
      type: resource.type,
      course: resource.course?.title || 'N/A',
      downloads: resource.downloads,
      date: resource.createdAt,
    }));

    res.json({
      cards: {
        totalDownloads,
        totalEarnings,
        courses: courses.length,
        users: usersCount,
      },
      monthlyDownloads,
      monthlyEarnings,
      recentActivities,
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to load dashboard overview' });
  }
};
