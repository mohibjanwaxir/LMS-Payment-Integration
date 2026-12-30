
const express = require('express');
const mongoose = require('mongoose');

const Course = require('../models/Course');
const User = require('../models/User');
const Payment = require('../models/Payment');

const { authenticate } = require('../middleware/auth');
const {
  createPayPalOrder,
  capturePayPalOrder,
} = require('../utils/paypal');

const router = express.Router();

// Create PayPal order
router.post('/create-order', authenticate, async (req, res) => {
  try {
    const { courseId } = req.body;

    if (!mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({ error: 'Invalid course ID' });
    }

    const course = await Course.findById(courseId);

    if (!course) {
      return res.status(404).json({ error: 'Course not found' });
    }

    if (!course.isPremium || course.price <= 0) {
      return res.status(400).json({ error: 'This course is not a paid course' });
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.purchasedCourses.some(id => id.toString() === courseId)) {
      return res.status(400).json({ error: 'You already own this course' });
    }

    const order = await createPayPalOrder(
      course.price,
      'USD',
      course.title
    );

    await Payment.create({
      user: user._id,
      course: course._id,
      orderID: order.id,
      amount: Number(course.price),
      currency: 'USD',
      status: 'PENDING',
    });

    return res.json({ id: order.id });

  } catch (err) {
    console.error('Create order error:', err.message);

    return res.status(500).json({
      error: 'Failed to create PayPal order',
    });
  }
});

// Capture PayPal payment
router.post('/capture-order', authenticate, async (req, res) => {
  try {
    const { orderID, courseId } = req.body;

    if (!orderID || !mongoose.isValidObjectId(courseId)) {
      return res.status(400).json({
        error: 'Valid order ID and course ID are required',
      });
    }

    const payment = await Payment.findOne({
      orderID,
      user: req.user.id,
      course: courseId,
    });

    if (!payment) {
      return res.status(404).json({
        error: 'Payment record not found or does not belong to this user',
      });
    }

    if (payment.status === 'COMPLETED') {
      return res.status(409).json({
        error: 'This payment has already been completed',
      });
    }

    const captureData = await capturePayPalOrder(orderID);

    const capture = captureData.purchase_units?.[0]
      ?.payments?.captures?.[0];

    if (
      captureData.id !== orderID ||
      captureData.status !== 'COMPLETED' ||
      !capture ||
      capture.status !== 'COMPLETED'
    ) {
      return res.status(400).json({
        success: false,
        message: 'PayPal payment was not completed',
      });
    }

    const paidAmount = Number(capture.amount?.value);
    const paidCurrency = capture.amount?.currency_code;

    if (
      paidCurrency !== payment.currency ||
      !Number.isFinite(paidAmount) ||
      paidAmount.toFixed(2) !== payment.amount.toFixed(2)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Payment amount or currency does not match the course price',
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { purchasedCourses: payment.course } },
      { new: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    payment.status = 'COMPLETED';
    payment.captureID = capture.id;
    await payment.save();

    return res.json({
      success: true,
      message: 'Payment successful! Course unlocked.',
      purchasedCourses: updatedUser.purchasedCourses,
    });

  } catch (err) {
    console.error('Capture payment error:', err.message);

    return res.status(500).json({
      error: 'Failed to capture PayPal payment',
    });
  }
});

// Stripe placeholder
router.post('/stripe-checkout', authenticate, async (req, res) => {
  return res.status(501).json({
    message: 'Stripe integration is not configured yet.',
  });
});

module.exports = router;
