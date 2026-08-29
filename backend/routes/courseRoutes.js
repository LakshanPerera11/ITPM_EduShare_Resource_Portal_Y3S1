const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const courseController = require('../controllers/courseController');

// Get all courses
router.get('/', auth, courseController.getCourses);

// Get course by ID
router.get('/:id', auth, courseController.getCourseById);

// Create course (Admin only)
router.post('/', auth, courseController.createCourse);

// Update course (Admin only)
router.put('/:id', auth, courseController.updateCourse);

// Delete course (Admin only)
router.delete('/:id', auth, courseController.deleteCourse);

module.exports = router;
