const express = require('express');
const Course = require('../models/Course');
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Public catalog (hides protected videoUrl for premium courses)
router.get('/', async (req, res) => {
  try {
    const courses = await Course.find().select('-videoUrl');
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
});

// Protected Course Content (Access Control)
router.get('/:courseId/content', authenticate, async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ error: 'Course not found' });

    if (!course.isPremium) {
      return res.json({ title: course.title, description: course.description, videoUrl: course.videoUrl });
    }

    const user = await User.findById(req.user.id);
    const hasAccess = user.purchasedCourses.some((id) => id.toString() === courseId);

    if (!hasAccess) {
      return res.status(403).json({ error: 'Access denied. Please purchase this course to unlock.' });
    }

    res.json({ title: course.title, description: course.description, videoUrl: course.videoUrl });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve course content' });
  }
});

module.exports = router;
