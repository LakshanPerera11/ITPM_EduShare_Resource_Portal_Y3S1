const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const userController = require('../controllers/userController');
const auth = require('../middleware/auth');

// @route   GET api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, userController.getProfile);

// @route   PUT api/users/profile
// @desc    Update user profile
// @access  Private
router.put(
  '/profile',
  [
    auth,
    check('faculty', 'Faculty is required').not().isEmpty(),
    check('academicYear', 'Academic Year must be between 1 and 5').isInt({ min: 1, max: 5 }),
    check('semester', 'Semester must be either "Semester 1" or "Semester 2"').isIn(['Semester 1', 'Semester 2']),
    check('studentId', 'Student ID must match format (e.g., IT12345678)').matches(/^IT\d{8}$/),
  ],
  userController.updateProfile
);

module.exports = router;
