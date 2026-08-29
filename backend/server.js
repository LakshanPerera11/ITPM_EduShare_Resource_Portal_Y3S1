require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const courseRoutes = require('./routes/courseRoutes');
const resourceRoutes = require('./routes/resourceRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
const defaultClientOrigins = 'http://localhost:5173,http://127.0.0.1:5173';
const allowedOrigins = (process.env.CLIENT_URL || process.env.CLIENT_ORIGIN || defaultClientOrigins)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  })
);
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/resources', resourceRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'EduShare API' });
});

app.use(notFound);
app.use(errorHandler);

const defaultTestUsers = [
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

const ensureDefaultUsers = async () => {
  for (const account of defaultTestUsers) {
    const existing = await User.findOne({ email: account.email });
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(account.password, salt);

    if (existing) {
      const passwordMatches = await bcrypt.compare(account.password, existing.password);
      if (!passwordMatches) {
        existing.password = hashedPassword;
        await existing.save();
      }
      continue;
    }

    await User.create({
      ...account,
      password: hashedPassword,
    });
  }
};

const connectDatabase = async () => {
  try {
    if (!mongoUri) {
      throw new Error('Missing MONGO_URI or MONGODB_URI in backend/.env');
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
    await ensureDefaultUsers();
    console.log('Default test users ensured');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }
};

connectDatabase();
