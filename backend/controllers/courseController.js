const Course = require('../models/Course');

// Get all courses
exports.getCourses = async (req, res) => {
  try {
    const filter = {};

    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: 'i' } },
        { code: { $regex: req.query.search, $options: 'i' } },
        { description: { $regex: req.query.search, $options: 'i' } },
      ];
    }

    if (req.query.faculty) {
      filter.faculty = req.query.faculty;
    }

    const courses = await Course.find(filter).sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to load courses' });
  }
};

// Get single course by ID
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ msg: 'Course not found' });
    }

    res.json(course);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to load course' });
  }
};

// Create new course (Admin only)
exports.createCourse = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Only admins can create courses' });
    }

    const { title, code, description, faculty, instructor, credits } = req.body;

    // Validation
    if (!title || !code) {
      return res.status(400).json({ msg: 'Please provide title and code' });
    }

    // Check if course code already exists
    const existingCourse = await Course.findOne({ code });
    if (existingCourse) {
      return res.status(400).json({ msg: 'Course code already exists' });
    }

    const course = new Course({
      title,
      code,
      description,
      faculty,
      instructor,
      credits: credits || 3,
      totalEarnings: 0,
    });

    await course.save();
    res.status(201).json(course);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to create course' });
  }
};

// Update course (Admin only)
exports.updateCourse = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Only admins can update courses' });
    }

    const { title, code, description, faculty, instructor, credits } = req.body;
    const courseId = req.params.id;

    let course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ msg: 'Course not found' });
    }

    // Check if new code conflicts with other courses
    if (code && code !== course.code) {
      const existingCourse = await Course.findOne({ code });
      if (existingCourse) {
        return res.status(400).json({ msg: 'Course code already exists' });
      }
      course.code = code;
    }

    // Update fields
    if (title) course.title = title;
    if (description) course.description = description;
    if (faculty) course.faculty = faculty;
    if (instructor) course.instructor = instructor;
    if (credits) course.credits = credits;

    await course.save();
    res.json(course);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to update course' });
  }
};

// Delete course (Admin only)
exports.deleteCourse = async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ msg: 'Only admins can delete courses' });
    }

    const course = await Course.findById(req.params.id);

    if (!course) {
      return res.status(404).json({ msg: 'Course not found' });
    }

    await Course.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Course deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ msg: 'Failed to delete course' });
  }
};
